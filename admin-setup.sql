-- Run once in Supabase > SQL Editor, AFTER creating the admin user.
-- The admin email is already filled in.

create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.admins enable row level security;  -- no policies: visitors cannot read or edit it

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;

alter table public.reports add column if not exists created_at timestamptz;
alter table public.reports alter column created_at set default now();
alter table public.reports enable row level security;

drop policy if exists sk_read on public.reports;
drop policy if exists sk_insert on public.reports;
drop policy if exists sk_insert_guard on public.reports;
drop policy if exists sk_update on public.reports;
drop policy if exists sk_update_guard on public.reports;
drop policy if exists sk_delete on public.reports;
drop policy if exists sk_delete_guard on public.reports;

-- The public site still reads and submits reports
create policy sk_read on public.reports for select to anon, authenticated using (true);
create policy sk_insert on public.reports for insert to anon, authenticated with check (status = 'new');
create policy sk_insert_guard on public.reports as restrictive for insert to anon, authenticated with check (status = 'new');

-- Only admins change or delete. "restrictive" also overrides any looser older rule
create policy sk_update on public.reports for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy sk_update_guard on public.reports as restrictive for update to anon, authenticated using (public.is_admin()) with check (public.is_admin());
create policy sk_delete on public.reports for delete to authenticated using (public.is_admin());
create policy sk_delete_guard on public.reports as restrictive for delete to anon, authenticated using (public.is_admin());

insert into public.admins (user_id)
select id from auth.users where lower(email) = lower('Houssembousseliou5@gmail.com')
on conflict do nothing;

-- Check: this must show one row with the admin's email
select u.email from public.admins a join auth.users u on u.id = a.user_id;
