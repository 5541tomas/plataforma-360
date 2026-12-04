set search_path = p360, public, extensions;
-- Para o resumo diário: visitas e leads por variante de cada teste ativo
create or replace function variant_report(p_secret text) returns jsonb
language sql stable security definer set search_path = p360, public as $$
  select coalesce(jsonb_agg(jsonb_build_object('title', m.title, 'slug', m.slug, 'variants', m.variants, 'test', m.test, 'stats', public_variant_stats(m.id)) order by m.created_at), '[]'::jsonb)
  from lead_magnets m where m.org_id = org_of_secret(p_secret) and m.active and m.variants is not null and jsonb_array_length(m.variants) > 1;
$$;
grant execute on function variant_report(text) to anon, authenticated;
