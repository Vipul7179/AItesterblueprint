-- Migration 004: Custom Kanban Columns & Flexible Job Statuses
-- Safe migration: preserves all existing jobs and default statuses.

-- 1. Relax jobs.status check constraint so custom column names are supported
alter table public.jobs
  drop constraint if exists jobs_status_check;

alter table public.jobs
  add constraint jobs_status_nonempty check (char_length(trim(status)) > 0);

-- 2. Create kanban_columns table for user-owned custom columns & ordering
create table if not exists public.kanban_columns (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) > 0),
  position integer not null default 0,
  is_default boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, title)
);

create index if not exists idx_kanban_columns_user_pos
  on public.kanban_columns(user_id, position asc);

create trigger trg_kanban_columns_updated_at
  before update on public.kanban_columns
  for each row execute function public.set_updated_at();

-- 3. Enable Row Level Security (RLS)
alter table public.kanban_columns enable row level security;

create policy "kanban_columns_select_own"
  on public.kanban_columns for select
  using (auth.uid() = user_id);

create policy "kanban_columns_insert_own"
  on public.kanban_columns for insert
  with check (auth.uid() = user_id);

create policy "kanban_columns_update_own"
  on public.kanban_columns for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "kanban_columns_delete_own"
  on public.kanban_columns for delete
  using (auth.uid() = user_id);
