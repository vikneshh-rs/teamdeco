-- ==========================================================
-- DeCo Intern Portal — Profiles, Attendance, Tasks & Mentor Board
-- All 4 tables use strict server-only access (RLS enabled,
-- zero public/anon privileges). Reads & writes happen exclusively
-- through server routes/actions using SUPABASE_SERVICE_ROLE_KEY
-- behind signed HTTP-only sessions (/intern & /cxo).
-- ==========================================================

-- 1. Enrolled Intern Profiles (login: intern_id + name as password)
create table if not exists public.intern_profiles (
  intern_id text primary key,
  name text not null,
  domain text not null default 'General',
  duration text,
  college text,
  contact text,
  photo_data text,
  status text not null default 'waiting'
    check (status in ('waiting', 'assigned', 'active', 'completed')),
  project_title text,
  project_brief text,
  mentor_name text,
  mentor_notes text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.intern_profiles enable row level security;
revoke all on table public.intern_profiles from anon, authenticated;

-- 2. Daily Attendance (Clock In / Clock Out) & Daily Work Briefs
create table if not exists public.intern_attendance (
  id uuid primary key default gen_random_uuid(),
  intern_id text not null references public.intern_profiles(intern_id) on delete cascade,
  work_date date not null,
  clock_in_at timestamptz not null,
  clock_out_at timestamptz,
  total_minutes integer check (total_minutes is null or (total_minutes >= 0 and total_minutes <= 1440)),
  daily_brief text,
  blockers text,
  mentor_feedback text,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  unique (intern_id, work_date)
);

create index if not exists idx_ia_intern_date
  on public.intern_attendance (intern_id, work_date desc);

alter table public.intern_attendance enable row level security;
revoke all on table public.intern_attendance from anon, authenticated;

-- 3. Mentor-Assigned Tasks
create table if not exists public.intern_tasks (
  id uuid primary key default gen_random_uuid(),
  intern_id text not null references public.intern_profiles(intern_id) on delete cascade,
  title text not null,
  details text,
  status text not null default 'todo'
    check (status in ('todo', 'in_progress', 'done')),
  due_date date,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_it_intern_id
  on public.intern_tasks (intern_id, created_at desc);

alter table public.intern_tasks enable row level security;
revoke all on table public.intern_tasks from anon, authenticated;

-- 4. Mentor Notes, Resources & Announcements (intern_id NULL = all interns)
create table if not exists public.intern_announcements (
  id uuid primary key default gen_random_uuid(),
  intern_id text references public.intern_profiles(intern_id) on delete cascade,
  title text not null,
  body text not null,
  link_url text,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_iann_intern_created
  on public.intern_announcements (intern_id, created_at desc);

alter table public.intern_announcements enable row level security;
revoke all on table public.intern_announcements from anon, authenticated;
