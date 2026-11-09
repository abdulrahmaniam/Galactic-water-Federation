-- Galactic Water Federation. Supabase schema.
-- Run once in the Supabase SQL editor for the project you intend to use.
-- Both tables are insert-only for the public anon role; nobody can read
-- submissions from the browser. Review records in Table Editor or with the
-- service_role key from a trusted server.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- applications

create table if not exists public.gwf_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  sector text not null check (char_length(sector) between 1 and 80),
  discord_handle text not null check (char_length(discord_handle) between 2 and 64),
  intake_volume numeric(6, 2) not null check (intake_volume >= 0 and intake_volume <= 100),
  tier text not null check (char_length(tier) between 1 and 80)
);

comment on table public.gwf_applications is 'GWF personnel roster applications (insert-only via anon).';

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

-- ------------------------------------------------------------------ endowments

create table if not exists public.gwf_endowments (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  amount numeric(12, 2) not null check (amount >= 100 and amount <= 10000000),
  tier text not null check (char_length(tier) between 1 and 80),
  donor_name text not null check (char_length(donor_name) between 2 and 120),
  billing_email text not null check (
    char_length(billing_email) between 5 and 160 and position('@' in billing_email) > 1
  ),
  billing_sector text not null check (char_length(billing_sector) between 1 and 80),
  instrument text not null check (char_length(instrument) between 1 and 60)
);

comment on table public.gwf_endowments is 'GWF funding manifest pledges in simulated credits (insert-only via anon).';

alter table public.gwf_endowments enable row level security;
revoke all on public.gwf_endowments from anon, authenticated;
grant insert on public.gwf_endowments to anon;

drop policy if exists "gwf_endowments_insert" on public.gwf_endowments;
create policy "gwf_endowments_insert"
  on public.gwf_endowments
  for insert
  to anon
  with check (true);

create index if not exists gwf_endowments_created_at_idx
  on public.gwf_endowments (created_at desc);

-- Optional: throttle abusive clients at the edge. Enable rate limiting in
-- Supabase Auth / API settings, or put the site behind a WAF.
