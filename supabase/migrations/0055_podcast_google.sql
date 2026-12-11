-- Evento do Google Calendar de cada gravação do podcast (para o atualizar ou apagar)
set search_path = p360, public;
alter table podcast_guests add column if not exists google_event_id text;
