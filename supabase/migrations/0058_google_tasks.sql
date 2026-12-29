-- Sincronização das tarefas com o Google Tasks (dois sentidos)
set search_path = p360, public;
alter table tasks add column if not exists gtask_id text, add column if not exists gtask_updated text;
create unique index if not exists tasks_gtask_uidx on tasks(owner_id, gtask_id) where gtask_id is not null;
alter table integrations add column if not exists tasks_list_id text, add column if not exists tasks_synced_at timestamptz,
  add column if not exists tasks_error text, add column if not exists tasks_lock timestamptz;
