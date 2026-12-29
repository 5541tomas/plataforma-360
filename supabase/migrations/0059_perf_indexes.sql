-- Índices por organização nas tabelas que vão crescer com as leads
set search_path = p360, public;
create index if not exists magnet_views_org_idx on magnet_views(org_id);
create index if not exists magnet_responses_org_idx on magnet_responses(org_id);
create index if not exists podcast_messages_org_idx on podcast_messages(org_id, status, send_at);
create index if not exists proposals_org_idx on proposals(org_id);
create index if not exists receivables_org_idx on receivables(org_id, status, due_date);
create index if not exists companies_org_idx on companies(org_id);
create index if not exists enrollments_org_idx on enrollments(org_id);
create index if not exists event_registrations_org_idx on event_registrations(org_id);
create index if not exists testimonials_org_idx on testimonials(org_id);
create index if not exists objections_org_idx on objections(org_id);
