-- Podcast «Conversas para Vencer»: convidados e as mensagens de WhatsApp antes e depois da gravação.
-- As datas de cada mensagem são calculadas na app (a partir da data da gravação); aqui ficam os convidados,
-- a agenda de mensagens e as reservas (cada mensagem sai uma única vez).
set search_path = p360, public;

create table if not exists podcast_guests (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id) on delete cascade,
  contact_id   uuid references contacts(id) on delete set null,
  name         text not null,
  phone        text not null,
  email        text,
  recording_at timestamptz not null,
  status       text not null default 'active' check (status in ('active', 'cancelled')),
  created_at   timestamptz not null default now()
);
create index if not exists podcast_guests_org on podcast_guests(org_id, recording_at);

create table if not exists podcast_messages (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references organizations(id) on delete cascade,
  guest_id   uuid not null references podcast_guests(id) on delete cascade,
  step       text not null check (step in ('c1', 'd7', 'd2', 'day', 'p1', 'p3', 'p7', 'p14', 'p21')),
  send_at    timestamptz not null,
  status     text not null default 'pending' check (status in ('pending', 'sent', 'skipped', 'failed')),
  sent_at    timestamptz,
  attempts   int not null default 0,
  error      text,
  unique (guest_id, step)
);
create index if not exists podcast_messages_due on podcast_messages(status, send_at);

alter table podcast_guests enable row level security;
alter table podcast_messages enable row level security;
drop policy if exists pg_read on podcast_guests; drop policy if exists pg_write on podcast_guests;
drop policy if exists pm_read on podcast_messages; drop policy if exists pm_write on podcast_messages;
create policy pg_read on podcast_guests for select using (can_read(org_id, 'crm'));
create policy pg_write on podcast_guests for all using (can_write(org_id, 'crm')) with check (can_write(org_id, 'crm'));
create policy pm_read on podcast_messages for select using (can_read(org_id, 'crm'));
create policy pm_write on podcast_messages for all using (can_write(org_id, 'crm')) with check (can_write(org_id, 'crm'));

-- Mensagens que já podem sair. Reclama-as (uma única vez) e devolve o que a app precisa para enviar.
-- As mensagens de nutrição (3, 7, 14 e 21 dias depois) não saem se o convidado já marcou uma conversa 1:1;
-- as de 7, 14 e 21 dias também não saem se ele respondeu depois da primeira dessas mensagens.
create or replace function podcast_claim_due(p_secret text, p_limit int default 20) returns jsonb
language plpgsql security definer set search_path = p360, public as $$
declare v_org uuid; v jsonb;
begin
  v_org := org_of_secret(p_secret);
  if v_org is null then raise exception 'Sem permissão'; end if;

  update podcast_messages pm set status = 'skipped', error = 'Convidado cancelado'
  from podcast_guests g where pm.guest_id = g.id and pm.org_id = v_org and pm.status = 'pending' and g.status <> 'active';

  update podcast_messages pm set status = 'skipped', error = 'Já marcou uma conversa 1:1'
  from podcast_guests g where pm.guest_id = g.id and pm.org_id = v_org and pm.status = 'pending' and pm.send_at <= now()
    and pm.step in ('p3', 'p7', 'p14', 'p21') and g.contact_id is not null
    and exists (select 1 from bookings b where b.contact_id = g.contact_id and b.status = 'confirmed' and b.created_at > g.recording_at - interval '1 day');

  update podcast_messages pm set status = 'skipped', error = 'O convidado respondeu'
  from podcast_guests g where pm.guest_id = g.id and pm.org_id = v_org and pm.status = 'pending' and pm.send_at <= now()
    and pm.step in ('p7', 'p14', 'p21') and g.contact_id is not null
    and exists (select 1 from wa_messages w where w.org_id = v_org and w.contact_id = g.contact_id and w.direction = 'in'
      and w.created_at > coalesce((select sent_at from podcast_messages x where x.guest_id = g.id and x.step = 'p3'), g.recording_at + interval '3 days'));

  with due as (
    select pm.id from podcast_messages pm join podcast_guests g on g.id = pm.guest_id
    where pm.org_id = v_org and pm.status = 'pending' and pm.send_at <= now() and g.status = 'active'
    order by pm.send_at limit greatest(1, least(p_limit, 50))
    for update of pm skip locked),
  c as (update podcast_messages pm set status = 'sent', sent_at = now(), error = null from due where pm.id = due.id returning pm.*)
  select jsonb_agg(jsonb_build_object('id', c.id, 'step', c.step, 'to', g.phone, 'name', g.name, 'recording_at', g.recording_at, 'contact_id', g.contact_id))
  into v from c join podcast_guests g on g.id = c.guest_id;
  return coalesce(v, '[]'::jsonb);
end $$;

-- Resultado do envio: falhou → tenta de novo daqui a 10 minutos (até 3 vezes); correu bem → fica no histórico do contacto
create or replace function podcast_result(p_secret text, p_id uuid, p_error text default null) returns void
language plpgsql security definer set search_path = p360, public as $$
declare v_org uuid; pm podcast_messages%rowtype; g podcast_guests%rowtype;
begin
  v_org := org_of_secret(p_secret);
  if v_org is null then raise exception 'Sem permissão'; end if;
  select * into pm from podcast_messages where id = p_id and org_id = v_org;
  if pm.id is null then return; end if;
  if p_error is not null then
    update podcast_messages set attempts = attempts + 1, error = left(p_error, 300), sent_at = null,
      status = case when attempts + 1 >= 3 then 'failed' else 'pending' end, send_at = now() + interval '10 minutes' where id = p_id;
    return;
  end if;
  select * into g from podcast_guests where id = pm.guest_id;
  insert into activities (org_id, contact_id, type, summary, created_by)
  values (v_org, g.contact_id, 'note', 'Automático: podcast — mensagem enviada por WhatsApp (' || pm.step || ')', (select created_by from organizations where id = v_org));
end $$;

revoke execute on function podcast_claim_due(text, int) from public;
revoke execute on function podcast_result(text, uuid, text) from public;
grant execute on function podcast_claim_due(text, int) to anon, authenticated;
grant execute on function podcast_result(text, uuid, text) to anon, authenticated;
