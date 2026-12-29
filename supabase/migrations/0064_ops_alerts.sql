-- Avisos operacionais: resposta de lead no WhatsApp, WhatsApp desligado (com reenvio das falhadas), leads sem contacto, vistas guardadas
set search_path = p360, public;

create table if not exists ops_state (
  org_id uuid not null references organizations(id) on delete cascade,
  key text not null, value jsonb not null default '{}', updated_at timestamptz not null default now(),
  primary key (org_id, key)
);
alter table ops_state enable row level security;

CREATE OR REPLACE FUNCTION p360.wa_inbound(p_secret text, p_event text, p_data jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'p360', 'public'
AS $function$
declare
  v_org uuid; v_rows int; v_name text; v_in boolean; v_chat text; v_phone text; v_id text; v_kind text; v_status text;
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
    get diagnostics v_rows = row_count;
    -- Aviso ao dono quando uma conversa nova (ou parada há 30 min) recebe resposta
    if v_in and v_rows > 0 and not exists (
      select 1 from wa_messages where org_id = v_org and chat_id = v_chat and direction = 'in'
        and created_at > now() - interval '30 minutes' and external_id is distinct from v_id) then
      v_name := coalesce((select name from contacts where id = wa_contact_for(v_org, v_phone)), nullif(coalesce(p_data->'contact'->>'pushName', p_data->'contact'->>'name', p_data->>'pushName'), ''), v_phone, 'Contacto');
      return jsonb_build_object('ok', true, 'alert', jsonb_build_object('to', owner_alert_email(v_org), 'name', v_name, 'phone', v_phone,
        'text', left(coalesce(p_data->>'body', ''), 240), 'chat', v_chat),
        'sender', (select sender_of(o) from organizations o where o.id = v_org));
    end if;
    return jsonb_build_object('ok', true);
  end if;

  if p_event in ('message.ack', 'message.failed') then
    v_status := coalesce(p_data->>'status', case when p_event = 'message.failed' then 'failed' end);
    update wa_messages set status = v_status
    where org_id = v_org and external_id = coalesce(p_data->>'messageId', p_data->>'id') and direction = 'out';
    return jsonb_build_object('ok', true);
  end if;

  return jsonb_build_object('ok', true, 'skipped', p_event);
end $function$
;

create or replace function wa_health(p_secret text, p_ok boolean) returns jsonb
language plpgsql security definer set search_path = p360, public as $$
declare v_org uuid; st jsonb; v_down timestamptz; v_alerted timestamptz; v_n int := 0; v_alert boolean := false;
begin
  v_org := org_of_secret(p_secret);
  if v_org is null then raise exception 'not allowed'; end if;
  select value into st from ops_state where org_id = v_org and key = 'wa_health';
  v_down := nullif(st->>'down_since', '')::timestamptz; v_alerted := nullif(st->>'alerted_at', '')::timestamptz;
  if p_ok then
    if v_down is not null then
      update podcast_messages set status = 'pending', attempts = 0, send_at = now(), error = null
        where org_id = v_org and status = 'failed' and sent_at is null and (error ilike '%session%' or error ilike '%not active%' or error ilike '%openwa%' or error ilike '%whatsapp%');
      get diagnostics v_n = row_count;
      delete from ops_state where org_id = v_org and key = 'wa_health';
      return jsonb_build_object('recovered', true, 'retried', v_n, 'down_since', v_down, 'to', owner_alert_email(v_org),
        'sender', (select sender_of(o) from organizations o where o.id = v_org));
    end if;
    return jsonb_build_object('ok', true);
  end if;
  -- em baixo: guarda desde quando e avisa (no máximo de 6 em 6 horas)
  if v_down is null then v_down := now(); end if;
  -- só avisa se estiver em baixo há 3+ minutos (reinícios curtos não contam) e no máximo de 6 em 6 horas
  if v_down < now() - interval '3 minutes' and (v_alerted is null or v_alerted < now() - interval '6 hours') then v_alert := true; v_alerted := now(); end if;
  insert into ops_state (org_id, key, value) values (v_org, 'wa_health', jsonb_build_object('down_since', v_down, 'alerted_at', v_alerted))
  on conflict (org_id, key) do update set value = excluded.value, updated_at = now();
  return jsonb_build_object('down', true, 'alert', v_alert, 'down_since', v_down, 'to', owner_alert_email(v_org),
    'sender', (select sender_of(o) from organizations o where o.id = v_org));
end $$;

create or replace function stale_leads(p_secret text) returns jsonb
language plpgsql security definer set search_path = p360, public as $$
declare v_org uuid;
begin
  v_org := org_of_secret(p_secret);
  if v_org is null then raise exception 'not allowed'; end if;
  return coalesce((select jsonb_agg(x) from (
    select dl.title, coalesce(c.name, dl.title) as name, c.phone, extract(epoch from now() - dl.last_activity_at)::int / 3600 as hours
    from v_deals dl left join contacts c on c.id = dl.contact_id
    where dl.org_id = v_org and dl.status = 'open' and dl.last_activity_at < now() - interval '1 day' and dl.created_at > now() - interval '30 days'
      and dl.stage_id = (select s.id from stages s where s.pipeline_id = dl.pipeline_id and not s.is_won and not s.is_lost order by s.position limit 1)
    order by dl.last_activity_at limit 10) x), '[]'::jsonb);
end $$;

create table if not exists saved_views (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  name text not null, query text not null default '', created_at timestamptz not null default now()
);
create index if not exists saved_views_org_idx on saved_views(org_id);
alter table saved_views enable row level security;
drop policy if exists saved_views_read on saved_views;
create policy saved_views_read on saved_views for select using (can_read(org_id, 'crm'));
drop policy if exists saved_views_write on saved_views;
create policy saved_views_write on saved_views for all using (can_write(org_id, 'crm')) with check (can_write(org_id, 'crm'));
