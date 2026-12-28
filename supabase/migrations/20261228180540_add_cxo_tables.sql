-- ==========================================================
-- DeCo (teamdeco.in) — CXO Tables: Inquiries, Internships & Analytics
-- Hardened RLS: public anon/authenticated INSERT only.
-- Reads happen server-side only via SUPABASE_SERVICE_ROLE_KEY inside
-- the Google-Authenticator-protected /cxo/dashboard route.
-- ==========================================================

-- 1. Consultation / "Discuss your idea" Inquiries
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  business text not null,
  whatsapp text not null,
  idea text not null,
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_inquiries_created_at
  on public.inquiries (created_at desc);

alter table public.inquiries enable row level security;
revoke all on table public.inquiries from anon, authenticated;
grant insert on table public.inquiries to anon, authenticated;

drop policy if exists "Allow public inquiry inserts" on public.inquiries;
create policy "Allow public inquiry inserts"
  on public.inquiries for insert
  to anon, authenticated
  with check (true);

-- 2. DeCo x AIC-PECF Internship Applications
create table if not exists public.internship_applications (
  id text primary key,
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

alter table public.internship_applications add column if not exists photo_name text;
alter table public.internship_applications add column if not exists photo_type text;
alter table public.internship_applications add column if not exists photo_data text;

create index if not exists idx_internships_created_at
  on public.internship_applications (created_at desc);

alter table public.internship_applications enable row level security;
revoke all on table public.internship_applications from anon, authenticated;
grant insert on table public.internship_applications to anon, authenticated;

drop policy if exists "Allow public internship inserts" on public.internship_applications;
create policy "Allow public internship inserts"
  on public.internship_applications for insert
  to anon, authenticated
  with check (true);

-- 3. Privacy-First Web Analytics: Page Views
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

create index if not exists idx_apv_created_at
  on public.analytics_page_views (created_at desc);
create index if not exists idx_apv_visitor_id
  on public.analytics_page_views (visitor_id);
create index if not exists idx_apv_page_path
  on public.analytics_page_views (page_path);

alter table public.analytics_page_views enable row level security;
revoke all on table public.analytics_page_views from anon, authenticated;
grant insert on table public.analytics_page_views to anon, authenticated;

drop policy if exists "Allow public analytics pageview inserts" on public.analytics_page_views;
create policy "Allow public analytics pageview inserts"
  on public.analytics_page_views for insert
  to anon, authenticated
  with check (true);

-- 4. Privacy-First Web Analytics: Section Time Spent
create table if not exists public.analytics_section_durations (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  session_id text not null,
  page_path text not null,
  section_id text not null,
  duration_seconds integer not null default 0 check (duration_seconds >= 0 and duration_seconds <= 1800),
  created_at timestamptz not null default timezone('utc'::text, now())
);

create index if not exists idx_asd_created_at
  on public.analytics_section_durations (created_at desc);
create index if not exists idx_asd_section_id
  on public.analytics_section_durations (section_id);

alter table public.analytics_section_durations enable row level security;
revoke all on table public.analytics_section_durations from anon, authenticated;
grant insert on table public.analytics_section_durations to anon, authenticated;

drop policy if exists "Allow public analytics section inserts" on public.analytics_section_durations;
create policy "Allow public analytics section inserts"
  on public.analytics_section_durations for insert
  to anon, authenticated
  with check (true);
