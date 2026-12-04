-- =====================================================================
--  NEXORA 360 – قاعدة البيانات (Supabase)
--  شغّل الملف ده مرة واحدة: Supabase ← SQL Editor ← New query ← الصق ← Run
-- =====================================================================

-- 1) محتوى الموقع كله (صف واحد JSON) – بيتعدل من لوحة الإدارة
create table if not exists public.site_data (
  id         int primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.site_data (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

-- 2) المديرين (أي حساب هنا يقدر يدخل لوحة الإدارة)
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- 3) طلبات التواصل من نموذج الموقع
create table if not exists public.leads (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 2 and 160),
  company    text check (char_length(company) <= 160),
  email      text not null check (char_length(email) between 5 and 160 and email like '%@%'),
  phone      text check (char_length(phone) <= 40),
  service    text check (char_length(service) <= 40),
  budget     text check (char_length(budget) <= 20),
  msg        text not null check (char_length(msg) between 5 and 2000),
  lang       text check (lang in ('ar', 'en')),
  status     text not null default 'new' check (status in ('new', 'contacted', 'won', 'lost')),
  note       text check (char_length(note) <= 4000)
);
create index if not exists leads_created_idx on public.leads (created_at desc);

-- 4) عدّاد الزيارات اليومي (رقم بس – من غير أي بيانات شخصية)
create table if not exists public.visits (
  day date primary key,
  n   int not null default 0
);
create or replace function public.track_visit()
returns void language sql security definer set search_path = public as $$
  insert into public.visits (day, n) values ((now() at time zone 'Asia/Riyadh')::date, 1)
  on conflict (day) do update set n = public.visits.n + 1;
$$;
grant execute on function public.track_visit() to anon, authenticated;

-- ===================== قواعد الأمان (RLS) =====================
alter table public.site_data enable row level security;
alter table public.admins    enable row level security;
alter table public.leads     enable row level security;
alter table public.visits    enable row level security;

-- المحتوى: الكل يقرأ – المدير بس يعدّل
drop policy if exists site_read   on public.site_data;
drop policy if exists site_insert on public.site_data;
drop policy if exists site_update on public.site_data;
create policy site_read   on public.site_data for select to anon, authenticated using (true);
create policy site_insert on public.site_data for insert to authenticated with check (public.is_admin());
create policy site_update on public.site_data for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- المديرين: المدير يشوف القائمة بس (الإضافة من SQL Editor)
drop policy if exists admins_read on public.admins;
create policy admins_read on public.admins for select to authenticated using (public.is_admin());

-- الطلبات: أي زائر يبعت طلب جديد بحالة "جديد" – المدير بس يشوف ويعدّل ويحذف
drop policy if exists leads_insert on public.leads;
drop policy if exists leads_read   on public.leads;
drop policy if exists leads_update on public.leads;
drop policy if exists leads_delete on public.leads;
create policy leads_insert on public.leads for insert to anon, authenticated with check (status = 'new' and note is null);
create policy leads_read   on public.leads for select to authenticated using (public.is_admin());
create policy leads_update on public.leads for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy leads_delete on public.leads for delete to authenticated using (public.is_admin());

-- الزيارات: المدير بس يقرأ (الزيادة من track_visit)
drop policy if exists visits_read on public.visits;
create policy visits_read on public.visits for select to authenticated using (public.is_admin());

-- ===================== أول مدير =====================
-- 1) Supabase ← Authentication ← Users ← Add user (بريدك + كلمة مرور، وعلّم Auto Confirm)
-- 2) غيّر البريد في السطر اللي تحت وشغّله:
-- insert into public.admins (user_id, email) select id, email from auth.users where email = 'eng.a.asal@gmail.com';
