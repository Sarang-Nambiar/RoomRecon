-- RoomRecon initial schema. Paste into the Supabase SQL editor and run once.
create extension if not exists vector with schema extensions;

-- ───────── public reference data ─────────
create table public.agents (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  agency text not null,
  phone text not null,
  personality text not null
);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  price int not null,
  area text not null,
  mrt text,
  tags text[] not null default '{}',
  description text not null,
  -- {attr: {value: any|null, evidence: text|null}}
  derived jsonb not null default '{}',
  -- [{attr, tagged, actual, evidence}] computed deterministically by the seed
  mismatches jsonb not null default '[]',
  embedding extensions.vector(1536),
  agent_id uuid references public.agents(id)
);

alter table public.agents enable row level security;
alter table public.listings enable row level security;
create policy "agents readable" on public.agents for select to anon, authenticated using (true);
create policy "listings readable" on public.listings for select to anon, authenticated using (true);

-- ───────── user data ─────────
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text, pax int, gender text, nationality text, occupation text, pass_type text,
  availability jsonb not null default '[]',
  is_demo boolean not null default false,
  onboarded boolean not null default false
);

create table public.search_cache (
  query_hash text primary key,
  parsed jsonb not null,
  created_at timestamptz not null default now()
);

create table public.contract_analyses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  masked_text text not null,
  findings jsonb not null default '[]',
  result jsonb not null,
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  listing_id uuid not null references public.listings(id),
  status text not null default 'active' check (status in ('active','paused','done')),
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('tenant_proxy','agent','user')),
  content text not null,            -- already PII-masked
  had_pii boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid references public.conversations(id) on delete cascade,
  type text not null check (type in ('confirmed','needs_you','sensitive')),
  body text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index on public.messages (conversation_id, created_at);
create index on public.alerts (user_id, read);

alter table public.profiles enable row level security;
alter table public.search_cache enable row level security;      -- no policies: service role only
alter table public.contract_analyses enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.alerts enable row level security;

create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile update" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
create policy "own analyses read" on public.contract_analyses for select to authenticated using (user_id = auth.uid());
create policy "own conversations read" on public.conversations for select to authenticated using (user_id = auth.uid());
create policy "own messages read" on public.messages for select to authenticated
  using (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid()));
create policy "own alerts read" on public.alerts for select to authenticated using (user_id = auth.uid());
create policy "own alerts update" on public.alerts for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
-- All other writes (analyses, conversations, messages, alerts) happen server-side with the service role.

-- Users may flip is_demo/onboarded only via the server; lock is_demo from client edits.
create or replace function public.protect_profile_flags() returns trigger
language plpgsql as $$
begin
  if auth.role() = 'authenticated' and new.is_demo is distinct from old.is_demo then
    new.is_demo := old.is_demo;
  end if;
  return new;
end $$;
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_profile_flags();

-- New auth user → profile row. Anonymous (demo) users get the demo template.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.is_anonymous then
    insert into public.profiles (id, name, pax, gender, nationality, occupation, pass_type, is_demo, onboarded)
    values (new.id, 'Alex Tan', 1, 'Male', 'Singaporean', 'Software Engineer', 'Citizen', true, true);
  else
    insert into public.profiles (id) values (new.id);
  end if;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────── search ─────────
-- filters: {max_price, min_price, room_type, whole_unit, cooking_allowed, owner_staying,
--           aircon, utilities_included, visitors_allowed, area, move_in (date)}
-- Hard-filters only on NON-NULL contradictions: unknown attributes stay in the results.
create or replace function public.search_listings(filters jsonb, q extensions.vector(1536) default null, k int default 12)
returns table (id uuid, similarity float)
language sql stable set search_path = public, extensions as $$
  select l.id,
         case when q is null or l.embedding is null then null else 1 - (l.embedding <=> q) end as similarity
  from public.listings l
  where (filters->>'max_price' is null or l.price <= (filters->>'max_price')::int)
    and (filters->>'min_price' is null or l.price >= (filters->>'min_price')::int)
    and (filters->>'area' is null or l.area ilike '%' || (filters->>'area') || '%' or l.mrt ilike '%' || (filters->>'area') || '%')
    and (filters->>'room_type' is null or l.derived->'room_type'->>'value' is null
         or l.derived->'room_type'->>'value' = filters->>'room_type')
    and (filters->>'whole_unit' is null or l.derived->'whole_unit'->>'value' is null
         or l.derived->'whole_unit'->>'value' = filters->>'whole_unit')
    and (filters->>'cooking_allowed' is null or l.derived->'cooking_allowed'->>'value' is null
         or l.derived->'cooking_allowed'->>'value' = filters->>'cooking_allowed')
    and (filters->>'owner_staying' is null or l.derived->'owner_staying'->>'value' is null
         or l.derived->'owner_staying'->>'value' = filters->>'owner_staying')
    and (filters->>'aircon' is null or l.derived->'aircon'->>'value' is null
         or l.derived->'aircon'->>'value' = filters->>'aircon')
    and (filters->>'utilities_included' is null or l.derived->'utilities_included'->>'value' is null
         or l.derived->'utilities_included'->>'value' = filters->>'utilities_included')
    and (filters->>'visitors_allowed' is null or l.derived->'visitors_allowed'->>'value' is null
         or l.derived->'visitors_allowed'->>'value' = filters->>'visitors_allowed')
    and (filters->>'move_in' is null or l.derived->'earliest_move_in'->>'value' is null
         or (l.derived->'earliest_move_in'->>'value')::date <= (filters->>'move_in')::date)
  order by case when q is null or l.embedding is null then 1 else 0 end,
           l.embedding <=> q nulls last, l.price
  limit k;
$$;

-- ───────── realtime ─────────
alter publication supabase_realtime add table public.messages, public.alerts;
