-- Galactic Water Federation. Supabase schema.
-- Run once in the Supabase SQL editor for the project you intend to use.
-- The table is insert-only for the public anon role: visitors can submit the
-- team application but nobody can read submissions back from the browser.
-- Review records in Table Editor, or with the service_role key from a
-- trusted server only.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------- team applications

create table if not exists public.gwf_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  preferred_name text not null check (char_length(preferred_name) between 1 and 80),
  email text not null check (
    char_length(email) between 5 and 160 and position('@' in email) > 1
  ),
  discord_handle text not null check (char_length(discord_handle) between 2 and 64)
);

comment on table public.gwf_applications is 'GWF team applications (name, preferred name, email, Discord username). Insert-only via anon.';

-- If you ran an older version of this schema, drop the columns the site no
-- longer uses. Safe to run on a fresh project too: nothing to drop.
alter table public.gwf_applications
  drop column if exists sector,
  drop column if exists intake_volume,
  drop column if exists tier;

-- The old fake "endowment" pledges are gone from the site. Remove the table.
drop table if exists public.gwf_endowments;

alter table public.gwf_applications enable row level security;
revoke all on public.gwf_applications from anon, authenticated;
grant insert on public.gwf_applications to anon;

drop policy if exists "gwf_applications_insert" on public.gwf_applications;
create policy "gwf_applications_insert"
  on public.gwf_applications
  for insert
  to anon
  with check (true);

create index if not exists gwf_applications_created_at_idx
  on public.gwf_applications (created_at desc);

-- Optional: throttle abusive clients at the edge. Enable rate limiting in
-- Supabase Auth / API settings, or put the site behind a WAF.
