-- Makes your account the MOON site admin, so you can write articles.
-- 1. Create your account on the website first (so it exists in Supabase).
-- 2. Replace YOUR-EMAIL@example.com below with the email you signed up with.
-- 3. Paste this into Supabase > SQL Editor > New query and click Run.
-- It should say "Success. 1 row affected". If it says 0 rows, the email does not match.
insert into public.admins (user_id)
select id from auth.users where email = 'YOUR-EMAIL@example.com'
on conflict do nothing;
