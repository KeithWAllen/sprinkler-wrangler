-- =====================================================================
-- Sprinkler Wrangler: Office role (Bradley, Dec 19 2026)
-- Run once in Supabase: SQL Editor → New query → paste all → Run. Safe to run again.
--
-- Office staff (e.g. Dellen Allen, dispatch) are their own role: an admin who can also delete
-- jobs and customers (is_office, not the assistant-chief flag), but who can NOT remove team
-- members, and who is NOT a technician (left off the technician pickers and the Dispatch board
-- columns). Only the chief admin sets it.
-- =====================================================================

alter table public.profiles add column if not exists is_office boolean not null default false;

create or replace function public.set_office(p_email text, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_chief() then raise exception 'Only the chief admin can change the office role'; end if;
  p_email := lower(trim(p_email));
  update public.profiles set is_office = p_on
   where lower(email) = p_email and role = 'tech'
     and company_id = (select company_id from public.profiles where id = auth.uid());
  if not found then raise exception 'No team member with that email'; end if;
end $$;
revoke all on function public.set_office(text, boolean) from public;
grant execute on function public.set_office(text, boolean) to authenticated;

-- Office can delete jobs, reports, invoices and customers (its own right, not assistant chief).
create or replace function public.can_delete() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and role = 'tech' and is_admin and (is_chief or can_delete or is_office));
$$;

-- Team: office staff may add technicians but not remove anyone.
create or replace function public.set_staff(p_email text, p_staff boolean) returns void
language plpgsql security definer set search_path = public as $$
declare co uuid := public.my_company();
begin
  if not public.is_admin() then raise exception 'Only admins can manage the team'; end if;
  p_email := lower(trim(p_email));
  if p_email = '' then raise exception 'Enter an email'; end if;
  if p_staff then
    if exists (select 1 from public.staff_emails where email = p_email and company_id <> co)
       or exists (select 1 from public.profiles where email = p_email and role = 'tech' and company_id <> co) then
      raise exception 'That email is already on another company''s team';
    end if;
    insert into public.staff_emails (email, company_id) values (p_email, co) on conflict do nothing;
    update public.profiles set role = 'tech', company_id = co where email = p_email;
  else
    if exists (select 1 from public.profiles where id = auth.uid() and is_office and not is_chief) then
      raise exception 'Office staff can''t remove team members';
    end if;
    if p_email = (select email from public.profiles where id = auth.uid()) then
      raise exception 'You can''t remove yourself';
    end if;
    if exists (select 1 from public.profiles where email = p_email and is_chief and company_id = co) then
      raise exception 'The chief admin can''t be removed';
    end if;
    if exists (select 1 from public.profiles where email = p_email and is_admin and company_id = co) and not public.is_chief() then
      raise exception 'Only the chief admin can remove an admin';
    end if;
    delete from public.staff_emails where email = p_email and company_id = co;
    update public.profiles set role = 'owner', is_admin = false where email = p_email and company_id = co;
  end if;
end $$;

select 'Office role update complete' as result;
