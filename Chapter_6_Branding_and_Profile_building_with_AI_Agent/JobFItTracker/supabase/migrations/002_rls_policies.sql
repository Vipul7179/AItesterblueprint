-- Migration 002: Row Level Security (RLS) Policies
-- Ensures strict per-user isolation and related-record ownership verification.

-- Enable RLS on all user-owned tables
alter table public.profiles enable row level security;
alter table public.resumes enable row level security;
alter table public.jobs enable row level security;
alter table public.activities enable row level security;
alter table public.interviews enable row level security;
alter table public.follow_ups enable row level security;

-- ============================================================
-- PROFILES
-- ============================================================
create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "profiles_delete_own"
  on public.profiles for delete
  using (auth.uid() = id);

-- ============================================================
-- RESUMES
-- ============================================================
create policy "resumes_select_own"
  on public.resumes for select
  using (auth.uid() = user_id);

create policy "resumes_insert_own"
  on public.resumes for insert
  with check (auth.uid() = user_id);

create policy "resumes_update_own"
  on public.resumes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "resumes_delete_own"
  on public.resumes for delete
  using (auth.uid() = user_id);

-- ============================================================
-- JOBS (verifies optional resume_id also belongs to auth.uid())
-- ============================================================
create policy "jobs_select_own"
  on public.jobs for select
  using (auth.uid() = user_id);

create policy "jobs_insert_own"
  on public.jobs for insert
  with check (
    auth.uid() = user_id
    and (
      resume_id is null
      or exists (
        select 1 from public.resumes r
        where r.id = resume_id and r.user_id = auth.uid()
      )
    )
  );

create policy "jobs_update_own"
  on public.jobs for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (
      resume_id is null
      or exists (
        select 1 from public.resumes r
        where r.id = resume_id and r.user_id = auth.uid()
      )
    )
  );

create policy "jobs_delete_own"
  on public.jobs for delete
  using (auth.uid() = user_id);

-- ============================================================
-- ACTIVITIES (verifies optional job_id belongs to auth.uid())
-- ============================================================
create policy "activities_select_own"
  on public.activities for select
  using (auth.uid() = user_id);

create policy "activities_insert_own"
  on public.activities for insert
  with check (
    auth.uid() = user_id
    and (
      job_id is null
      or exists (
        select 1 from public.jobs j
        where j.id = job_id and j.user_id = auth.uid()
      )
    )
  );

create policy "activities_update_own"
  on public.activities for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and (
      job_id is null
      or exists (
        select 1 from public.jobs j
        where j.id = job_id and j.user_id = auth.uid()
      )
    )
  );

create policy "activities_delete_own"
  on public.activities for delete
  using (auth.uid() = user_id);

-- ============================================================
-- INTERVIEWS (verifies job_id belongs to auth.uid())
-- ============================================================
create policy "interviews_select_own"
  on public.interviews for select
  using (auth.uid() = user_id);

create policy "interviews_insert_own"
  on public.interviews for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.jobs j
      where j.id = job_id and j.user_id = auth.uid()
    )
  );

create policy "interviews_update_own"
  on public.interviews for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.jobs j
      where j.id = job_id and j.user_id = auth.uid()
    )
  );

create policy "interviews_delete_own"
  on public.interviews for delete
  using (auth.uid() = user_id);

-- ============================================================
-- FOLLOW_UPS (verifies job_id belongs to auth.uid())
-- ============================================================
create policy "follow_ups_select_own"
  on public.follow_ups for select
  using (auth.uid() = user_id);

create policy "follow_ups_insert_own"
  on public.follow_ups for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.jobs j
      where j.id = job_id and j.user_id = auth.uid()
    )
  );

create policy "follow_ups_update_own"
  on public.follow_ups for update
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.jobs j
      where j.id = job_id and j.user_id = auth.uid()
    )
  );

create policy "follow_ups_delete_own"
  on public.follow_ups for delete
  using (auth.uid() = user_id);
