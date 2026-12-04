set search_path = p360, public, extensions;

-- Página de obrigado: nome da empresa (lead magnets para PME)
create or replace function public_magnet_result(p_rid uuid) returns jsonb
language sql stable security definer set search_path = p360, public as $$
  select jsonb_build_object('kind', m.kind, 'title', m.title, 'config', m.config, 'scores', r.scores, 'total', r.total, 'weakest', r.weakest,
    'first_name', split_part(c.name, ' ', 1), 'area', c.area, 'company', (select co.name from companies co where co.id = c.company_id), 'org', coalesce(o.legal_name, o.name), 'author', coalesce(o.signature_name, pr.full_name, o.name),
    'meeting_url', nullif(m.offer->>'meeting_url', ''), 'meeting_label', nullif(m.offer->>'meeting_label', ''),
    'booking_url', case when coalesce((o.booking->>'enabled')::boolean, false) then '/b/' || o.public_slug || '?r=' || r.id end,
    'whatsapp', coalesce(nullif(m.offer->>'whatsapp', ''), regexp_replace(coalesce(pr.phone, ''), '\D', '', 'g')), 'keyword', m.offer->>'keyword',
    'guide_url', nullif(m.offer->>'guide_url', ''), 'guide_title', (select g.title from lead_magnets g where g.org_id = o.id and g.kind = 'guide' and g.active order by g.created_at limit 1),
    'guide_link', case when m.kind = 'quiz' and coalesce(m.offer->>'guide_url', '') <> '' then null else (select '/d/' || o.public_slug || '/' || g.slug from lead_magnets g where g.org_id = o.id and g.kind = 'guide' and g.active order by g.created_at limit 1) end,
    'quiz_link', (select '/d/' || o.public_slug || '/' || q.slug from lead_magnets q where q.org_id = o.id and q.kind = 'quiz' and q.active order by (q.config ? 'landing') desc, q.created_at limit 1),
    'phone', pr.phone, 'email', coalesce(nullif(o.settings->'email'->>'reply_to', ''), nullif(o.settings->'email'->>'from_email', ''), 'geral@thomasfaria.pt'),
    'has_ebook', exists (select 1 from lead_magnets e where e.org_id = o.id and e.kind = 'ebook' and e.active),
    'pixel', nullif(o.settings->'pixel'->>'meta', ''))
  from magnet_responses r join lead_magnets m on m.id = r.magnet_id join organizations o on o.id = r.org_id
  left join contacts c on c.id = r.contact_id left join profiles pr on pr.id = o.created_by
  where r.id = p_rid;
$$;
