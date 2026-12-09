-- O negócio é opcional ao inscrever um contacto numa sequência (o tipo gerado passa a dizê-lo)
set search_path = p360, public;

CREATE OR REPLACE FUNCTION p360.enroll_contact(p_sequence uuid, p_contact uuid, p_deal uuid DEFAULT NULL::uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'p360', 'public'
AS $function$
declare v_id uuid; v_org uuid; v_delay int; v_stage uuid;
begin
  select org_id into v_org from sequences where id = p_sequence and active;
  if v_org is null then return null; end if;
  if auth.uid() is not null and not can_write(v_org, 'crm') then raise exception 'Sem permissão'; end if;
  if exists (select 1 from enrollments where sequence_id = p_sequence and contact_id = p_contact and status = 'active') then return null; end if;
  select delay_days into v_delay from sequence_steps where sequence_id = p_sequence order by position limit 1;
  select stage_id into v_stage from deals where id = p_deal;
  insert into enrollments (org_id, sequence_id, contact_id, deal_id, next_step, next_run_at, stage_at_start)
  values (v_org, p_sequence, p_contact, p_deal, 1, current_date + coalesce(v_delay, 0), v_stage)
  returning id into v_id;
  return v_id;
end $function$;
