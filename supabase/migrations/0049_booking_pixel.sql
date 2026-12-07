set search_path = p360, public, extensions;

-- Página de confirmação da marcação: devolve também o Meta Pixel (evento Schedule)
create or replace function public_booking_get(p_id uuid) returns jsonb
language sql stable security definer set search_path = p360, public as $$
  select jsonb_build_object('id', b.id, 'starts_at', b.starts_at, 'ends_at', b.ends_at, 'name', b.name, 'status', b.status,
    'org', coalesce(o.legal_name, o.name), 'author', coalesce(o.signature_name, pr.full_name, o.name), 'slug', o.public_slug,
    'location', o.booking->>'location', 'meet_url', coalesce(b.meet_url, o.booking->>'meet_url'), 'title', coalesce(nullif(o.booking->>'title', ''), 'Reunião 1:1'),
    'pixel', nullif(o.settings->'pixel'->>'meta', ''))
  from bookings b join organizations o on o.id = b.org_id left join profiles pr on pr.id = o.created_by where b.id = p_id;
$$;
