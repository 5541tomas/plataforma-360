set search_path = p360, public, extensions;

-- =====================================================================
-- PÁGINAS DE NICHO NO MESMO DOMÍNIO (ex.: equipas.thomasfaria.pt/stands)
-- =====================================================================
alter table lead_magnets add column if not exists domain_host text, add column if not exists domain_path text;
create unique index if not exists lead_magnets_domain_path on lead_magnets (lower(domain_host), lower(domain_path)) where domain_host is not null and domain_path is not null;

create or replace function public_domain_path(p_host text, p_path text) returns text
language sql stable security definer set search_path = p360, public as $$
  select '/d/' || o.public_slug || '/' || m.slug from lead_magnets m join organizations o on o.id = m.org_id
  where lower(m.domain_host) = lower(regexp_replace(coalesce(p_host, ''), ':\d+$', '')) and lower(m.domain_path) = lower(trim(both '/' from coalesce(p_path, ''))) and m.active and o.public_slug is not null
  limit 1;
$$;

create or replace function public_magnet_canonical(p_org text, p_slug text) returns text
language sql stable security definer set search_path = p360, public as $$
  select case
    when coalesce(m.domain_host, '') <> '' and coalesce(m.domain_path, '') <> '' then 'https://' || m.domain_host || '/' || m.domain_path
    when coalesce(m.custom_domain, '') <> '' then 'https://' || m.custom_domain || '/'
    when m.kind = 'quiz' then (
      select 'https://' || g.custom_domain || '/diagnostico' from lead_magnets g
      where g.org_id = m.org_id and g.active and coalesce(g.custom_domain, '') <> ''
        and public_domain_quiz(g.custom_domain) = '/d/' || o.public_slug || '/' || m.slug
      order by g.created_at limit 1)
  end
  from lead_magnets m join organizations o on o.id = m.org_id
  where o.public_slug = lower(p_org) and m.slug = lower(p_slug) and m.active;
$$;

create or replace function render_template(p_text text, p_contact uuid, p_deal uuid) returns text
language plpgsql stable security definer set search_path = p360, public as $$
declare c contacts%rowtype; v_company text; v_product text; v_deal text; v_me text; mr record; o organizations%rowtype; v_base text;
begin
  select * into c from contacts where id = p_contact;
  select * into o from organizations where id = c.org_id;
  select name into v_company from companies where id = c.company_id;
  select d.title, p.name into v_deal, v_product from deals d left join products p on p.id = d.product_id where d.id = p_deal;
  select coalesce(o.signature_name, pr.full_name, o.name) into v_me from profiles pr where pr.id = o.created_by;
  v_me := coalesce(v_me, o.signature_name, o.name);
  select r.total, r.weakest, r.result_url, r.ebook_url, m.offer, m.custom_domain, m.domain_host, m.domain_path
    into mr from magnet_responses r join lead_magnets m on m.id = r.magnet_id where r.contact_id = p_contact order by r.created_at desc limit 1;
  v_base := regexp_replace(coalesce(mr.ebook_url, ''), '/e/[^/]*$', '');
  return replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(coalesce(p_text, ''),
    '{{pontuacao}}', coalesce(mr.total::text, '')),
    '{{area_fraca}}', coalesce(mr.weakest, 'vendas')),
    '{{link_resultado}}', coalesce(mr.result_url, '')),
    '{{link_ebook}}', coalesce(mr.ebook_url, '')),
    '{{link_guia}}', case when coalesce(mr.offer->>'guide_url', '') <> '' and coalesce(mr.domain_host, '') <> '' and coalesce(mr.domain_path, '') <> '' then 'https://' || mr.domain_host || '/guia/' || mr.domain_path
      when coalesce(mr.offer->>'guide_url', '') <> '' and coalesce(mr.custom_domain, '') <> '' then 'https://' || mr.custom_domain || '/guia' else coalesce(nullif(mr.offer->>'guide_url', ''), '') end),
    '{{link_reuniao}}', coalesce(nullif(mr.offer->>'meeting_url', ''),
        case when coalesce((o.booking->>'enabled')::boolean, false) and v_base <> '' then v_base || '/b/' || o.public_slug end,
        mr.result_url || '#reuniao', '')),
    '{{area}}', coalesce(lower(c.area), 'o teu negócio')),
    '{{nome}}', coalesce(c.name, '')),
    '{{primeiro_nome}}', coalesce(split_part(c.name, ' ', 1), '')),
    '{{empresa}}', coalesce(v_company, 'a vossa empresa')),
    '{{produto}}', coalesce(v_product, 'o nosso trabalho')),
    '{{negocio}}', coalesce(v_deal, '')),
    '{{meu_nome}}', coalesce(split_part(v_me, ' ', 1), ''));
end $$;
revoke execute on function render_template(text, uuid, uuid) from anon, authenticated, public;

create or replace function public_magnet_result(p_rid uuid) returns jsonb
language sql stable security definer set search_path = p360, public as $$
  select jsonb_build_object('kind', m.kind, 'title', m.title, 'config', m.config, 'scores', r.scores, 'total', r.total, 'weakest', r.weakest,
    'domain_path', m.domain_path, 'first_name', split_part(c.name, ' ', 1), 'area', c.area, 'company', (select co.name from companies co where co.id = c.company_id), 'org', coalesce(o.legal_name, o.name), 'author', coalesce(o.signature_name, pr.full_name, o.name),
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

grant execute on function public_domain_path(text, text), public_magnet_canonical(text, text) to anon, authenticated;
