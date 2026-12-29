-- MOON (MUN Morocco): the facts an organiser publishes
-- Run this in Supabase > SQL Editor > New query. Safe to run more than once:
-- every statement either uses "if not exists" or drops what it is about to
-- create first.
--
-- What this is for
--   conferences.js and conference.js read `conference_facts` on every visit:
--   the dates, city, venue, fee and registration state an approved organiser
--   published on their own conference page. Without the table both reads
--   return 404 and the site falls back to conferences-2026-27.json, so the
--   organiser layer never shows. This file creates that table, the public read
--   policy it needs, and the trigger that dates every fact an organiser sets.
--
-- Where the shape comes from
--   From the code, not from the static file. conferences.js reads the row flat
--   (facts.fee_state, facts.reg_opens, facts.updated_at ...) and conference.js
--   writes it flat with an upsert on conference_key, so the columns below are
--   the keys those two files actually use. The `fee` and `registration` jsonb
--   columns hold the same values as one nested object each, kept in step by
--   the trigger in section 5: the label helpers render a nested fee
--   ({state, amount, currency, unit, low, high}) and registration
--   ({state, opens, closes, who}), so the nested view is there for anything
--   that reads the row as data rather than as a row.
--
-- supabase-conference-claims.sql also creates this table, because a claim and
-- the facts it unlocks belong together. Running this file afterwards is safe
-- and makes the definition the one below; running it before is safe too.

-- 1. The table ----------------------------------------------------------------
create table if not exists public.conference_facts (
  conference_key  text primary key check (char_length(conference_key) between 1 and 120),
  conference_name text not null check (char_length(conference_name) between 1 and 160),
  claimed_by      uuid references public.profiles(id) on delete set null,
  start_date      date,
  end_date        date,
  city            text check (city is null or char_length(city) <= 60),
  venue           text check (venue is null or char_length(venue) <= 100),
  -- 'free' is what conference.js sends when the organiser picks Free: amount 0
  -- and state 'free'. 'third-party' is a fee a listing site carries when the
  -- organiser published none; it is why fee_low and fee_high exist.
  fee_state       text not null default 'not-published'
                    check (fee_state in ('published', 'free', 'third-party', 'not-published')),
  fee_amount      numeric(10, 2) check (fee_amount is null or fee_amount >= 0),
  fee_currency    text not null default 'MAD' check (char_length(fee_currency) between 2 and 4),
  fee_unit        text check (fee_unit is null or char_length(fee_unit) <= 40),
  fee_low         numeric(10, 2) check (fee_low is null or fee_low >= 0),
  fee_high        numeric(10, 2) check (fee_high is null or fee_high >= 0),
  fee_note        text check (fee_note is null or char_length(fee_note) <= 200),
  fee             jsonb not null default '{}'::jsonb,
  reg_state       text not null default 'not-open'
                    check (reg_state in ('opens', 'open', 'restricted', 'closed', 'not-open', 'over')),
  reg_opens       date,
  reg_closes      date,
  reg_who         text check (reg_who is null or char_length(reg_who) <= 120),
  reg_note        text check (reg_note is null or char_length(reg_note) <= 300),
  registration    jsonb not null default '{}'::jsonb,
  -- Who confirmed the dates. The page does not read this column today: it calls
  -- the dates 'confirmed' when the row holds any, and otherwise keeps the
  -- static file's state. Kept so a row can record the state directly.
  dates_state     text check (dates_state is null or dates_state in ('confirmed', 'listing', 'held', 'unverified')),
  updated_at      timestamptz not null default now()
);

-- A table created by an earlier run of supabase-conference-claims.sql has the
-- flat columns only. These four carry the nested view and the two fee-range
-- ends, so add them when the table is already there.
alter table public.conference_facts
  add column if not exists fee_low numeric(10, 2),
  add column if not exists fee_high numeric(10, 2),
  add column if not exists fee jsonb not null default '{}'::jsonb,
  add column if not exists registration jsonb not null default '{}'::jsonb,
  add column if not exists dates_state text;

-- The fee states the form can send, under this file's own name, so a table the
-- claims file created with the narrower list ('published', 'not-published')
-- stops rejecting "Free".
alter table public.conference_facts drop constraint if exists conference_facts_fee_state_check;
alter table public.conference_facts
  add constraint conference_facts_fee_state_check
  check (fee_state in ('published', 'free', 'third-party', 'not-published'));

-- 2. Who can read it -----------------------------------------------------------
-- Every field here is what a delegate is meant to see, so the read is open and
-- there is nothing to hide behind an account.
alter table public.conference_facts enable row level security;

drop policy if exists "Anyone reads the facts an organiser published" on public.conference_facts;
create policy "Anyone reads the facts an organiser published"
  on public.conference_facts for select
  using (true);

grant select on public.conference_facts to anon, authenticated;

-- 3. Who can write it ----------------------------------------------------------
-- Only the member holding the approved claim for that conference, and only
-- under their own name. The helper comes from supabase-conference-claims.sql;
-- when that file has not been run there is no claim to hold, so the write
-- policies are skipped rather than created against a function that is missing.
grant insert, update, delete on public.conference_facts to authenticated;

do $$
begin
  if to_regclass('public.conference_claims') is not null
     and to_regprocedure('public.moon_can_edit_conference(text)') is not null then
    execute 'drop policy if exists "Organisers publish their facts" on public.conference_facts';
    execute 'create policy "Organisers publish their facts" on public.conference_facts '
         || 'for insert to authenticated with check (claimed_by = (select auth.uid()) '
         || 'and public.moon_can_edit_conference(conference_key))';

    execute 'drop policy if exists "Organisers update their facts" on public.conference_facts';
    execute 'create policy "Organisers update their facts" on public.conference_facts '
         || 'for update to authenticated using (public.moon_can_edit_conference(conference_key)) '
         || 'with check (claimed_by = (select auth.uid()) '
         || 'and public.moon_can_edit_conference(conference_key))';

    execute 'drop policy if exists "Organisers remove their facts" on public.conference_facts';
    execute 'create policy "Organisers remove their facts" on public.conference_facts '
         || 'for delete to authenticated using (public.moon_can_edit_conference(conference_key))';
  end if;
end $$;

-- 4. Keep updated_at honest ----------------------------------------------------
-- The page prints the date an organiser last set these facts, so the column is
-- set on the way in rather than left to whoever writes the row.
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

-- 5. The nested view -----------------------------------------------------------
-- `fee` and `registration` are built from the flat columns on every write, so
-- they cannot drift from what the page reads. Empty fields are dropped rather
-- than stored as null: {state: 'published', amount: 850, currency: 'MAD'}.
create or replace function public.moon_conference_facts_nested()
returns trigger
language plpgsql
as $$
begin
  new.fee := jsonb_strip_nulls(jsonb_build_object(
    'state',    new.fee_state,
    'amount',   new.fee_amount,
    'currency', new.fee_currency,
    'unit',     new.fee_unit,
    'low',      new.fee_low,
    'high',     new.fee_high,
    'note',     new.fee_note
  ));
  new.registration := jsonb_strip_nulls(jsonb_build_object(
    'state',  new.reg_state,
    'opens',  new.reg_opens,
    'closes', new.reg_closes,
    'who',    new.reg_who,
    'note',   new.reg_note
  ));
  return new;
end;
$$;

drop trigger if exists conference_facts_nested on public.conference_facts;
create trigger conference_facts_nested
  before insert or update on public.conference_facts
  for each row execute function public.moon_conference_facts_nested();

-- 6. Make the API see the new table now ----------------------------------------
notify pgrst, 'reload schema';
