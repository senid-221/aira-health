-- Optional starting point only. Do not store medical records until you have
-- authentication, explicit consent, row-level security policies, and a privacy review.
create table if not exists public.user_health_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  age smallint check (age between 1 and 120),
  health_goal text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_health_profiles enable row level security;

create policy "Users can read their own profile"
on public.user_health_profiles for select
using (auth.uid() = id);

create policy "Users can insert their own profile"
on public.user_health_profiles for insert
with check (auth.uid() = id);

create policy "Users can update their own profile"
on public.user_health_profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- No symptom history, prescriptions, reports, or chat transcripts are stored here.