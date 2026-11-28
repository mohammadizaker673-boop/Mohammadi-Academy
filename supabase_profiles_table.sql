-- Mohammadi Academy — create the missing public.profiles table
-- ================================================================
-- WHY THIS IS NEEDED
-- The website's login (admin, student and teacher) reads the user's
-- role from the "profiles" table in Supabase. That table was never
-- created in the current Supabase project (the project was recreated
-- on 2026-11-09 after the old one was deleted), so every role lookup
-- comes back empty. The admin login page then treats the admin as a
-- non-admin, signs him straight back out, and shows "Access denied".
-- That is why logging in as admin returns to the login page even
-- though the email and password are correct.
--
-- HOW TO RUN IT (2 minutes, one time only)
-- 1. Open the Supabase dashboard for this project.
-- 2. Left menu -> SQL Editor -> New query.
-- 3. Paste this whole file in and press Run.
-- 4. Then log in again at /dashboard with the admin email.
--    No password change is needed.
--
-- After this runs, the three admin emails are marked admin, and the
-- admin portal will let them in. Student/teacher logins and the
-- signup-approval flow also start working, because they read the
-- same table.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  display_name text not null default '',
  phone text not null default '',
  role text not null default 'student'
    check (role in ('admin', 'teacher', 'student')),
  created_at timestamptz not null default now(),
  last_login timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Same model as the rest of this project's tables (see
-- supabase_schema.sql): any signed-in user may read/write rows, and
-- the app itself enforces who is admin, teacher or student.
create policy "auth_access" on public.profiles
  for all to authenticated using (true) with check (true);

-- Mark the academy admin accounts as admin. Matches them by email
-- against the real auth users, so no user id has to be copied by hand.
insert into public.profiles (id, email, display_name, role, created_at, last_login)
select
  id,
  email,
  coalesce(raw_user_meta_data ->> 'display_name', split_part(email, '@', 1)),
  'admin',
  now(),
  now()
from auth.users
where lower(email) in (
  'zakeradham54@gmail.com',
  'mohammadizaker673@gmail.com',
  'admin@mohammadiacademy.com'
)
on conflict (id) do update
  set role = 'admin',
      email = excluded.email,
      updated_at = now();
