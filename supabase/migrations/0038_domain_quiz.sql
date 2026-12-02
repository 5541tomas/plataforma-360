set search_path = p360, public, extensions;
-- Caminho curto do teste no domínio próprio (ex.: https://7erros.thomasfaria.pt/teste)
create or replace function public_domain_quiz(p_host text) returns text
language sql stable security definer set search_path = p360, public as $$
  select '/d/' || o.public_slug || '/' || q.slug
  from lead_magnets m join organizations o on o.id = m.org_id
  join lead_magnets q on q.org_id = o.id and q.kind = 'quiz' and q.active
  where lower(m.custom_domain) = lower(regexp_replace(coalesce(p_host, ''), ':\d+$', '')) and m.active and o.public_slug is not null
  order by (q.config ? 'landing') desc, q.created_at limit 1;
$$;
grant execute on function public_domain_quiz(text) to anon, authenticated;
