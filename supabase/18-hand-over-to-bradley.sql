-- Sprinkler Wrangler: hand the app over to Bradley.
-- Run ONCE in the Supabase SQL Editor, after the project has been moved to Bradley's Supabase organization.
-- Bradley becomes the chief admin and the platform owner. Keith stays an admin until Bradley removes him
-- (Team page -> Change role), so nothing is locked out during the switch.
--
-- Bradley is found as the "assistant chief" (the account that can delete jobs and customers),
-- so this works whatever email he signs in with.

do $$
declare b uuid;
begin
  select id into b from public.profiles
   where role = 'tech' and can_delete and not is_chief
   order by created_at limit 1;
  if b is null then raise exception 'Could not find Bradley (assistant chief). Make him assistant chief on the Team page first.'; end if;

  update public.profiles set is_chief = false where is_chief;
  update public.profiles set is_chief = true, is_admin = true, can_delete = true where id = b;

  delete from public.platform_admins;
  insert into public.platform_admins (user_id) values (b);
end $$;

-- Check: should list Bradley as chief.
select email, is_chief, is_admin, can_delete from public.profiles where role = 'tech' order by is_chief desc, email;
