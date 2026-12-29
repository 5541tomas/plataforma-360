-- Etiquetas (tags) nas leads/contactos
set search_path = p360, public;
alter table contacts add column if not exists tags text[] not null default '{}';
create index if not exists contacts_tags_idx on contacts using gin (tags);
