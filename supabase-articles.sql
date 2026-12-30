-- MOON (MUN Morocco): articles
-- Run this in Supabase > SQL Editor > New query, AFTER supabase-setup.sql.
-- This creates the articles table, the security rules and the image storage.
-- Afterwards, run supabase-make-me-admin.sql to make YOUR account the site admin.

-- 1. Who is an admin ----------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;

drop policy if exists "Admins can see their own row" on public.admins;
create policy "Admins can see their own row"
  on public.admins for select to authenticated
  using ((select auth.uid()) = user_id);
grant select on public.admins to authenticated;

create or replace function public.is_admin()
returns boolean
language sql stable
security definer set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 2. Articles ------------------------------------------------------------------
create table if not exists public.articles (
  id            uuid primary key default gen_random_uuid(),
  title         text not null check (char_length(title) between 1 and 160),
  summary       text not null default '' check (char_length(summary) <= 400),
  body          text not null default '',
  cover_url     text,
  tags          text[] not null default '{}',
  lang          text not null default 'en' check (lang in ('en', 'fr', 'ar')),
  author_id     uuid references public.profiles(id) on delete set null,
  author_name   text,
  published     boolean not null default false,
  published_at  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists articles_created_idx on public.articles (created_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists articles_updated_at on public.articles;
create trigger articles_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

alter table public.articles enable row level security;

-- Everyone can read PUBLISHED articles; admins also see drafts.
drop policy if exists "Read published articles" on public.articles;
create policy "Read published articles"
  on public.articles for select
  using (published or public.is_admin());
drop policy if exists "Admins add articles" on public.articles;
create policy "Admins add articles"
  on public.articles for insert to authenticated
  with check (public.is_admin());
drop policy if exists "Admins edit articles" on public.articles;
create policy "Admins edit articles"
  on public.articles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "Admins delete articles" on public.articles;
create policy "Admins delete articles"
  on public.articles for delete to authenticated
  using (public.is_admin());

grant select on public.articles to anon;
grant select, insert, update, delete on public.articles to authenticated;

-- 3. Images used in articles (covers and pictures inside the text) -------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('article-images', 'article-images', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "Article images are public" on storage.objects;
create policy "Article images are public"
  on storage.objects for select
  using (bucket_id = 'article-images');
drop policy if exists "Admins upload article images" on storage.objects;
create policy "Admins upload article images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'article-images' and public.is_admin());
drop policy if exists "Admins replace article images" on storage.objects;
create policy "Admins replace article images"
  on storage.objects for update to authenticated
  using (bucket_id = 'article-images' and public.is_admin())
  with check (bucket_id = 'article-images' and public.is_admin());
drop policy if exists "Admins delete article images" on storage.objects;
create policy "Admins delete article images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'article-images' and public.is_admin());
