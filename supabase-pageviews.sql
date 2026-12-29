-- MOON (MUN Morocco): a cookieless visitor counter
-- Run this in Supabase > SQL Editor > New query, AFTER supabase-articles.sql,
-- which creates public.is_admin(). It is safe to run twice: every statement
-- creates what is missing or replaces what it made last time, so a second run
-- changes nothing and raises no error.
--
-- What this adds
--   page_views  one row per page view: the path, the host the visitor arrived
--               from, a random id for that browser tab, the kind of device and
--               the time. That is all. No IP address, no user agent, no cookie,
--               no fingerprint, and nothing that follows a visitor from one tab
--               to the next, so a row cannot be traced back to a person.
--
-- Who can do what
--   Anyone may add a row: that is what counting a visit is. Nobody may read
--   them except the site admin, and the page that reads them is insights.html.
--   No row can be edited or deleted through the API once written.
--
-- After running it
--   Open insights.html while logged in as the site admin. Until this file has
--   run, that page says the counter is not set up yet and nothing is counted.

-- 1. The rows ----------------------------------------------------------------
create table if not exists public.page_views (
  id            uuid primary key default gen_random_uuid(),
  path          text not null check (char_length(path) between 1 and 300),
  referrer_host text check (referrer_host is null or char_length(referrer_host) between 1 and 120),
  session_id    text not null check (char_length(session_id) between 8 and 64),
  device        text not null check (device in ('phone', 'tablet', 'desktop')),
  created_at    timestamptz not null default now()
);

create index if not exists page_views_created_idx
  on public.page_views (created_at desc);
create index if not exists page_views_path_idx
  on public.page_views (path, created_at desc);

alter table public.page_views enable row level security;

-- 2. Write for everyone, read for the admin -----------------------------------
-- The insert rule is open on purpose: a visitor is not logged in, and the only
-- thing a row may hold is what views.js sends. The column checks above are what
-- keep a row to that shape.
drop policy if exists "Anyone records a page view" on public.page_views;
create policy "Anyone records a page view"
  on public.page_views for insert to anon, authenticated
  with check (true);

drop policy if exists "Admins read the page views" on public.page_views;
create policy "Admins read the page views"
  on public.page_views for select to authenticated
  using (public.is_admin());

grant insert on public.page_views to anon, authenticated;
grant select on public.page_views to authenticated;

-- No update policy and no delete policy, so nothing can be rewritten or
-- removed through the API. To clear the numbers, an admin does it in the SQL
-- editor on purpose: truncate public.page_views;

-- 3. Make the API see the new table now ---------------------------------------
notify pgrst, 'reload schema';
