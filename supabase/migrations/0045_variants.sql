set search_path = p360, public, extensions;

-- =====================================================================
-- TESTES COM VÁRIAS VARIANTES (até 8 por lead magnet)
-- =====================================================================
alter table lead_magnets add column if not exists variants jsonb, add column if not exists test jsonb;

-- Visitas: aceita a chave da variante (a, b, c…)
create or replace function public_magnet(p_org text, p_slug text, p_channel text default null, p_variant text default null) returns jsonb
language plpgsql security definer set search_path = p360, public as $$
declare v jsonb; v_id uuid; v_org uuid; v_ch text; v_var text;
begin
  select m.id, o.id, jsonb_build_object('id', m.id, 'kind', m.kind, 'title', m.title, 'subtitle', m.subtitle, 'config', m.config,
      'org', coalesce(o.legal_name, o.name), 'author', coalesce(o.signature_name, pr.full_name, o.name),
      'booking', coalesce((o.booking->>'enabled')::boolean, false), 'slug', o.public_slug,
      'offer', jsonb_build_object('whatsapp', m.offer->>'whatsapp', 'keyword', m.offer->>'keyword', 'guide_url', m.offer->>'guide_url', 'meeting_url', m.offer->>'meeting_url'),
      'proof', jsonb_build_object('testimonials', o.testimonials, 'count', (select count(*) from magnet_responses x where x.magnet_id = m.id)),
      'pixel', nullif(o.settings->'pixel'->>'meta', ''), 'variants', m.variants)
    into v_id, v_org, v
  from lead_magnets m join organizations o on o.id = m.org_id left join profiles pr on pr.id = o.created_by
  where o.public_slug = lower(p_org) and m.slug = lower(p_slug) and m.active;
  if v_id is null then return null; end if;
  update lead_magnets set views = views + 1 where id = v_id;
  v_ch := coalesce(nullif(lower(left(regexp_replace(coalesce(p_channel, ''), '[^a-zA-Z0-9_-]', '', 'g'), 30)), ''), 'direto');
  v_var := coalesce(nullif(lower(left(regexp_replace(coalesce(p_variant, ''), '[^a-zA-Z0-9]', '', 'g'), 8)), ''), 'a');
  insert into magnet_views (magnet_id, org_id, channel, variant, n) values (v_id, v_org, v_ch, v_var, 1)
  on conflict (magnet_id, day, channel, variant) do update set n = magnet_views.n + 1;
  return v;
end $$;

create or replace function public_magnet_peek(p_org text, p_slug text) returns jsonb
language sql stable security definer set search_path = p360, public as $$
  select jsonb_build_object('kind', m.kind, 'config', m.config, 'title', m.title, 'subtitle', m.subtitle, 'author', coalesce(o.signature_name, pr.full_name, o.name),
    'offer', jsonb_build_object('whatsapp', m.offer->>'whatsapp', 'keyword', m.offer->>'keyword', 'guide_url', m.offer->>'guide_url'), 'variants', m.variants, 'id', m.id)
  from lead_magnets m join organizations o on o.id = m.org_id left join profiles pr on pr.id = o.created_by
  where o.public_slug = lower(p_org) and m.slug = lower(p_slug) and m.active;
$$;

-- Visitas e leads por variante (só totais, para a divisão inteligente)
create or replace function public_variant_stats(p_magnet uuid) returns jsonb
language sql stable security definer set search_path = p360, public as $$
  with v as (select variant k, sum(n)::int n from magnet_views where magnet_id = p_magnet group by 1),
       l as (select lower(answers->'utm'->>'variant') k, count(*)::int n from magnet_responses where magnet_id = p_magnet and answers->'utm' ? 'variant' group by 1)
  select coalesce(jsonb_object_agg(k, jsonb_build_object('v', coalesce(vn, 0), 'l', coalesce(ln, 0))), '{}'::jsonb)
  from (select coalesce(v.k, l.k) k, v.n vn, l.n ln from v full join l on l.k = v.k) t where k is not null;
$$;

-- Resultado do teste: inclui a variante vista
create or replace function public_magnet_variant_of(p_rid uuid) returns jsonb
language sql stable security definer set search_path = p360, public as $$
  select jsonb_build_object('variant', lower(r.answers->'utm'->>'variant'), 'variants', m.variants)
  from magnet_responses r join lead_magnets m on m.id = r.magnet_id where r.id = p_rid;
$$;

grant execute on function public_magnet(text, text, text, text), public_magnet_peek(text, text), public_variant_stats(uuid), public_magnet_variant_of(uuid) to anon, authenticated;
