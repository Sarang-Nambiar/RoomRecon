-- Bedrooms in the unit: read only from explicit wording ("3-bedroom", "2BR", "studio") in title + description.
-- HDB "4-room" is ignored because it counts the living room. Listings that don't say stay unset and pass the filter.
-- Same rule as lib/rules.ts and scripts/extract.ts.
with found as (
  select id,
         regexp_match(title || '. ' || description, '(\d+)\s*-?\s*(?:bedrooms?|br)\y', 'i') as bed,
         regexp_match(title || '. ' || description, '\ystudio\y', 'i') as studio
  from public.listings
)
update public.listings l
set derived = l.derived || jsonb_build_object('bedrooms', case
  when f.bed is not null then jsonb_build_object('value', (regexp_match(l.title || '. ' || l.description, '(\d+)\s*-?\s*(?:bedrooms?|br)\y', 'i'))[1]::int,
                                                  'evidence', (regexp_match(l.title || '. ' || l.description, '(\d+\s*-?\s*(?:bedrooms?|br))\y', 'i'))[1])
  else jsonb_build_object('value', 0, 'evidence', f.studio[1]) end)
from found f
where f.id = l.id and (f.bed is not null or f.studio is not null);

-- search_listings_ranked, now also honouring filters.min_bedrooms (0 = studio, so it matches everything).
create or replace function public.search_listings_ranked(
  filters jsonb,
  q extensions.vector(1536),
  q_soft extensions.vector(1536) default null,
  k int default 12,
  pool int default 24,
  soft_weight float default 0.6
)
returns table (
  id uuid, title text, price int, area text, mrt text, tags text[], description text,
  derived jsonb, mismatches jsonb, agent_id uuid,
  similarity float, query_similarity float, soft_similarity float
)
language sql stable set search_path = public, extensions as $$
  with candidates as (
    select l.*,
           case when l.embedding is null then null else 1 - (l.embedding <=> q) end as qs,
           case when q_soft is null or l.embedding is null then null else 1 - (l.embedding <=> q_soft) end as ss
    from public.listings l
    where (filters->>'max_price' is null or l.price <= (filters->>'max_price')::int)
      and (filters->>'min_price' is null or l.price >= (filters->>'min_price')::int)
      and (filters->'area' is null or exists (
             select 1 from jsonb_array_elements_text(filters->'area') a
             where l.area ilike '%' || a || '%' or l.mrt ilike '%' || a || '%'))
      and (filters->>'room_type' is null or l.derived->'room_type'->>'value' is null
           or l.derived->'room_type'->>'value' = filters->>'room_type')
      and (filters->>'min_bedrooms' is null or l.derived->'bedrooms'->>'value' is null
           or (l.derived->'bedrooms'->>'value')::int >= (filters->>'min_bedrooms')::int)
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
    order by l.embedding <=> q nulls last, l.price
    limit pool
  )
  select c.id, c.title, c.price, c.area, c.mrt, c.tags, c.description, c.derived, c.mismatches, c.agent_id,
         case when c.ss is null then c.qs else (1 - soft_weight) * c.qs + soft_weight * c.ss end as similarity,
         c.qs as query_similarity, c.ss as soft_similarity
  from candidates c
  order by similarity desc nulls last, c.price
  limit k;
$$;
