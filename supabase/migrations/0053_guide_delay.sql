-- O guia (email + WhatsApp) sai 5 minutos depois do pedido; o alerta ao dono continua imediato.
set search_path = p360, public;

alter table magnet_responses add column if not exists guide_sent_at timestamptz;

-- public_magnet_after passa a poder não enviar o email do guia (p_mail = false): fica para a hora certa
drop function if exists public_magnet_after(uuid, boolean);
create or replace function public_magnet_after(p_rid uuid, p_send boolean default true, p_mail boolean default true) returns jsonb
language plpgsql security definer set search_path = p360, public as $$
declare r magnet_responses%rowtype; m lead_magnets%rowtype; o organizations%rowtype; c contacts%rowtype; ob outbox%rowtype; v_mail jsonb; v_alert jsonb;
begin
  update magnet_responses set notified_at = now() where id = p_rid and notified_at is null and created_at > now() - interval '15 minutes' returning * into r;
  if not found then return null; end if;
  select * into m from lead_magnets where id = r.magnet_id;
  select * into o from organizations where id = r.org_id;
  perform apply_referral(p_rid);
  select * into c from contacts where id = r.contact_id;
  if m.sequence2_id is not null and c.email is not null and c.consent_marketing and c.unsubscribed_at is null then
    perform enroll_contact(m.sequence2_id, c.id, r.deal_id);
  end if;
  if p_send and p_mail and coalesce((m.offer->>'auto_email')::boolean, m.kind = 'guide') then
    update outbox set status = 'sent', sent_at = now(), error = null
      where id = (select id from outbox where org_id = r.org_id and contact_id = r.contact_id and channel = 'email' and status = 'pending'
                  and step_id is null and created_at >= r.created_at - interval '5 seconds' order by created_at limit 1)
      returning * into ob;
    if ob.id is not null then
      v_mail := jsonb_build_object('id', ob.id, 'to', ob.to_address, 'subject', ob.subject, 'body', ob.body);
      insert into activities (org_id, deal_id, contact_id, type, summary, created_by)
      values (r.org_id, ob.deal_id, ob.contact_id, 'note', 'Automático: enviado por email — ' || coalesce(ob.subject, ''), o.created_by);
    end if;
  end if;
  if p_send and coalesce((o.settings->'notify'->>'leads')::boolean, true) then
    v_alert := jsonb_build_object('to', owner_alert_email(o.id), 'name', c.name, 'company', (select name from companies where id = c.company_id), 'email', c.email, 'phone', c.phone, 'area', c.area, 'channel', c.channel,
      'magnet', m.title, 'kind', m.kind, 'total', r.total, 'weakest', r.weakest, 'deal_id', r.deal_id, 'contact_id', r.contact_id);
  end if;
  return jsonb_build_object('mail', v_mail, 'alert', v_alert, 'sender', sender_of(o));
end $$;
grant execute on function public_magnet_after(uuid, boolean, boolean) to anon, authenticated;

-- Pedidos cujo guia já pode sair (passaram 5 minutos): reclama-os uma única vez e devolve os ids
create or replace function wa_guides_due(p_secret text, p_limit int default 20) returns jsonb
language plpgsql security definer set search_path = p360, public as $$
declare v_org uuid; v jsonb;
begin
  v_org := org_of_secret(p_secret);
  if v_org is null then raise exception 'Sem permissão'; end if;
  with c as (
    update magnet_responses set guide_sent_at = now()
    where id in (select id from magnet_responses where org_id = v_org and guide_sent_at is null and notified_at is not null
                   and created_at <= now() - interval '5 minutes' and created_at > now() - interval '3 hours'
                 order by created_at limit greatest(1, least(p_limit, 50)))
    returning id)
  select jsonb_agg(c.id) into v from c;
  return coalesce(v, '[]'::jsonb);
end $$;
revoke execute on function wa_guides_due(text, int) from public;
grant execute on function wa_guides_due(text, int) to anon, authenticated;

-- O email do guia de um pedido (reclama a mensagem pendente na fila)
create or replace function public_magnet_guide_mail(p_rid uuid) returns jsonb
language plpgsql security definer set search_path = p360, public as $$
declare r magnet_responses%rowtype; m lead_magnets%rowtype; o organizations%rowtype; ob outbox%rowtype;
begin
  select * into r from magnet_responses where id = p_rid and created_at > now() - interval '3 hours';
  if r.id is null then return null; end if;
  select * into m from lead_magnets where id = r.magnet_id;
  select * into o from organizations where id = r.org_id;
  if not coalesce((m.offer->>'auto_email')::boolean, m.kind = 'guide') then return null; end if;
  update outbox set status = 'sent', sent_at = now(), error = null
    where id = (select id from outbox where org_id = r.org_id and contact_id = r.contact_id and channel = 'email' and status = 'pending'
                and step_id is null and created_at >= r.created_at - interval '5 seconds' order by created_at limit 1)
    returning * into ob;
  if ob.id is null then return null; end if;
  insert into activities (org_id, deal_id, contact_id, type, summary, created_by)
  values (r.org_id, ob.deal_id, ob.contact_id, 'note', 'Automático: enviado por email — ' || coalesce(ob.subject, ''), o.created_by);
  return jsonb_build_object('mail', jsonb_build_object('id', ob.id, 'to', ob.to_address, 'subject', ob.subject, 'body', ob.body), 'sender', sender_of(o));
end $$;
grant execute on function public_magnet_guide_mail(uuid) to anon, authenticated;

-- A janela do guia por WhatsApp passa de 15 minutos a 3 horas (o envio já não é imediato)
create or replace function public_magnet_wa(p_rid uuid)
returns jsonb language plpgsql security definer set search_path = p360, public as $$
declare r magnet_responses%rowtype; ob outbox%rowtype;
begin
  select * into r from magnet_responses where id = p_rid and created_at > now() - interval '3 hours';
  if r.id is null then return null; end if;
  update outbox set status = 'sent', sent_at = now(), error = null
    where id = (select id from outbox where org_id = r.org_id and contact_id = r.contact_id and channel = 'whatsapp' and status = 'pending'
                and step_id is null and coalesce(to_address, '') <> '' and created_at >= r.created_at - interval '5 seconds'
                order by created_at limit 1)
    returning * into ob;
  if ob.id is null then return null; end if;
  return jsonb_build_object('id', ob.id, 'to', ob.to_address, 'body', ob.body);
end $$;
create or replace function public_magnet_wa_result(p_rid uuid, p_outbox uuid, p_error text default null)
returns void language plpgsql security definer set search_path = p360, public as $$
declare r magnet_responses%rowtype; ob outbox%rowtype;
begin
  select * into r from magnet_responses where id = p_rid and created_at > now() - interval '3 hours';
  if r.id is null then return; end if;
  select * into ob from outbox where id = p_outbox and contact_id = r.contact_id and channel = 'whatsapp' and status = 'sent';
  if ob.id is null then return; end if;
  if p_error is not null then
    update outbox set status = 'pending', sent_at = null, error = left(p_error, 300) where id = ob.id;
  else
    insert into activities (org_id, deal_id, contact_id, type, summary, created_by)
    values (r.org_id, ob.deal_id, ob.contact_id, 'note', 'Automático: guia enviado por WhatsApp', (select created_by from organizations where id = r.org_id));
  end if;
end $$;
