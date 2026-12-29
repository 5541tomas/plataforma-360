-- Regras por etiqueta: quando um contacto recebe a etiqueta X → inscreve numa sequência ou cria uma tarefa
set search_path = p360, public;
alter table automation_rules drop constraint if exists automation_rules_trigger_check;
alter table automation_rules add constraint automation_rules_trigger_check
  check (trigger in ('form_lead', 'stage_enter', 'deal_won', 'deal_lost', 'inactive_days', 'lost_after_days', 'client_every_days', 'tag_added'));

create or replace function contact_tag_rules() returns trigger
language plpgsql security definer set search_path = p360, public as $$
declare r automation_rules%rowtype; t text; v_owner uuid; v_seq uuid;
begin
  for t in select unnest(new.tags) except select unnest(case when tg_op = 'UPDATE' then old.tags else '{}'::text[] end) loop
    for r in select * from automation_rules where org_id = new.org_id and active and trigger = 'tag_added' and lower(trigger_config->>'tag') = lower(t) loop
      if r.action = 'enroll' then
        v_seq := nullif(r.action_config->>'sequence_id', '')::uuid;
        if v_seq is not null and not exists (select 1 from enrollments where sequence_id = v_seq and contact_id = new.id) then
          perform enroll_contact(v_seq, new.id, null);
        end if;
      elsif r.action = 'task' then
        v_owner := (select created_by from organizations where id = new.org_id);
        insert into tasks (org_id, owner_id, title, due_date, module)
        values (new.org_id, v_owner, left(replace(replace(coalesce(r.action_config->>'title', r.name), '{{negocio}}', new.name), '{{contacto}}', new.name), 300),
                current_date + coalesce((r.action_config->>'days')::int, 0), 'crm');
      end if;
    end loop;
  end loop;
  return new;
end $$;

drop trigger if exists contacts_tag_rules on contacts;
create trigger contacts_tag_rules after insert or update of tags on contacts for each row execute function contact_tag_rules();
