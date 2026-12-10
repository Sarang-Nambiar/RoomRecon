-- Multi-area search: filters.area is now a JSON array of names.
create or replace function public.search_listings(filters jsonb, q extensions.vector(1536) default null, k int default 12)
returns table (id uuid, similarity float)
language sql stable set search_path = public, extensions as $$
  select l.id,
         case when q is null or l.embedding is null then null else 1 - (l.embedding <=> q) end as similarity
  from public.listings l
  where (filters->>'max_price' is null or l.price <= (filters->>'max_price')::int)
    and (filters->>'min_price' is null or l.price >= (filters->>'min_price')::int)
    and (filters->'area' is null or exists (
           select 1 from jsonb_array_elements_text(filters->'area') a
           where l.area ilike '%' || a || '%' or l.mrt ilike '%' || a || '%'))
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

