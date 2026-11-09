-- Galactic Water Federation: host applications.
-- Run this once in the Supabase SQL editor.
--
-- The public site may INSERT a row with the anon key. It may not SELECT,
-- UPDATE, or DELETE. Organizers read the table in the Supabase dashboard
-- or with the service_role key, which must never be placed in js/config.js.

create table if not exists public.gwf_host_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null
    check (char_length(btrim(full_name)) between 2 and 120),
  preferred_name text
    check (preferred_name is null or char_length(btrim(preferred_name)) between 1 and 80),
  email text not null
    check (
      char_length(email) between 3 and 160
      and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    ),
  discord_handle text not null
    check (char_length(btrim(discord_handle)) between 2 and 64),
  consented_at timestamptz not null default now()
);

comment on table public.gwf_host_applications is
  'Host applications submitted from join.html. Insert-only for the public site.';
comment on column public.gwf_host_applications.consented_at is
  'When the applicant agreed to the privacy note.';

create index if not exists gwf_host_applications_created_at_idx
  on public.gwf_host_applications (created_at desc);

alter table public.gwf_host_applications enable row level security;

-- Remove every public privilege, then allow inserts only.
revoke all on table public.gwf_host_applications from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant insert on table public.gwf_host_applications to anon, authenticated;

drop policy if exists "host applications insert only"
  on public.gwf_host_applications;

create policy "host applications insert only"
  on public.gwf_host_applications
  for insert
  to anon, authenticated
  with check (true);

-- The old tables from the previous build are intentionally not dropped here.
-- If you still have them, review them and remove them manually when you are
-- sure you no longer need the data.
