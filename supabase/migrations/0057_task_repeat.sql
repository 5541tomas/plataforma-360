-- Tarefas recorrentes: ao concluir, cria a próxima
set search_path = p360, public;
alter table tasks add column if not exists repeat text check (repeat in ('daily','weekly','monthly'));
