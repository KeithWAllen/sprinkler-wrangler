-- =====================================================================
-- Sprinkler Wrangler: Office role (Bradley, Dec 19 2026)
-- Run once in Supabase: SQL Editor → New query → paste all → Run. Safe to run again.
--
-- Office staff (e.g. Dellen Allen, dispatch): full access like an assistant chief
-- (admin + can delete jobs and customers), but NOT a technician: left off the
-- technician pickers and the Dispatch board columns. Only the chief admin sets it.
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

select 'Office role update complete' as result;
