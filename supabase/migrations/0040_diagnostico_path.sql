set search_path = p360, public, extensions;
-- Endereço "bonito" de um lead magnet: o domínio próprio (guia) ou domínio/diagnostico (teste da mesma marca)
create or replace function public_magnet_canonical(p_org text, p_slug text) returns text
language sql stable security definer set search_path = p360, public as $$
  select case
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
grant execute on function public_magnet_canonical(text, text) to anon, authenticated;
