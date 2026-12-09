-- Caixa de conversas do WhatsApp: mensagens recebidas e enviadas (pelo OpenWA), por conversa
set search_path = p360, public;

create table if not exists wa_messages (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  contact_id  uuid references contacts(id) on delete set null,
  chat_id     text not null,                 -- 351912345678@c.us (ou @lid)
  phone       text,                          -- só dígitos, quando conhecido
  name        text,                          -- nome que a pessoa tem no WhatsApp
  direction   text not null check (direction in ('in', 'out')),
  body        text not null default '',
  kind        text not null default 'text',  -- text, image, audio, document…
  external_id text,                          -- id da mensagem no WhatsApp
  status      text,                          -- sent, delivered, read, failed (mensagens enviadas)
  sent_by     uuid,                          -- quem respondeu pela plataforma
  created_at  timestamptz not null default now(),
  read_at     timestamptz                    -- mensagem recebida lida na plataforma
);
create unique index if not exists wa_messages_ext on wa_messages (org_id, external_id);
create index if not exists wa_messages_chat on wa_messages (org_id, chat_id, created_at desc);
create index if not exists wa_messages_unread on wa_messages (org_id) where direction = 'in' and read_at is null;

alter table wa_messages enable row level security;
drop policy if exists wam_read on wa_messages;
drop policy if exists wam_write on wa_messages;
create policy wam_read on wa_messages for select using (can_read(org_id, 'crm'));
create policy wam_write on wa_messages for all using (can_write(org_id, 'crm')) with check (can_write(org_id, 'crm'));
grant select, insert, update on wa_messages to authenticated;

-- Uma linha por conversa: última mensagem, por ler, contacto
create or replace view v_wa_chats with (security_invoker = true) as
select distinct on (m.org_id, m.chat_id)
  m.org_id, m.chat_id,
  coalesce(m.phone, (select x.phone from wa_messages x where x.org_id = m.org_id and x.chat_id = m.chat_id and x.phone is not null limit 1)) as phone,
  coalesce(c.name, (select x.name from wa_messages x where x.org_id = m.org_id and x.chat_id = m.chat_id and x.direction = 'in' and x.name is not null order by x.created_at desc limit 1)) as name,
  coalesce(m.contact_id, (select x.contact_id from wa_messages x where x.org_id = m.org_id and x.chat_id = m.chat_id and x.contact_id is not null limit 1)) as contact_id,
  m.body as last_body, m.direction as last_direction, m.created_at as last_at,
  (select count(*) from wa_messages u where u.org_id = m.org_id and u.chat_id = m.chat_id and u.direction = 'in' and u.read_at is null)::int as unread
from wa_messages m
left join contacts c on c.id = (select x.contact_id from wa_messages x where x.org_id = m.org_id and x.chat_id = m.chat_id and x.contact_id is not null limit 1)
order by m.org_id, m.chat_id, m.created_at desc;
grant select on v_wa_chats to authenticated;

-- Contacto do CRM com o mesmo número (compara os últimos 9 dígitos)
create or replace function wa_contact_for(p_org uuid, p_phone text) returns uuid
language sql stable security definer set search_path = p360, public as $$
  select id from contacts
  where org_id = p_org and length(coalesce(p_phone, '')) >= 9 and phone is not null
    and right(regexp_replace(phone, '\D', '', 'g'), 9) = right(p_phone, 9)
  order by created_at desc limit 1;
$$;
revoke execute on function wa_contact_for(uuid, text) from anon, authenticated, public;

-- Evento do webhook do OpenWA (chamado pela rota /api/webhooks/whatsapp depois de verificar a assinatura)
create or replace function wa_inbound(p_secret text, p_event text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = p360, public as $$
declare
  v_org uuid; v_in boolean; v_chat text; v_phone text; v_id text; v_kind text; v_status text;
begin
  v_org := org_of_secret(p_secret);
  if v_org is null then raise exception 'not allowed'; end if;

  if p_event in ('message.received', 'message.sent') then
    -- Só conversas individuais (grupos, estados e listas ficam de fora)
    if coalesce((p_data->>'isGroup')::boolean, false) or coalesce(p_data->>'kind', 'individual') <> 'individual' then
      return jsonb_build_object('ok', true, 'skipped', 'not_individual');
    end if;
    v_in := p_event = 'message.received' and not coalesce((p_data->>'fromMe')::boolean, false);
    v_chat := case when v_in then p_data->>'from' else coalesce(p_data->>'to', p_data->>'chatId') end;
    if v_chat is null or v_chat = '' then return jsonb_build_object('ok', true, 'skipped', 'no_chat'); end if;
    v_phone := nullif(regexp_replace(coalesce(
      case when v_in then p_data->>'senderPhone' end,
      case when v_chat like '%@c.us' or v_chat like '%@s.whatsapp.net' then split_part(v_chat, '@', 1) end, ''), '\D', '', 'g'), '');
    v_id := nullif(p_data->>'id', '');
    v_kind := coalesce(nullif(p_data->>'type', ''), 'text');
    if v_kind = 'chat' then v_kind := 'text'; end if;
    insert into wa_messages (org_id, contact_id, chat_id, phone, name, direction, body, kind, external_id, status, created_at)
    values (
      v_org, wa_contact_for(v_org, v_phone), v_chat, v_phone,
      case when v_in then nullif(coalesce(p_data->'contact'->>'pushName', p_data->'contact'->>'name', p_data->>'pushName'), '') end,
      case when v_in then 'in' else 'out' end,
      left(coalesce(p_data->>'body', ''), 8000), v_kind, v_id,
      case when v_in then null else 'sent' end,
      coalesce(to_timestamp(nullif(p_data->>'timestamp', '')::double precision), now())
    )
    on conflict (org_id, external_id) do nothing;
    return jsonb_build_object('ok', true);
  end if;

  if p_event in ('message.ack', 'message.failed') then
    v_status := coalesce(p_data->>'status', case when p_event = 'message.failed' then 'failed' end);
    update wa_messages set status = v_status
    where org_id = v_org and external_id = coalesce(p_data->>'messageId', p_data->>'id') and direction = 'out';
    return jsonb_build_object('ok', true);
  end if;

  return jsonb_build_object('ok', true, 'skipped', p_event);
end $$;
grant execute on function wa_inbound(text, text, jsonb) to anon, authenticated;

-- Liga ao contacto as conversas antigas quando um contacto passa a ter número
create or replace function wa_link_contact() returns trigger
language plpgsql security definer set search_path = p360, public as $$
begin
  if new.phone is not null and (tg_op = 'INSERT' or new.phone is distinct from old.phone) then
    update wa_messages set contact_id = new.id
    where org_id = new.org_id and contact_id is null and phone is not null and length(phone) >= 9
      and right(phone, 9) = right(regexp_replace(new.phone, '\D', '', 'g'), 9);
  end if;
  return new;
end $$;
drop trigger if exists contacts_wa_link on contacts;
create trigger contacts_wa_link after insert or update of phone on contacts for each row execute function wa_link_contact();
