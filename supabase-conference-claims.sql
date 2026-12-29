-- MOON (MUN Morocco): organiser claims
-- Run this in Supabase > SQL Editor > New query, AFTER supabase-articles.sql.
-- It uses public.profiles and public.is_admin(), which that file and
-- supabase-setup.sql already create.
--
-- What this adds
--   conference_claims  one row per request to maintain a conference page,
--                      tied to the member who sent it. Private: a claim holds
--                      a contact address and a note to the reviewer, so only
--                      the claimant and the site admins can read one.
--   conference_facts   what an approved claimant publishes: the dates, the
--                      fee, the registration state and the venue. Public,
--                      because the point of it is that delegates see it.
--
-- How a claim is checked
--   By hand. An admin compares the contact in the claim with the organiser's
--   own page before approving it, and one conference can have only one
--   approved claim at a time. A static site cannot prove control of an inbox
--   or an Instagram account on its own, so this file does not pretend to: the
--   strength of the check is that a named member asked, a person looked, and
--   every field they then publish is dated and visible to everyone.

-- 1. Claims -------------------------------------------------------------------
create table if not exists public.conference_claims (
  id              uuid primary key default gen_random_uuid(),
  conference_key  text not null check (char_length(conference_key) between 1 and 120),
  conference_name text not null check (char_length(conference_name) between 1 and 120),
  user_id         uuid not null references public.profiles(id) on delete cascade,
  role            text not null check (char_length(role) between 2 and 120),
  contact         text not null check (char_length(contact) between 3 and 300),
  evidence        text not null default '' check (char_length(evidence) <= 600),
  status          text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'revoked')),
  created_at      timestamptz not null default now(),
  reviewed_at     timestamptz
);

create index if not exists conference_claims_status_idx
  on public.conference_claims (status, created_at desc);

-- One approved claim per conference. Two members may ask at the same time; only
-- one of them can end up maintaining the page.
create unique index if not exists conference_claims_one_approved
  on public.conference_claims (conference_key) where status = 'approved';

alter table public.conference_claims enable row level security;

drop policy if exists "Claimants read their own claim" on public.conference_claims;
create policy "Claimants read their own claim"
  on public.conference_claims for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Admins read every claim" on public.conference_claims;
create policy "Admins read every claim"
  on public.conference_claims for select to authenticated
  using (public.is_admin());

drop policy if exists "Members send a claim" on public.conference_claims;
create policy "Members send a claim"
  on public.conference_claims for insert to authenticated
  with check ((select auth.uid()) = user_id and status = 'pending');

drop policy if exists "Claimants edit a pending claim" on public.conference_claims;
create policy "Claimants edit a pending claim"
  on public.conference_claims for update to authenticated
  using ((select auth.uid()) = user_id and status = 'pending')
  with check ((select auth.uid()) = user_id and status = 'pending');

drop policy if exists "Claimants withdraw their claim" on public.conference_claims;
create policy "Claimants withdraw their claim"
  on public.conference_claims for delete to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Admins review claims" on public.conference_claims;
create policy "Admins review claims"
  on public.conference_claims for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins delete claims" on public.conference_claims;
create policy "Admins delete claims"
  on public.conference_claims for delete to authenticated
  using (public.is_admin());

grant select, insert, update, delete on public.conference_claims to authenticated;

-- 2. The facts an organiser publishes -----------------------------------------
create table if not exists public.conference_facts (
  conference_key  text primary key check (char_length(conference_key) between 1 and 120),
  conference_name text not null,
  claimed_by      uuid references public.profiles(id) on delete set null,
  start_date      date,
  end_date        date,
  city            text,
  venue           text,
  fee_state       text check (fee_state in ('published', 'not-published')),
  fee_amount      numeric(10, 2) check (fee_amount is null or fee_amount >= 0),
  fee_currency    text default 'MAD',
  fee_unit        text,
  fee_note        text,
  reg_state       text check (reg_state in ('opens', 'open', 'restricted', 'closed', 'not-open', 'over')),
  reg_opens       date,
  reg_closes      date,
  reg_who         text,
  reg_note        text,
  updated_at      timestamptz not null default now()
);

alter table public.conference_facts enable row level security;

drop policy if exists "Anyone reads the facts an organiser published" on public.conference_facts;
create policy "Anyone reads the facts an organiser published"
  on public.conference_facts for select
  using (true);

-- The question the write policies ask: does the caller hold the approved claim
-- for this conference? Security definer, so it can read the claims table
-- whatever the caller's own row-level access is.
create or replace function public.moon_can_edit_conference(k text)
returns boolean
language sql stable
security definer set search_path = public
as $$
  select exists (
    select 1 from public.conference_claims c
    where c.conference_key = k
      and c.user_id = (select auth.uid())
      and c.status = 'approved'
  );
$$;
revoke all on function public.moon_can_edit_conference(text) from public;
grant execute on function public.moon_can_edit_conference(text) to authenticated;

drop policy if exists "Organisers publish their facts" on public.conference_facts;
create policy "Organisers publish their facts"
  on public.conference_facts for insert to authenticated
  with check (claimed_by = (select auth.uid()) and public.moon_can_edit_conference(conference_key));

drop policy if exists "Organisers update their facts" on public.conference_facts;
create policy "Organisers update their facts"
  on public.conference_facts for update to authenticated
  using (public.moon_can_edit_conference(conference_key))
  with check (claimed_by = (select auth.uid()) and public.moon_can_edit_conference(conference_key));

drop policy if exists "Organisers remove their facts" on public.conference_facts;
create policy "Organisers remove their facts"
  on public.conference_facts for delete to authenticated
  using (public.moon_can_edit_conference(conference_key));

grant select on public.conference_facts to anon, authenticated;
grant insert, update, delete on public.conference_facts to authenticated;

-- 3. Keep updated_at honest ---------------------------------------------------
create or replace function public.moon_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists conference_facts_touch on public.conference_facts;
create trigger conference_facts_touch
  before update on public.conference_facts
  for each row execute function public.moon_touch_updated_at();

-- 4. Make the API see the new tables now --------------------------------------
notify pgrst, 'reload schema';
