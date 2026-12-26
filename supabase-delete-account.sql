-- Lets a logged-in member delete their own account from the "Delete account" button.
-- Run this ONCE in Supabase > SQL Editor, after supabase-setup.sql.
-- Deleting the account also deletes the profile and experience rows automatically.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer set search_path = public
as $$
begin
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
