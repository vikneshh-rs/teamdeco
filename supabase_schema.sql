-- ==========================================================
-- Team DeCo Portal — Supabase Schema & Seed Data
-- Run this in your Supabase project's SQL Editor:
-- Dashboard -> SQL Editor -> New Query -> Paste & Run
-- ==========================================================

-- 1. Create Projects Table
create table if not exists public.projects (
  id text primary key, -- e.g. 'DC-7F3K9P2Q'
  name text not null,
  status text not null default 'In progress',
  progress integer not null default 0 check (progress >= 0 and progress <= 100),
  updated_label text default 'Project in active development',
  url text default 'https://vercel.com',
  update_title text default 'Development is underway',
  update_notes text default 'Milestone progress and project notes will appear here as Team DeCo publishes updates.',
  next_meeting text default 'Thursday · 4:00 PM IST',
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

-- Ensure next_meeting column exists if table is already created
alter table public.projects add column if not exists next_meeting text;

-- 2. Create Milestones Table
create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id text not null references public.projects(id) on delete cascade,
  name text not null,
  phase text not null, -- e.g. 'Phase 01'
  state text not null default 'upcoming' check (state in ('done', 'active', 'upcoming')),
  detail text,
  order_index integer not null default 0,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- 3. Disable Row Level Security (RLS)
alter table public.projects disable row level security;
alter table public.milestones disable row level security;

-- 6. Insert Default Demo Project (DC-7F3K9P2Q)
insert into public.projects (id, name, status, progress, updated_label, url, update_title, update_notes)
values (
  'DC-7F3K9P2Q',
  'Website Development',
  'In progress',
  65,
  'Live database connected · Team DeCo',
  'https://vercel.com',
  'Development is underway',
  'Milestone progress and project notes will appear here as Team DeCo publishes updates.'
)
on conflict (id) do nothing;

-- 7. Insert Demo Milestones
insert into public.milestones (project_id, name, phase, state, detail, order_index)
values
  ('DC-7F3K9P2Q', 'Discovery & requirements', 'Phase 01', 'done', 'Scope and requirements confirmed', 1),
  ('DC-7F3K9P2Q', 'UI/UX design', 'Phase 02', 'done', 'Design direction approved', 2),
  ('DC-7F3K9P2Q', 'Development', 'Phase 03', 'active', 'Core features in development', 3),
  ('DC-7F3K9P2Q', 'Testing & quality assurance', 'Phase 04', 'upcoming', 'Functional and responsive testing', 4),
  ('DC-7F3K9P2Q', 'Final delivery', 'Phase 05', 'upcoming', 'Handover and launch', 5)
on conflict do nothing;

-- 8. Consultation / "Discuss your idea" Inquiries Table
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business text not null,
  whatsapp text not null,
  idea text not null,
  created_at timestamptz not null default timezone('utc'::text, now())
);

alter table public.inquiries disable row level security;

-- 9. DeCo x AIC-PECF Internship Applications Table
create table if not exists public.internship_applications (
  id text primary key, -- e.g. 'INT-A1B2C3'
  name text not null,
  age integer not null,
  gender text not null,
  contact text not null,
  college text not null,
  degree text not null,
  domain text not null,
  duration text not null,
  resume_name text not null,
  resume_type text not null,
  resume_data text not null,
  photo_name text,
  photo_type text,
  photo_data text,
  linkedin text,
  github text,
  favorite_character text not null,
  created_at timestamptz not null default timezone('utc'::text, now())
);

-- Ensure photo columns exist if the table was already created
alter table public.internship_applications add column if not exists photo_name text;
alter table public.internship_applications add column if not exists photo_type text;
alter table public.internship_applications add column if not exists photo_data text;

-- Harden RLS on inquiries & internship_applications (anon INSERT only, authenticated admin SELECT)
alter table public.inquiries enable row level security;
drop policy if exists "Allow public inquiry inserts" on public.inquiries;
create policy "Allow public inquiry inserts"
  on public.inquiries for insert
  to anon, authenticated
  with check (true);
drop policy if exists "Allow admin read inquiries" on public.inquiries;
create policy "Allow admin read inquiries"
  on public.inquiries for select
  to authenticated
  using (true);

alter table public.internship_applications enable row level security;
drop policy if exists "Allow public internship inserts" on public.internship_applications;
create policy "Allow public internship inserts"
  on public.internship_applications for insert
  to anon, authenticated
  with check (true);
drop policy if exists "Allow admin read internships" on public.internship_applications;
create policy "Allow admin read internships"
  on public.internship_applications for select
  to authenticated
  using (true);

-- 10. Privacy-First Web Analytics Tables (Visitors, Pages & Section Time Spent)
create table if not exists public.analytics_page_views (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  session_id text not null,
  page_path text not null,
  referrer text not null default 'Direct',
  device text not null check (device in ('Desktop', 'Mobile', 'Tablet')),
  duration_seconds integer not null default 0 check (duration_seconds >= 0 and duration_seconds <= 3600),
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_apv_created_at on public.analytics_page_views (created_at desc);
create index if not exists idx_apv_visitor_id on public.analytics_page_views (visitor_id);
create index if not exists idx_apv_page_path on public.analytics_page_views (page_path);

alter table public.analytics_page_views enable row level security;
drop policy if exists "Allow public analytics pageview inserts" on public.analytics_page_views;
create policy "Allow public analytics pageview inserts"
  on public.analytics_page_views for insert
  to anon, authenticated
  with check (true);
drop policy if exists "Allow admin read analytics pageviews" on public.analytics_page_views;
create policy "Allow admin read analytics pageviews"
  on public.analytics_page_views for select
  to authenticated
  using (true);

create table if not exists public.analytics_section_durations (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  session_id text not null,
  page_path text not null,
  section_id text not null,
  duration_seconds integer not null default 0 check (duration_seconds >= 0 and duration_seconds <= 1800),
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_asd_created_at on public.analytics_section_durations (created_at desc);
create index if not exists idx_asd_section_id on public.analytics_section_durations (section_id);

alter table public.analytics_section_durations enable row level security;
drop policy if exists "Allow public analytics section inserts" on public.analytics_section_durations;
create policy "Allow public analytics section inserts"
  on public.analytics_section_durations for insert
  to anon, authenticated
  with check (true);
drop policy if exists "Allow admin read analytics sections" on public.analytics_section_durations;
create policy "Allow admin read analytics sections"
  on public.analytics_section_durations for select
  to authenticated
  using (true);
