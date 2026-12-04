set search_path = p360, public, extensions;
-- Nos testes, as respostas são uma lista e a origem/variante vai no fim dela: lê nos dois formatos
create or replace function response_utm(a jsonb) returns jsonb
language sql immutable set search_path = p360, public as $$
  select case when jsonb_typeof(a) = 'object' then a->'utm'
              when jsonb_typeof(a) = 'array' then (select e->'utm' from jsonb_array_elements(a) e where jsonb_typeof(e) = 'object' and e ? 'utm' limit 1) end;
$$;

create or replace function public_variant_stats(p_magnet uuid) returns jsonb
language sql stable security definer set search_path = p360, public as $$
  with v as (select variant k, sum(n)::int n from magnet_views where magnet_id = p_magnet group by 1),
       l as (select lower(response_utm(answers)->>'variant') k, count(*)::int n from magnet_responses where magnet_id = p_magnet and response_utm(answers) ? 'variant' group by 1)
  select coalesce(jsonb_object_agg(k, jsonb_build_object('v', coalesce(vn, 0), 'l', coalesce(ln, 0))), '{}'::jsonb)
  from (select coalesce(v.k, l.k) k, v.n vn, l.n ln from v full join l on l.k = v.k) t where k is not null;
$$;

create or replace function public_magnet_variant_of(p_rid uuid) returns jsonb
language sql stable security definer set search_path = p360, public as $$
  select jsonb_build_object('variant', lower(response_utm(r.answers)->>'variant'), 'variants', m.variants)
  from magnet_responses r join lead_magnets m on m.id = r.magnet_id where r.id = p_rid;
$$;
grant execute on function public_variant_stats(uuid), public_magnet_variant_of(uuid) to anon, authenticated;
