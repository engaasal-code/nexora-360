-- =====================================================================
--  NEXORA 360 – قاعدة البيانات وقواعد الأمان (Supabase)
--  شغّل الملف ده مرة واحدة: Supabase ← SQL Editor ← New query ← الصق ← Run
--  (آمن تشغّله تاني لو عدّلت حاجة – كل الأوامر بتتأكد قبل ما تعمل)
--
--  طبقات الحماية هنا:
--   1) مفيش أي حد يقدر يعمل حساب غير لو إيميله مضاف في admin_emails (المالك بس يضيف).
--   2) كل جدول عليه RLS: الزائر يقدر يضيف طلب بس، ومايقدرش يقرأ أو يعدّل أي حاجة.
--   3) كل دور ليه صلاحيات محددة (مالك / مدير / مبيعات / محرر) متطبقة هنا مش في الشاشة بس.
--   4) لو المدير فعّل التحقق بخطوتين، قاعدة البيانات بترفض أي طلب منه من غير الكود.
--   5) حد أقصى للطلبات (منع السبام والإغراق)، وسعر الدورة بيتاخد من السيرفر مش من المتصفح.
--   6) سجل نشاط مايتعدلش ولا يتمسح.
-- =====================================================================

-- ===================== 1) حسابات الإدارة =====================
create table if not exists public.admin_emails (
  email      text primary key check (email = lower(email) and email like '%_@_%._%'),
  role       text not null check (role in ('owner', 'manager', 'sales', 'editor')),
  created_at timestamptz not null default now()
);
-- المالك (غيّر الإيميل هنا لو اتغيّر – لازم يطابق OWNER_EMAIL في js/config.js)
insert into public.admin_emails (email, role) values ('eng.a.asal@gmail.com', 'owner')
on conflict (email) do update set role = 'owner';

-- دور المستخدم الحالي (أو null لو مش مدير). بيشترط:
--  - البريد متأكد  - الإيميل في القائمة  - لو عنده تحقق بخطوتين: الجلسة لازم تكون aal2
create or replace function public.admin_role()
returns text language sql stable security definer set search_path = public, auth as $$
  select a.role
  from auth.users u
  join public.admin_emails a on a.email = lower(u.email)
  where u.id = auth.uid()
    and u.email_confirmed_at is not null
    and (
      not exists (select 1 from auth.mfa_factors f where f.user_id = u.id and f.status = 'verified')
      or coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2'
    )
$$;
create or replace function public.my_admin()
returns table (role text) language sql stable security definer set search_path = public as $$
  select public.admin_role() where public.admin_role() is not null
$$;
create or replace function public.has_role(variadic roles text[])
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.admin_role() = any(roles), false)
$$;
grant execute on function public.admin_role(), public.my_admin(), public.has_role(text[]) to anon, authenticated;

-- منع التسجيل لأي إيميل مش مضاف كمدير (حتى لو حد حاول يعمل حساب من برّه الموقع)
create or replace function public.only_listed_admins()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.admin_emails where email = lower(new.email)) then
    raise exception 'Signup not allowed';
  end if;
  return new;
end $$;
drop trigger if exists only_listed_admins on auth.users;
create trigger only_listed_admins before insert on auth.users for each row execute function public.only_listed_admins();

-- ===================== 2) محتوى الموقع =====================
create table if not exists public.site_data (
  id         int primary key default 1 check (id = 1),
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.site_data (id, data) values (1, '{}'::jsonb) on conflict (id) do nothing;

-- ===================== 3) طلبات التواصل =====================
create table if not exists public.leads (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name       text not null check (char_length(name) between 2 and 160),
  company    text check (char_length(company) <= 160),
  email      text not null check (char_length(email) between 5 and 160 and email like '%_@_%._%'),
  phone      text not null check (phone ~ '^\+?[0-9 ()-]{8,20}$'),
  service    text check (char_length(service) <= 40),
  budget     text check (char_length(budget) <= 20),
  msg        text not null check (char_length(msg) between 5 and 2000),
  lang       text check (lang in ('ar', 'en')),
  status     text not null default 'new' check (status in ('new', 'contacted', 'proposal', 'won', 'lost')),
  value      numeric check (value is null or (value >= 0 and value < 100000000)),
  note       text check (char_length(note) <= 4000)
);
alter table public.leads add column if not exists value numeric;
create index if not exists leads_created_idx on public.leads (created_at desc);

-- أعمدة المساعد الذكي (طلبات جاية من المحادثة)
alter table public.leads alter column phone drop not null;
alter table public.leads alter column email drop not null;
alter table public.leads add column if not exists source text not null default 'form' check (source in ('form', 'chat'));
alter table public.leads add column if not exists lead_status text check (lead_status in ('hot', 'warm', 'cold'));
alter table public.leads add column if not exists chat_id text unique check (char_length(chat_id) <= 64);
alter table public.leads add column if not exists transcript jsonb;

-- ===================== 4) طلبات الدورات =====================
create table if not exists public.orders (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  course_id  text not null check (char_length(course_id) <= 60),
  course     text check (char_length(course) <= 200),
  amount     numeric not null default 0 check (amount >= 0 and amount < 10000000),
  name       text not null check (char_length(name) between 2 and 160),
  email      text not null check (char_length(email) between 5 and 160 and email like '%_@_%._%'),
  phone      text not null check (phone ~ '^\+?[0-9 ()-]{8,20}$'),
  method     text check (char_length(method) <= 40),
  status     text not null default 'pending' check (status in ('pending', 'paid', 'cancelled', 'refunded')),
  note       text check (char_length(note) <= 2000)
);
create index if not exists orders_created_idx on public.orders (created_at desc);

-- السعر واسم الدورة بيتاخدوا من المحتوى المحفوظ على السيرفر (مش من المتصفح) عشان محدش يغيّر السعر
create or replace function public.orders_server_price()
returns trigger language plpgsql security definer set search_path = public as $$
declare c jsonb;
begin
  select e.v into c from public.site_data s, jsonb_array_elements(s.data -> 'courses') as e(v) where s.id = 1 and e.v ->> 'id' = new.course_id limit 1;
  if c is null or coalesce(nullif(c ->> 'amount', '')::numeric, 0) <= 0 then raise exception 'Unknown course'; end if;
  new.amount := (c ->> 'amount')::numeric;
  new.course := coalesce(c -> 't' ->> 'ar', c -> 't' ->> 'en', new.course);
  new.status := 'pending'; new.note := null;
  return new;
end $$;
drop trigger if exists orders_server_price on public.orders;
create trigger orders_server_price before insert on public.orders for each row execute function public.orders_server_price();

-- حد أقصى للطلبات: 3 لكل إيميل في الساعة، و40 للموقع كله كل 10 دقايق
create or replace function public.rate_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare n_email int; n_all int;
begin
  if public.admin_role() is not null then return new; end if;
  execute format('select count(*) from public.%I where lower(email) = lower($1) and created_at > now() - interval ''1 hour''', tg_table_name) into n_email using new.email;
  execute format('select count(*) from public.%I where created_at > now() - interval ''10 minutes''', tg_table_name) into n_all;
  if n_email >= 3 or n_all >= 40 then raise exception 'Too many requests – try later'; end if;
  return new;
end $$;
drop trigger if exists leads_rate on public.leads;
create trigger leads_rate before insert on public.leads for each row execute function public.rate_limit();
drop trigger if exists orders_rate on public.orders;
create trigger orders_rate before insert on public.orders for each row execute function public.rate_limit();

-- ===================== 5) عدّاد الزيارات =====================
create table if not exists public.visits (day date primary key, n int not null default 0);
create or replace function public.track_visit()
returns void language sql security definer set search_path = public as $$
  insert into public.visits (day, n) values ((now() at time zone 'Asia/Riyadh')::date, 1)
  on conflict (day) do update set n = public.visits.n + 1;
$$;
grant execute on function public.track_visit() to anon, authenticated;

-- ===================== 6) سجل النشاط (مايتعدلش ولا يتمسح) =====================
create table if not exists public.admin_log (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email      text not null default lower(coalesce(auth.jwt() ->> 'email', '')),
  action     text not null check (char_length(action) <= 40),
  detail     text check (char_length(detail) <= 300)
);

-- ===================== 7) المساعد الذكي: حد أقصى للرسائل =====================
-- كل IP ليه حد يومي، وفيه حد يومي للموقع كله (حماية من تكلفة API عالية). الجدول ده محدش يوصله غير السيرفر.
create table if not exists public.chat_rate (ip text not null, day date not null, n int not null default 0, primary key (ip, day));
create or replace function public.chat_hit(p_ip text)
returns table (ip_count int, day_total int) language plpgsql security definer set search_path = public as $$
declare d date := (now() at time zone 'Asia/Riyadh')::date; c int; t int;
begin
  insert into public.chat_rate (ip, day, n) values (left(coalesce(p_ip, 'x'), 64), d, 1)
  on conflict (ip, day) do update set n = public.chat_rate.n + 1 returning n into c;
  select coalesce(sum(n), 0) into t from public.chat_rate where day = d;
  delete from public.chat_rate where day < d - 7;
  return query select c, t;
end $$;
revoke all on function public.chat_hit(text) from public, anon, authenticated;
grant execute on function public.chat_hit(text) to service_role;

-- ===================== قواعد الأمان (RLS) =====================
alter table public.admin_emails enable row level security;
alter table public.site_data    enable row level security;
alter table public.leads        enable row level security;
alter table public.orders       enable row level security;
alter table public.visits       enable row level security;
alter table public.admin_log    enable row level security;
alter table public.chat_rate    enable row level security;

do $$ declare r record; begin
  for r in select policyname, tablename from pg_policies where schemaname = 'public' and tablename in ('admin_emails','site_data','leads','orders','visits','admin_log') loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- حسابات الإدارة: المالك بس يشوف ويضيف ويعدّل ويشيل (ومينفعش حد يلمس صف المالك)
create policy ae_read   on public.admin_emails for select to authenticated using (public.has_role('owner'));
create policy ae_insert on public.admin_emails for insert to authenticated with check (public.has_role('owner') and role <> 'owner');
create policy ae_update on public.admin_emails for update to authenticated using (public.has_role('owner') and role <> 'owner') with check (role <> 'owner');
create policy ae_delete on public.admin_emails for delete to authenticated using (public.has_role('owner') and role <> 'owner');

-- المحتوى: الكل يقرأ – المالك/المدير/المحرر بس يعدّل
create policy site_read   on public.site_data for select to anon, authenticated using (true);
create policy site_insert on public.site_data for insert to authenticated with check (public.has_role('owner', 'manager', 'editor'));
create policy site_update on public.site_data for update to authenticated using (public.has_role('owner', 'manager', 'editor')) with check (public.has_role('owner', 'manager', 'editor'));

-- الطلبات: الزائر يضيف بس (بحالة جديد ومن غير ملاحظات) – المالك/المدير/المبيعات يشوفوا ويعدّلوا
-- نموذج الموقع: البريد والجوال إجباريين، ومينفعش الزائر يكتب في أعمدة المحادثة (دي للسيرفر بس)
create policy leads_insert on public.leads for insert to anon, authenticated with check (status = 'new' and note is null and value is null and source = 'form' and email is not null and phone is not null and chat_id is null and transcript is null and lead_status is null);
create policy leads_read   on public.leads for select to authenticated using (public.has_role('owner', 'manager', 'sales'));
create policy leads_update on public.leads for update to authenticated using (public.has_role('owner', 'manager', 'sales')) with check (public.has_role('owner', 'manager', 'sales'));
create policy leads_delete on public.leads for delete to authenticated using (public.has_role('owner', 'manager'));

create policy orders_insert on public.orders for insert to anon, authenticated with check (status = 'pending' and note is null);
create policy orders_read   on public.orders for select to authenticated using (public.has_role('owner', 'manager', 'sales'));
create policy orders_update on public.orders for update to authenticated using (public.has_role('owner', 'manager', 'sales')) with check (public.has_role('owner', 'manager', 'sales'));
create policy orders_delete on public.orders for delete to authenticated using (public.has_role('owner', 'manager'));

create policy visits_read on public.visits for select to authenticated using (public.admin_role() is not null);

create policy log_insert on public.admin_log for insert to authenticated with check (public.admin_role() is not null and email = lower(coalesce(auth.jwt() ->> 'email', '')));
create policy log_read   on public.admin_log for select to authenticated using (public.has_role('owner', 'manager'));

-- ===================== صلاحيات الوصول (يدوي – بدون أي صلاحية تلقائية) =====================
-- الزائر (anon): يقرأ المحتوى، ويضيف طلب تواصل أو طلب دورة بس.
-- المدير (authenticated): الباقي، وقواعد RLS فوق بتحدد مين يعمل إيه.
revoke all on public.admin_emails, public.site_data, public.leads, public.orders, public.visits, public.admin_log, public.chat_rate from anon, authenticated;
grant select on public.site_data to anon, authenticated;
grant insert, update on public.site_data to authenticated;
grant insert on public.leads, public.orders to anon, authenticated;
grant select, update, delete on public.leads, public.orders to authenticated;
grant select on public.visits to authenticated;
grant select, insert, update, delete on public.admin_emails to authenticated;
grant select, insert on public.admin_log to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ===================== الصور (Storage) =====================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png'];

drop policy if exists media_insert on storage.objects;
drop policy if exists media_update on storage.objects;
drop policy if exists media_delete on storage.objects;
create policy media_insert on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.admin_role() is not null);
create policy media_update on storage.objects for update to authenticated using (bucket_id = 'media' and public.admin_role() is not null);
create policy media_delete on storage.objects for delete to authenticated using (bucket_id = 'media' and public.has_role('owner', 'manager'));
