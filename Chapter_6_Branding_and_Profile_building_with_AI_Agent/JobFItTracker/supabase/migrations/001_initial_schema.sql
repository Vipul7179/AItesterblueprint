-- Migration 001: JobFitTracker Initial PostgreSQL Schema
-- Run in Supabase SQL Editor or via Supabase CLI

create extension if not exists "pgcrypto";

-- Helper trigger function for updated_at timestamps
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  career_title text not null default '',
  experience_level text not null default 'Mid-Level',
  experience_years integer not null default 0 check (experience_years >= 0),
  skills_profile text[] not null default '{}',
  preferred_locations text[] not null default '{}',
  preferred_work_mode text not null default 'Any' check (preferred_work_mode in ('Remote', 'Hybrid', 'On-site', 'Any')),
  preferred_salary_range text not null default '',
  theme text not null default 'light' check (theme in ('light', 'dark')),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Automatically create a profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. RESUMES
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  resume_name text not null,
  file_path text,
  file_name text,
  file_type text not null default 'manual' check (file_type in ('pdf', 'docx', 'manual')),
  file_size bigint,
  version_tag text default 'v1.0',
  target_role text,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_resumes_user_id on public.resumes(user_id);

create trigger trg_resumes_updated_at
  before update on public.resumes
  for each row execute function public.set_updated_at();

-- 3. JOBS
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_name text not null,
  job_title text not null,
  company_website text,
  job_url text,
  linkedin_url text,
  location text,
  work_mode text not null default 'Remote' check (work_mode in ('Remote', 'Hybrid', 'On-site')),
  employment_type text not null default 'Full-time' check (employment_type in ('Full-time', 'Part-time', 'Contract', 'Internship')),
  salary_range text,
  currency text not null default 'USD',
  status text not null default 'Wishlist' check (status in ('Wishlist', 'Applied', 'Follow-up', 'Interview', 'Offer', 'Rejected')),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  resume_id uuid references public.resumes(id) on delete set null,
  resume_used text,
  recruiter_name text,
  recruiter_email text,
  recruiter_linkedin text,
  job_description text,
  notes text,
  skills_required text[] not null default '{}',
  date_added date not null default current_date,
  date_applied date,
  follow_up_date date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_jobs_user_id on public.jobs(user_id);
create index if not exists idx_jobs_user_status on public.jobs(user_id, status);
create index if not exists idx_jobs_user_date_added on public.jobs(user_id, date_added desc);

create trigger trg_jobs_updated_at
  before update on public.jobs
  for each row execute function public.set_updated_at();

-- 4. ACTIVITIES
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete cascade,
  activity_type text not null,
  description text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_activities_user_created on public.activities(user_id, created_at desc);

-- 5. INTERVIEWS
create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  interview_round text,
  interview_type text default 'Technical' check (interview_type in ('Phone Screen', 'Technical', 'System Design', 'Behavioral', 'Onsite', 'Final', 'Other')),
  interview_date date not null,
  interview_time text,
  meeting_link text,
  interviewer_name text,
  preparation_notes text,
  outcome text default 'Pending' check (outcome in ('Pending', 'Passed', 'Next Round', 'Rejected', 'Offer')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_interviews_user_date on public.interviews(user_id, interview_date);
create index if not exists idx_interviews_job_id on public.interviews(job_id);

-- 6. FOLLOW_UPS
create table if not exists public.follow_ups (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  follow_up_date date not null,
  notes text,
  completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_follow_ups_user_date on public.follow_ups(user_id, follow_up_date);
create index if not exists idx_follow_ups_job_id on public.follow_ups(job_id);
