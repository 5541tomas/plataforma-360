-- Número sem WhatsApp no guia: cria uma tarefa para pedir o número certo
set search_path = p360, public;
create or replace function p360.public_magnet_wa_result(p_rid uuid, p_outbox uuid, p_error text default null)
returns void language plpgsql security definer set search_path = p360, public as $$
declare r magnet_responses%rowtype; ob outbox%rowtype; v_owner uuid; v_name text;
begin
  select * into r from magnet_responses where id = p_rid and created_at > now() - interval '3 hours';
  if r.id is null then return; end if;
  select * into ob from outbox where id = p_outbox and contact_id = r.contact_id and channel = 'whatsapp' and status = 'sent';
  if ob.id is null then return; end if;
  if p_error is not null then
    update outbox set status = 'pending', sent_at = null, error = left(p_error, 300) where id = ob.id;
    -- número sem WhatsApp: fica uma tarefa para pedires o número certo (o guia segue por email)
    if p_error ilike '%não tem WhatsApp%' or p_error ilike '%número de WhatsApp inválido%' then
      v_owner := (select created_by from organizations where id = r.org_id);
      select name into v_name from contacts where id = ob.contact_id;
      insert into tasks (org_id, owner_id, title, due_date, deal_id, module)
      values (r.org_id, v_owner, left('O número de ' || coalesce(v_name, 'uma lead') || ' (' || coalesce(ob.to_address, '?') || ') não tem WhatsApp: pede o número certo. O guia seguiu por email.', 300), current_date, ob.deal_id, 'crm');
    end if;
  else
    insert into activities (org_id, deal_id, contact_id, type, summary, created_by)
    values (r.org_id, ob.deal_id, ob.contact_id, 'note', 'Automático: guia enviado por WhatsApp', (select created_by from organizations where id = r.org_id));
  end if;
end $$;
