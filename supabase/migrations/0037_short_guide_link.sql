set search_path = p360, public, extensions;

-- {{link_guia}} passa a ser curto e com a marca (ex.: https://7erros.thomasfaria.pt/guia) quando o guia tem domínio próprio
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
  select r.total, r.weakest, r.result_url, r.ebook_url, m.offer, m.custom_domain
    into mr from magnet_responses r join lead_magnets m on m.id = r.magnet_id where r.contact_id = p_contact order by r.created_at desc limit 1;
  v_base := regexp_replace(coalesce(mr.ebook_url, ''), '/e/[^/]*$', '');
  return replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(replace(coalesce(p_text, ''),
    '{{pontuacao}}', coalesce(mr.total::text, '')),
    '{{area_fraca}}', coalesce(mr.weakest, 'vendas')),
    '{{link_resultado}}', coalesce(mr.result_url, '')),
    '{{link_ebook}}', coalesce(mr.ebook_url, '')),
    '{{link_guia}}', case when coalesce(mr.offer->>'guide_url', '') <> '' and coalesce(mr.custom_domain, '') <> '' then 'https://' || mr.custom_domain || '/guia' else coalesce(nullif(mr.offer->>'guide_url', ''), '') end),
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
