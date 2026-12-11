-- Tarefas: prioridade (0 normal, 1 alta) e notas
set search_path = p360, public;
alter table tasks add column if not exists priority smallint not null default 0;
alter table tasks add column if not exists notes text;
create index if not exists tasks_org_open_idx on tasks (org_id, done, due_date);
