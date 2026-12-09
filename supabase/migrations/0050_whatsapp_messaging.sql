-- WhatsApp automático (OpenWA): confirmação e lembrete das marcações, guia logo a seguir ao pedido,
-- envio das mensagens das sequências sem passar pelo WhatsApp à mão. O envio faz-se na app (camada
-- src/lib/messaging); aqui ficam só as reservas (cada mensagem é reclamada uma única vez) e o histórico.
set search_path = p360, public;

alter table bookings
  add column if not exists wa_confirmed_at timestamptz,
  add column if not exists wa_reminded_at timestamptz;

-- Marcações cujo WhatsApp está por enviar. Com p_booking: a confirmação dessa marcação.
-- Sem p_booking: os lembretes das reuniões que começam entre 2 e 26 horas a partir de agora.
create or replace function wa_bookings_claim(p_secret text, p_booking uuid default null)
returns jsonb language plpgsql security definer set search_path = p360, public as $$
declare v_org uuid; o organizations%rowtype; v_items jsonb;
begin
  v_org := org_of_secret(p_secret);
  if v_org is null then raise exception 'Sem permissão'; end if;
  select * into o from organizations where id = v_org;
  if p_booking is not null then
    with c as (
      update bookings set wa_confirmed_at = now()
      where id = p_booking and org_id = v_org and status = 'confirmed' and wa_confirmed_at is null
        and coalesce(phone, '') <> '' and starts_at > now()
      returning *)
    select jsonb_agg(jsonb_build_object('id', c.id, 'kind', 'confirmation', 'name', c.name, 'phone', c.phone, 'starts_at', c.starts_at,
      'meet_url', c.meet_url, 'contact_id', c.contact_id, 'deal_id', c.deal_id)) into v_items from c;
  else
    with c as (
      update bookings set wa_reminded_at = now()
      where org_id = v_org and status = 'confirmed' and wa_reminded_at is null and coalesce(phone, '') <> ''
        and starts_at between now() + interval '2 hours' and now() + interval '26 hours'
        and created_at < now() - interval '1 hour'
      returning *)
    select jsonb_agg(jsonb_build_object('id', c.id, 'kind', 'reminder', 'name', c.name, 'phone', c.phone, 'starts_at', c.starts_at,
      'meet_url', c.meet_url, 'contact_id', c.contact_id, 'deal_id', c.deal_id)) into v_items from c;
  end if;
  return jsonb_build_object('org_name', o.name, 'items', coalesce(v_items, '[]'::jsonb));
end $$;

-- Mensagens das sequências por WhatsApp com envio automático ligado (Definições → WhatsApp).
-- Reclama as que já estão na data; a app envia e depois chama wa_outbox_result.
create or replace function wa_outbox_claim(p_secret text, p_limit int default 20)
returns jsonb language plpgsql security definer set search_path = p360, public as $$
declare v_org uuid; o organizations%rowtype; v_items jsonb;
begin
  v_org := org_of_secret(p_secret);
  if v_org is null then raise exception 'Sem permissão'; end if;
  select * into o from organizations where id = v_org;
  if not coalesce((o.settings->'whatsapp'->>'auto')::boolean, false) then return '[]'::jsonb; end if;
  perform set_config('request.jwt.claim.sub', o.created_by::text, true);
  begin perform run_automations(v_org); exception when others then null; end;
  with c as (
    update outbox set status = 'sent', sent_at = now(), error = null
    where id in (select id from outbox where org_id = v_org and channel = 'whatsapp' and status = 'pending'
                   and step_id is not null and coalesce(to_address, '') <> ''
                   and coalesce(due_on, current_date) <= (now() at time zone 'Europe/Lisbon')::date
                 order by created_at limit greatest(1, least(p_limit, 50)))
    returning *)
  select jsonb_agg(jsonb_build_object('id', c.id, 'to', c.to_address, 'body', c.body)) into v_items from c;
  return coalesce(v_items, '[]'::jsonb);
end $$;

-- Resultado do envio de uma mensagem reclamada: falhou → volta à fila com o erro; correu bem → fica no histórico.
create or replace function wa_outbox_result(p_secret text, p_outbox uuid, p_error text default null)
returns void language plpgsql security definer set search_path = p360, public as $$
declare v_org uuid; ob outbox%rowtype;
begin
  v_org := org_of_secret(p_secret);
  if v_org is null then raise exception 'Sem permissão'; end if;
  if p_error is not null then
    update outbox set status = 'failed', sent_at = null, error = left(p_error, 300) where id = p_outbox and org_id = v_org;
    return;
  end if;
  select * into ob from outbox where id = p_outbox and org_id = v_org;
  if ob.id is null then return; end if;
  insert into activities (org_id, deal_id, contact_id, type, summary, created_by)
  values (v_org, ob.deal_id, ob.contact_id, 'note', 'Automático: WhatsApp enviado', (select created_by from organizations where id = v_org));
end $$;

-- Histórico de uma mensagem enviada fora das sequências (confirmação ou lembrete de reunião)
create or replace function wa_log(p_secret text, p_contact uuid, p_deal uuid, p_to text, p_body text, p_summary text, p_error text default null)
returns void language plpgsql security definer set search_path = p360, public as $$
declare v_org uuid;
begin
  v_org := org_of_secret(p_secret);
  if v_org is null then raise exception 'Sem permissão'; end if;
  insert into outbox (org_id, contact_id, deal_id, channel, to_address, body, status, sent_at, error, due_on)
  values (v_org, p_contact, p_deal, 'whatsapp', p_to, p_body, case when p_error is null then 'sent' else 'failed' end,
          case when p_error is null then now() end, left(p_error, 300), current_date);
  if p_error is null and p_contact is not null then
    insert into activities (org_id, deal_id, contact_id, type, summary, created_by)
    values (v_org, p_deal, p_contact, 'note', p_summary, (select created_by from organizations where id = v_org));
  end if;
end $$;

-- O guia por WhatsApp logo a seguir ao pedido: reclama a mensagem que o pedido deixou na fila
create or replace function public_magnet_wa(p_rid uuid)
returns jsonb language plpgsql security definer set search_path = p360, public as $$
declare r magnet_responses%rowtype; ob outbox%rowtype;
begin
  select * into r from magnet_responses where id = p_rid and created_at > now() - interval '15 minutes';
  if r.id is null then return null; end if;
  update outbox set status = 'sent', sent_at = now(), error = null
    where id = (select id from outbox where org_id = r.org_id and contact_id = r.contact_id and channel = 'whatsapp' and status = 'pending'
                and step_id is null and coalesce(to_address, '') <> '' and created_at >= r.created_at - interval '5 seconds'
                order by created_at limit 1)
    returning * into ob;
  if ob.id is null then return null; end if;
  return jsonb_build_object('id', ob.id, 'to', ob.to_address, 'body', ob.body);
end $$;

-- Resultado do envio do guia: falhou → volta à fila com o erro; correu bem → fica no histórico do contacto
create or replace function public_magnet_wa_result(p_rid uuid, p_outbox uuid, p_error text default null)
returns void language plpgsql security definer set search_path = p360, public as $$
declare r magnet_responses%rowtype; ob outbox%rowtype;
begin
  select * into r from magnet_responses where id = p_rid and created_at > now() - interval '15 minutes';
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

revoke execute on function wa_bookings_claim(text, uuid) from public;
revoke execute on function wa_outbox_claim(text, int) from public;
revoke execute on function wa_outbox_result(text, uuid, text) from public;
revoke execute on function wa_log(text, uuid, uuid, text, text, text, text) from public;
revoke execute on function public_magnet_wa(uuid) from public;
revoke execute on function public_magnet_wa_result(uuid, uuid, text) from public;
grant execute on function wa_bookings_claim(text, uuid) to anon, authenticated;
grant execute on function wa_outbox_claim(text, int) to anon, authenticated;
grant execute on function wa_outbox_result(text, uuid, text) to anon, authenticated;
grant execute on function wa_log(text, uuid, uuid, text, text, text, text) to anon, authenticated;
grant execute on function public_magnet_wa(uuid) to anon, authenticated;
grant execute on function public_magnet_wa_result(uuid, uuid, text) to anon, authenticated;
