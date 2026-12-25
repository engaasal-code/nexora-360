-- =====================================================================
--  NEXORA 360 – خدمة فحص المواقع + حسابات العملاء + المحفظة + الفواتير
--  شغّل الملف ده مرة واحدة بعد schema.sql:
--    Supabase ← SQL Editor ← New query ← الصق ← Run
--  (آمن تشغّله تاني – كل الأوامر بتتأكد قبل ما تعمل، ومش بيمسح بيانات)
--
--  القواعد المهمة:
--   1) كل المبالغ محفوظة بالهللة (رقم صحيح) عشان مفيش كسور تضيع.
--   2) العميل يقدر يقرأ بياناته هو بس، ومايقدرش يكتب في أي جدول مباشرة.
--      كل عملية (طلب، إلغاء، رصيد) بتتم من دالة على السيرفر بتتأكد من كل حاجة.
--   3) السعر بيتقري من السيرفر، وأي سعر جاي من المتصفح بيتقارن بس.
--   4) حركات المحفظة بتتضاف ومابتتعدلش ولا تتمسح. الرصيد = مجموع الحركات.
--   5) الرصيد ترويجي (هدية / ولاء) – مش فلوس مودعة ومابيتسحبش كاش.
-- =====================================================================

-- ===================== 1) السماح للعملاء بعمل حساب =====================
-- قبل كده التسجيل كان للمديرين بس. دلوقتي أي حد يقدر يعمل حساب عميل.
-- صلاحيات الإدارة ماتغيّرتش: لسه مربوطة بجدول admin_emails + تأكيد الإيميل + التحقق بخطوتين.
drop trigger if exists only_listed_admins on auth.users;

-- ===================== 2) الجداول =====================
create table if not exists public.customers (
  id         uuid primary key references auth.users (id) on delete restrict,
  created_at timestamptz not null default now(),
  email      text not null,
  name       text not null default '' check (char_length(name) <= 160),
  phone      text not null default '' check (char_length(phone) <= 20)
);

create table if not exists public.service_orders (
  id          uuid primary key default gen_random_uuid(),
  no          bigint generated always as identity unique,
  created_at  timestamptz not null default now(),
  customer_id uuid not null references public.customers (id) on delete restrict,
  plan_id     text not null,
  plan        jsonb not null,                       -- نسخة من الخدمة وقت الطلب
  amount_h    int not null check (amount_h > 0),    -- السعر
  credit_h    int not null default 0 check (credit_h >= 0 and credit_h <= amount_h),  -- من المحفظة
  due_h       int generated always as (amount_h - credit_h) stored,                   -- المطلوب دفعه
  site_url    text not null check (char_length(site_url) <= 300 and site_url ~* '^https?://[^\s]+\.[^\s]+$'),
  country     text not null default '' check (char_length(country) <= 60),
  challenge   text not null default '' check (char_length(challenge) <= 200),
  details     text not null default '' check (char_length(details) <= 2000),
  name        text not null,
  email       text not null,
  phone       text not null,
  method      text not null default '' check (char_length(method) <= 40),
  status      text not null default 'pending' check (status in ('pending', 'paid', 'in_progress', 'delivered', 'completed', 'cancelled', 'refunded')),
  paid_at     timestamptz,
  report_url  text not null default '' check (report_url = '' or report_url ~* '^https://[^\s]+$'),
  report_file text not null default '' check (char_length(report_file) <= 200),
  report_text text not null default '' check (char_length(report_text) <= 8000),
  req_key     uuid not null,
  unique (customer_id, req_key)                     -- نفس الضغطة مرتين = طلب واحد
);
create index if not exists so_customer_idx on public.service_orders (customer_id, created_at desc);

-- ملاحظات داخلية: في جدول لوحدها عشان العميل مايشوفهاش أبداً
create table if not exists public.service_order_notes (
  order_id uuid primary key references public.service_orders (id) on delete restrict,
  note     text not null default '' check (char_length(note) <= 4000)
);
create table if not exists public.service_order_events (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  order_id   uuid not null references public.service_orders (id) on delete restrict,
  status     text not null,
  actor      text not null check (actor in ('customer', 'team'))
);
create index if not exists soe_order_idx on public.service_order_events (order_id);

-- كل مرة بيتضاف فيها رصيد = "منحة" ليها متبقي وتاريخ انتهاء
create table if not exists public.wallet_grants (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  customer_id uuid not null references public.customers (id) on delete restrict,
  source      text not null default 'gift' check (source in ('gift', 'loyalty')),
  amount_h    int not null check (amount_h > 0),
  left_h      int not null check (left_h >= 0),
  reason      text not null default '' check (char_length(reason) <= 200),
  expires_at  timestamptz,
  order_id    uuid references public.service_orders (id) on delete restrict,
  req_key     uuid,
  unique (customer_id, req_key),
  check (left_h <= amount_h)
);
create unique index if not exists wg_loyalty_once on public.wallet_grants (order_id) where source = 'loyalty';

create table if not exists public.wallet_uses (      -- كل طلب خد كام من أنهي منحة
  order_id uuid not null references public.service_orders (id) on delete restrict,
  grant_id uuid not null references public.wallet_grants (id) on delete restrict,
  amount_h int not null check (amount_h > 0),
  returned boolean not null default false,
  primary key (order_id, grant_id)
);
create table if not exists public.wallet_entries (   -- سجل الحركات (إضافة بس)
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  customer_id uuid not null references public.customers (id) on delete restrict,
  kind        text not null check (kind in ('gift', 'loyalty', 'use', 'return', 'expire', 'remove')),
  amount_h    int not null check (amount_h <> 0),
  order_id    uuid references public.service_orders (id) on delete restrict,
  reason      text not null default ''
);
create index if not exists we_customer_idx on public.wallet_entries (customer_id, id desc);

create table if not exists public.invoices (
  id          uuid primary key default gen_random_uuid(),
  no          text not null unique,
  kind        text not null check (kind in ('invoice', 'credit_note')),
  created_at  timestamptz not null default now(),
  customer_id uuid not null references public.customers (id) on delete restrict,
  order_id    uuid not null references public.service_orders (id) on delete restrict,
  data        jsonb not null,
  unique (order_id, kind)
);
-- الفاتورة ممكن تبقى لطلب فحص، أو تصدرها الإدارة لأي خدمة (لعميل ليه حساب أو من غير حساب)
alter table public.invoices alter column customer_id drop not null;
alter table public.invoices alter column order_id drop not null;
alter table public.invoices add column if not exists ref_id uuid unique references public.invoices (id) on delete restrict;  -- الإشعار الدائن بيلغي أنهي فاتورة
alter table public.invoices add column if not exists req_key uuid unique;
create table if not exists public.invoice_payments (  -- حركات الدفع على الفاتورة (إضافة بس)
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  invoice_id uuid not null references public.invoices (id) on delete restrict,
  method     text not null default '' check (char_length(method) <= 40),
  amount_h   int not null check (amount_h > 0),
  paid_on    date not null,
  req_key    uuid unique
);
create index if not exists ip_invoice_idx on public.invoice_payments (invoice_id);
create table if not exists public.wallet_invoice_uses (
  id         bigint generated always as identity primary key,
  invoice_id uuid not null references public.invoices (id) on delete restrict,
  grant_id   uuid not null references public.wallet_grants (id) on delete restrict,
  amount_h   int not null check (amount_h > 0)
);
alter table public.wallet_entries add column if not exists invoice_id uuid references public.invoices (id) on delete restrict;
create table if not exists public.doc_counters (kind text primary key, n int not null default 0);

-- منع تعديل أو مسح السجلات المالية (حتى من لوحة Supabase بالغلط)
create or replace function public.no_change() returns trigger language plpgsql as $$
begin raise exception 'This record is append-only'; end $$;
drop trigger if exists we_locked on public.wallet_entries;
create trigger we_locked before update or delete on public.wallet_entries for each row execute function public.no_change();
drop trigger if exists inv_locked on public.invoices;
create trigger inv_locked before update or delete on public.invoices for each row execute function public.no_change();
drop trigger if exists ip_locked on public.invoice_payments;
create trigger ip_locked before update or delete on public.invoice_payments for each row execute function public.no_change();
drop trigger if exists soe_locked on public.service_order_events;
create trigger soe_locked before update or delete on public.service_order_events for each row execute function public.no_change();

-- ===================== 3) الخدمة الافتراضية (السعر بيتغيّر من لوحة الإدارة) =====================
update public.site_data
set data = jsonb_set(data, '{plans}', '[{"id":"full","on":true,"amount":59,"t":{"ar":"الفحص الشامل للموقع أو المتجر","en":"Full website or store check"}}]'::jsonb)
where id = 1 and not (data ? 'plans');

-- محرر المحتوى مايقدرش يغيّر الأسعار ولا إعدادات الخدمة (المالك والمدير بس)
create or replace function public.keep_prices()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.admin_role() = 'editor' then
    new.data := (new.data - 'plans' - 'check')
      || case when old.data ? 'plans' then jsonb_build_object('plans', old.data -> 'plans') else '{}'::jsonb end
      || case when old.data ? 'check' then jsonb_build_object('check', old.data -> 'check') else '{}'::jsonb end;
  end if;
  new.data := new.data || '{"dbv":2}'::jsonb;   -- علامة إن قاعدة البيانات جاهزة، والموقع بيظهر الخدمة لما يلاقيها
  return new;
end $$;
drop trigger if exists keep_prices on public.site_data;
create trigger keep_prices before update on public.site_data for each row execute function public.keep_prices();

update public.site_data set updated_at = now() where id = 1;   -- بتشغّل العلامة

-- ===================== 4) دوال داخلية (محدش يناديها من برّه) =====================
create or replace function public.ck_setting(k text)
returns numeric language sql stable security definer set search_path = public as $$
  select case when v ~ '^\d{1,6}(\.\d{1,2})?$' then v::numeric else 0 end
  from (select data -> 'check' ->> k as v from public.site_data where id = 1) s
$$;

-- قفل حساب العميل: أي عمليتين على نفس المحفظة بيتنفذوا ورا بعض، مش مع بعض
create or replace function public.ck_lock(p_customer uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform 1 from public.customers where id = p_customer for update;
  if not found then raise exception 'no_customer'; end if;
end $$;

-- إنهاء الرصيد اللي مدته خلصت
create or replace function public.ck_expire(p_customer uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g record;
begin
  for g in select * from public.wallet_grants where customer_id = p_customer and left_h > 0 and expires_at < now() for update loop
    insert into public.wallet_entries (customer_id, kind, amount_h, reason) values (p_customer, 'expire', -g.left_h, g.reason);
    update public.wallet_grants set left_h = 0 where id = g.id;
  end loop;
end $$;

create or replace function public.ck_balance(p_customer uuid)
returns int language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount_h), 0)::int from public.wallet_entries where customer_id = p_customer
$$;

-- رجوع الرصيد المستخدم في طلب (إلغاء أو استرداد). لو مدته قربت تخلص بياخد 7 أيام على الأقل
create or replace function public.ck_return(o public.service_orders)
returns void language plpgsql security definer set search_path = public as $$
declare u record; total int := 0;
begin
  for u in select * from public.wallet_uses where order_id = o.id and not returned for update loop
    update public.wallet_grants set left_h = left_h + u.amount_h,
      expires_at = case when expires_at is null then null else greatest(expires_at, now() + interval '7 days') end
    where id = u.grant_id;
    update public.wallet_uses set returned = true where order_id = o.id and grant_id = u.grant_id;
    total := total + u.amount_h;
  end loop;
  if total > 0 then insert into public.wallet_entries (customer_id, kind, amount_h, order_id) values (o.customer_id, 'return', total, o.id); end if;
end $$;

create or replace function public.ck_event(p_order uuid, p_status text, p_actor text)
returns void language sql security definer set search_path = public as $$
  insert into public.service_order_events (order_id, status, actor) values (p_order, p_status, p_actor)
$$;

-- رقم متسلسل لكل سنة: INV-2026-00001 للفواتير و CN-2026-00001 للإشعارات الدائنة
create or replace function public.ck_no(p_kind text)
returns text language plpgsql security definer set search_path = public as $$
declare k int; y text := to_char(now() at time zone 'Asia/Riyadh', 'YYYY'); pre text := case p_kind when 'invoice' then 'INV-' else 'CN-' end;
begin
  insert into public.doc_counters (kind, n) values (p_kind || '-' || y, 1)
    on conflict (kind) do update set n = public.doc_counters.n + 1 returning n into k;
  return pre || y || '-' || lpad(k::text, 5, '0');
end $$;
create or replace function public.ck_seller()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((select data -> 'check' -> 'seller' from public.site_data where id = 1), '{}'::jsonb)
$$;

-- فاتورة طلب الفحص (بتطلع لوحدها لما الطلب يتدفع) أو الإشعار الدائن بتاعها عند الاسترداد
create or replace function public.ck_invoice(o public.service_orders, p_kind text)
returns void language plpgsql security definer set search_path = public as $$
declare v uuid; r uuid; d date := (now() at time zone 'Asia/Riyadh')::date;
begin
  if exists (select 1 from public.invoices where order_id = o.id and kind = p_kind) then return; end if;
  if p_kind = 'credit_note' then select id into r from public.invoices where order_id = o.id and kind = 'invoice'; end if;
  insert into public.invoices (no, kind, customer_id, order_id, ref_id, data) values (public.ck_no(p_kind), p_kind, o.customer_id, o.id, r,
    jsonb_build_object('seller', public.ck_seller(), 'name', o.name, 'email', o.email, 'phone', o.phone, 'order_no', o.no, 'note', '',
      'items', jsonb_build_array(jsonb_build_object('t', o.plan -> 't', 'sub', o.site_url, 'qty', 1, 'price_h', o.amount_h)),
      'total_h', o.amount_h, 'wallet_h', o.credit_h, 'cash_h', o.due_h))
  returning id into v;
  if p_kind = 'invoice' then
    if o.credit_h > 0 then insert into public.invoice_payments (invoice_id, method, amount_h, paid_on) values (v, 'wallet', o.credit_h, d); end if;
    if o.due_h > 0 then insert into public.invoice_payments (invoice_id, method, amount_h, paid_on) values (v, o.method, o.due_h, d); end if;
  end if;
end $$;

-- ===================== 5) دوال العميل =====================
create or replace function public.ensure_customer(p_name text default '', p_phone text default '')
returns public.customers language plpgsql security definer set search_path = public, auth as $$
declare u record; c public.customers;
begin
  select id, email, email_confirmed_at into u from auth.users where id = auth.uid();
  if u.id is null or u.email_confirmed_at is null then raise exception 'not_signed_in'; end if;
  if p_phone <> '' and p_phone !~ '^\+?[0-9 ()-]{8,20}$' then raise exception 'bad_phone'; end if;
  insert into public.customers (id, email, name, phone) values (u.id, lower(u.email), left(trim(p_name), 160), trim(p_phone))
  on conflict (id) do update set email = excluded.email,
    name = case when excluded.name <> '' then excluded.name else public.customers.name end,
    phone = case when excluded.phone <> '' then excluded.phone else public.customers.phone end
  returning * into c;
  return c;
end $$;

create or replace function public.my_wallet()
returns table (balance_h int, soon_h int, soon_at timestamptz) language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  perform public.ck_lock(me); perform public.ck_expire(me);
  return query
    select public.ck_balance(me), g.left_h, g.expires_at
    from (select 1) x left join lateral (select w.left_h, w.expires_at from public.wallet_grants w
      where w.customer_id = me and w.left_h > 0 and w.expires_at is not null order by w.expires_at limit 1) g on true;
end $$;

create or replace function public.place_service_order(p_plan text, p_price_h int, p_url text, p_country text, p_challenge text, p_details text,
  p_name text, p_phone text, p_method text, p_use_wallet boolean, p_key uuid)
returns public.service_orders language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); c public.customers; o public.service_orders; pl jsonb; price int; need int; take int; used int := 0; g record; uses jsonb := '[]'::jsonb; u jsonb;
begin
  if char_length(trim(coalesce(p_name, ''))) < 2 then raise exception 'bad_name'; end if;
  if coalesce(p_phone, '') = '' then raise exception 'bad_phone'; end if;
  if p_key is null then raise exception 'bad_key'; end if;
  c := public.ensure_customer(p_name, p_phone);
  perform public.ck_lock(me);
  select * into o from public.service_orders where customer_id = me and req_key = p_key;
  if found then return o; end if;                                   -- تكرار نفس الطلب: رجّع الأصلي
  if (select count(*) from public.service_orders where customer_id = me and status = 'pending') >= 3 then raise exception 'too_many'; end if;
  if (select count(*) from public.service_orders where customer_id = me and created_at > now() - interval '1 hour') >= 10 then raise exception 'too_many'; end if;

  select e.v into pl from public.site_data s, jsonb_array_elements(s.data -> 'plans') as e(v) where s.id = 1 and e.v ->> 'id' = p_plan limit 1;
  if pl is null or pl ->> 'on' is distinct from 'true' or coalesce(pl ->> 'amount', '') !~ '^\d{1,7}(\.\d{1,2})?$' then raise exception 'unknown_plan'; end if;
  price := round((pl ->> 'amount')::numeric * 100);
  if price <= 0 then raise exception 'unknown_plan'; end if;
  if price is distinct from p_price_h then raise exception 'price_changed'; end if;

  if p_use_wallet then
    perform public.ck_expire(me);
    need := price;
    for g in select * from public.wallet_grants where customer_id = me and left_h > 0 order by expires_at nulls last, created_at for update loop
      exit when need = 0;
      take := least(need, g.left_h); need := need - take; used := used + take;
      update public.wallet_grants set left_h = left_h - take where id = g.id;
      uses := uses || jsonb_build_object('g', g.id, 'a', take);
    end loop;
  end if;

  insert into public.service_orders (customer_id, plan_id, plan, amount_h, credit_h, site_url, country, challenge, details, name, email, phone, method, status, paid_at, req_key)
  values (me, p_plan, jsonb_build_object('id', p_plan, 't', pl -> 't', 'inc', pl -> 'inc', 'amount', pl -> 'amount'), price, used, trim(p_url), coalesce(p_country, ''), coalesce(p_challenge, ''), coalesce(p_details, ''),
    trim(p_name), c.email, trim(p_phone), case when used = price then 'wallet' else coalesce(p_method, '') end,
    case when used = price then 'paid' else 'pending' end, case when used = price then now() end, p_key)
  returning * into o;
  for u in select * from jsonb_array_elements(uses) loop
    insert into public.wallet_uses (order_id, grant_id, amount_h) values (o.id, (u ->> 'g')::uuid, (u ->> 'a')::int);
  end loop;
  if used > 0 then insert into public.wallet_entries (customer_id, kind, amount_h, order_id) values (me, 'use', -used, o.id); end if;
  perform public.ck_event(o.id, 'pending', 'customer');
  if o.status = 'paid' then perform public.ck_event(o.id, 'paid', 'customer'); perform public.ck_invoice(o, 'invoice'); end if;
  return o;
end $$;

create or replace function public.cancel_service_order(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare o public.service_orders;
begin
  perform public.ck_lock(auth.uid());
  select * into o from public.service_orders where id = p_id and customer_id = auth.uid() for update;
  if not found then raise exception 'not_found'; end if;
  if o.status <> 'pending' then raise exception 'bad_status'; end if;
  update public.service_orders set status = 'cancelled' where id = o.id;
  perform public.ck_return(o); perform public.ck_event(o.id, 'cancelled', 'customer');
end $$;

-- ===================== 6) دوال الإدارة =====================
create or replace function public.admin_service_order(p_id uuid, p_status text, p_url text, p_file text, p_text text, p_note text)
returns void language plpgsql security definer set search_path = public as $$
declare o public.service_orders; cust uuid; pct numeric; days numeric; back int; g public.wallet_grants;
begin
  if not public.has_role('owner', 'manager', 'sales') then raise exception 'not_allowed'; end if;
  select customer_id into cust from public.service_orders where id = p_id;
  if cust is null then raise exception 'not_found'; end if;
  perform public.ck_lock(cust);
  select * into o from public.service_orders where id = p_id for update;
  update public.service_orders set report_url = coalesce(trim(p_url), ''), report_file = coalesce(p_file, ''), report_text = coalesce(p_text, '') where id = p_id;
  insert into public.service_order_notes (order_id, note) values (p_id, coalesce(p_note, '')) on conflict (order_id) do update set note = excluded.note;
  if p_status is null or p_status = o.status then return; end if;

  if not (case o.status
    when 'pending'     then p_status in ('paid', 'cancelled')
    when 'paid'        then p_status in ('in_progress', 'delivered', 'refunded')
    when 'in_progress' then p_status in ('delivered', 'refunded')
    when 'delivered'   then p_status in ('in_progress', 'completed', 'refunded')
    when 'completed'   then p_status = 'refunded'
    else false end) then raise exception 'bad_status'; end if;
  if p_status = 'refunded' and not public.has_role('owner', 'manager') then raise exception 'not_allowed'; end if;
  if p_status = 'delivered' and coalesce(trim(p_url), '') = '' and coalesce(p_file, '') = '' and coalesce(trim(p_text), '') = '' then raise exception 'no_report'; end if;

  update public.service_orders set status = p_status, paid_at = case when p_status = 'paid' then now() else paid_at end where id = p_id returning * into o;
  perform public.ck_event(p_id, p_status, 'team');
  if p_status = 'paid' then perform public.ck_invoice(o, 'invoice'); end if;
  if p_status in ('cancelled', 'refunded') then perform public.ck_return(o); end if;
  if p_status = 'refunded' then
    perform public.ck_invoice(o, 'credit_note');
    -- لو الطلب كان اتكافئ برصيد ولاء، اللي لسه ماتصرفش منه بيرجع
    select * into g from public.wallet_grants where order_id = p_id and source = 'loyalty' for update;
    if g.left_h > 0 then
      insert into public.wallet_entries (customer_id, kind, amount_h, order_id) values (cust, 'remove', -g.left_h, p_id);
      update public.wallet_grants set left_h = 0 where id = g.id;
    end if;
  end if;
  -- مكافأة الولاء: نسبة من المبلغ المدفوع فعلياً (مش من الرصيد) لما الطلب يكتمل
  if p_status = 'completed' then
    pct := least(coalesce(public.ck_setting('loyaltyPct'), 0), 100); days := coalesce(public.ck_setting('loyaltyDays'), 0);
    back := floor(o.due_h * pct / 100);
    if back > 0 and not exists (select 1 from public.wallet_grants where order_id = p_id and source = 'loyalty') then
      insert into public.wallet_grants (customer_id, source, amount_h, left_h, order_id, expires_at)
        values (cust, 'loyalty', back, back, p_id, case when days > 0 then now() + make_interval(days => days::int) end);
      insert into public.wallet_entries (customer_id, kind, amount_h, order_id) values (cust, 'loyalty', back, p_id);
    end if;
  end if;
  insert into public.admin_log (action, detail) values ('service', '#' || o.no || ' · ' || left(o.name, 80) || ' → ' || p_status);
end $$;

create or replace function public.admin_wallet_gift(p_customers uuid[], p_amount_h int, p_reason text, p_expires date, p_key uuid)
returns int language plpgsql security definer set search_path = public as $$
declare c uuid; n int := 0;
begin
  if not public.has_role('owner', 'manager') then raise exception 'not_allowed'; end if;
  if p_amount_h is null or p_amount_h < 100 or p_amount_h > 1000000 then raise exception 'bad_amount'; end if;   -- من 1 إلى 10,000 ريال
  if p_key is null then raise exception 'bad_key'; end if;
  if p_expires is not null and p_expires < (now() at time zone 'Asia/Riyadh')::date then raise exception 'bad_date'; end if;
  for c in select distinct x from unnest(p_customers) x order by x loop
    perform public.ck_lock(c);
    continue when exists (select 1 from public.wallet_grants where customer_id = c and req_key = p_key);
    insert into public.wallet_grants (customer_id, amount_h, left_h, reason, expires_at, req_key)
      values (c, p_amount_h, p_amount_h, coalesce(trim(p_reason), ''), ((p_expires + 1)::timestamp at time zone 'Asia/Riyadh'), p_key);
    insert into public.wallet_entries (customer_id, kind, amount_h, reason) values (c, 'gift', p_amount_h, coalesce(trim(p_reason), ''));
    n := n + 1;
  end loop;
  if n > 0 then insert into public.admin_log (action, detail) values ('wallet', '+' || (p_amount_h / 100.0)::numeric(10,2) || ' × ' || n || ' · ' || left(coalesce(p_reason, ''), 150)); end if;
  return n;
end $$;

create or replace function public.admin_wallet_remove(p_customer uuid, p_amount_h int, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare g record; need int := p_amount_h; take int;
begin
  if not public.has_role('owner', 'manager') then raise exception 'not_allowed'; end if;
  if p_amount_h is null or p_amount_h <= 0 then raise exception 'bad_amount'; end if;
  perform public.ck_lock(p_customer); perform public.ck_expire(p_customer);
  if public.ck_balance(p_customer) < p_amount_h then raise exception 'low_balance'; end if;
  for g in select * from public.wallet_grants where customer_id = p_customer and left_h > 0 order by expires_at nulls last, created_at for update loop
    exit when need = 0;
    take := least(need, g.left_h); need := need - take;
    update public.wallet_grants set left_h = left_h - take where id = g.id;
  end loop;
  insert into public.wallet_entries (customer_id, kind, amount_h, reason) values (p_customer, 'remove', -p_amount_h, coalesce(trim(p_reason), ''));
  insert into public.admin_log (action, detail) values ('wallet', '-' || (p_amount_h / 100.0)::numeric(10,2) || ' · ' || (select email from public.customers where id = p_customer));
end $$;

create or replace function public.admin_customers()
returns table (id uuid, created_at timestamptz, email text, name text, phone text, balance_h int, orders int, paid_h bigint)
language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  if not public.has_role('owner', 'manager') then raise exception 'not_allowed'; end if;
  for c in select distinct w.customer_id from public.wallet_grants w where w.left_h > 0 and w.expires_at < now() order by 1 loop
    perform public.ck_lock(c); perform public.ck_expire(c);
  end loop;
  return query select k.id, k.created_at, k.email, k.name, k.phone, public.ck_balance(k.id),
    (select count(*)::int from public.service_orders o where o.customer_id = k.id),
    (select coalesce(sum(o.due_h), 0) from public.service_orders o where o.customer_id = k.id and o.status in ('paid', 'in_progress', 'delivered', 'completed'))
  from public.customers k order by k.created_at desc limit 3000;
end $$;

-- ===================== 6ب) إصدار الفواتير =====================
-- تسجيل دفعة على فاتورة. method = 'wallet' بيخصم من رصيد العميل
create or replace function public.ck_pay(v public.invoices, p_amount_h int, p_method text, p_paid_on date, p_key uuid)
returns void language plpgsql security definer set search_path = public as $$
declare g record; need int := p_amount_h; take int; paid int;
begin
  if p_amount_h is null or p_amount_h <= 0 then raise exception 'bad_amount'; end if;
  if p_paid_on is null or p_paid_on > (now() at time zone 'Asia/Riyadh')::date then raise exception 'bad_paid_date'; end if;
  if v.kind <> 'invoice' or exists (select 1 from public.invoices where ref_id = v.id) then raise exception 'bad_status'; end if;
  select coalesce(sum(amount_h), 0) into paid from public.invoice_payments where invoice_id = v.id;
  if paid + p_amount_h > (v.data ->> 'total_h')::int then raise exception 'over_paid'; end if;
  if p_method = 'wallet' then
    if v.customer_id is null then raise exception 'low_balance'; end if;
    perform public.ck_expire(v.customer_id);
    if public.ck_balance(v.customer_id) < p_amount_h then raise exception 'low_balance'; end if;
    for g in select * from public.wallet_grants where customer_id = v.customer_id and left_h > 0 order by expires_at nulls last, created_at for update loop
      exit when need = 0;
      take := least(need, g.left_h); need := need - take;
      update public.wallet_grants set left_h = left_h - take where id = g.id;
      insert into public.wallet_invoice_uses (invoice_id, grant_id, amount_h) values (v.id, g.id, take);
    end loop;
    insert into public.wallet_entries (customer_id, kind, amount_h, invoice_id, reason) values (v.customer_id, 'use', -p_amount_h, v.id, v.no);
  end if;
  insert into public.invoice_payments (invoice_id, method, amount_h, paid_on, req_key) values (v.id, coalesce(p_method, ''), p_amount_h, p_paid_on, p_key);
end $$;

create or replace function public.admin_invoice_create(p_customer uuid, p_name text, p_email text, p_phone text, p_items jsonb, p_note text,
  p_wallet_h int, p_paid_h int, p_method text, p_paid_on date, p_key uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare v public.invoices; c public.customers; it jsonb; items jsonb := '[]'::jsonb; total bigint := 0; q int; pr int; nm text := trim(coalesce(p_name, '')); em text := lower(trim(coalesce(p_email, '')));
begin
  if not public.has_role('owner', 'manager') then raise exception 'not_allowed'; end if;
  if p_key is null then raise exception 'bad_key'; end if;
  perform pg_advisory_xact_lock(hashtext(p_key::text));
  select * into v from public.invoices where req_key = p_key; if found then return v.id; end if;   -- ضغطتين = فاتورة واحدة
  if p_customer is not null then
    perform public.ck_lock(p_customer); select * into c from public.customers where id = p_customer;
    em := c.email; if nm = '' then nm := c.name; end if;
  end if;
  if char_length(nm) < 2 or char_length(nm) > 160 then raise exception 'bad_name'; end if;
  if em <> '' and em !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then raise exception 'bad_email'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 30 then raise exception 'bad_items'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    if char_length(trim(coalesce(it ->> 't', ''))) not between 1 and 200 or coalesce(it ->> 'qty', '') !~ '^[1-9]\d{0,3}$' or coalesce(it ->> 'price_h', '') !~ '^[1-9]\d{0,8}$' then raise exception 'bad_items'; end if;
    q := (it ->> 'qty')::int; pr := (it ->> 'price_h')::int; total := total + q::bigint * pr;
    items := items || jsonb_build_object('t', trim(it ->> 't'), 'qty', q, 'price_h', pr);
  end loop;
  if total > 1000000000 then raise exception 'bad_items'; end if;
  insert into public.invoices (no, kind, customer_id, req_key, data) values (public.ck_no('invoice'), 'invoice', p_customer, p_key,
    jsonb_build_object('seller', public.ck_seller(), 'name', nm, 'email', em, 'phone', left(trim(coalesce(p_phone, '')), 20), 'note', left(trim(coalesce(p_note, '')), 500), 'items', items, 'total_h', total))
  returning * into v;
  if coalesce(p_wallet_h, 0) > 0 then perform public.ck_pay(v, p_wallet_h, 'wallet', (now() at time zone 'Asia/Riyadh')::date, null); end if;
  if coalesce(p_paid_h, 0) > 0 then
    if coalesce(p_method, '') in ('', 'wallet') then raise exception 'bad_method'; end if;
    perform public.ck_pay(v, p_paid_h, p_method, p_paid_on, null);
  end if;
  insert into public.admin_log (action, detail) values ('invoice', v.no || ' · ' || left(nm, 80) || ' · ' || (total / 100.0)::numeric(12,2));
  return v.id;
end $$;

create or replace function public.admin_invoice_pay(p_id uuid, p_amount_h int, p_method text, p_paid_on date, p_key uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v public.invoices;
begin
  if not public.has_role('owner', 'manager') then raise exception 'not_allowed'; end if;
  if p_key is null then raise exception 'bad_key'; end if;
  select * into v from public.invoices where id = p_id; if not found then raise exception 'not_found'; end if;
  if v.customer_id is not null then perform public.ck_lock(v.customer_id); end if;
  perform 1 from public.invoices where id = p_id for update;
  if exists (select 1 from public.invoice_payments where req_key = p_key) then return; end if;
  if coalesce(p_method, '') = '' then raise exception 'bad_method'; end if;
  perform public.ck_pay(v, p_amount_h, p_method, p_paid_on, p_key);
  insert into public.admin_log (action, detail) values ('invoice', v.no || ' +' || (p_amount_h / 100.0)::numeric(12,2));
end $$;

-- إلغاء فاتورة صادرة: مابتتمسحش، بيطلع ليها إشعار دائن والرصيد المستخدم بيرجع
create or replace function public.admin_invoice_void(p_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = public as $$
declare v public.invoices; u record; back int := 0; cash int;
begin
  if not public.has_role('owner', 'manager') then raise exception 'not_allowed'; end if;
  select * into v from public.invoices where id = p_id; if not found then raise exception 'not_found'; end if;
  if v.kind <> 'invoice' or v.order_id is not null then raise exception 'bad_status'; end if;   -- فاتورة طلب الفحص بتتلغي من الطلب نفسه
  if v.customer_id is not null then perform public.ck_lock(v.customer_id); end if;
  perform 1 from public.invoices where id = p_id for update;
  if exists (select 1 from public.invoices where ref_id = p_id) then raise exception 'bad_status'; end if;
  for u in select * from public.wallet_invoice_uses where invoice_id = p_id loop
    update public.wallet_grants set left_h = left_h + u.amount_h,
      expires_at = case when expires_at is null then null else greatest(expires_at, now() + interval '7 days') end where id = u.grant_id;
    back := back + u.amount_h;
  end loop;
  if back > 0 then insert into public.wallet_entries (customer_id, kind, amount_h, invoice_id, reason) values (v.customer_id, 'return', back, p_id, v.no); end if;
  select coalesce(sum(amount_h), 0) into cash from public.invoice_payments where invoice_id = p_id and method <> 'wallet';
  insert into public.invoices (no, kind, customer_id, ref_id, data) values (public.ck_no('credit_note'), 'credit_note', v.customer_id, p_id,
    v.data || jsonb_build_object('note', left(trim(coalesce(p_reason, '')), 500), 'wallet_h', back, 'cash_h', cash));
  insert into public.admin_log (action, detail) values ('invoice', v.no || ' ✕ ' || left(coalesce(p_reason, ''), 150));
end $$;

-- قراءة الفواتير بحركات الدفع: 'mine' = فواتيري | 'all' = كل الفواتير (الإدارة) | أو فاتورة واحدة برقمها
-- العميل بيشوف كمان الفواتير اللي صدرت على إيميله قبل ما يعمل حساب
create or replace function public.invoice_list(p_scope text, p_id uuid default null)
returns table (id uuid, no text, kind text, created_at timestamptz, customer_id uuid, order_id uuid, ref_id uuid, ref_no text, voided boolean, data jsonb, paid_h int, payments jsonb)
language sql stable security definer set search_path = public as $$
  select i.id, i.no, i.kind, i.created_at, i.customer_id, i.order_id, i.ref_id, (select r.no from public.invoices r where r.id = i.ref_id),
    exists (select 1 from public.invoices r where r.ref_id = i.id), i.data,
    coalesce((select sum(p.amount_h)::int from public.invoice_payments p where p.invoice_id = i.id), 0),
    coalesce((select jsonb_agg(jsonb_build_object('method', p.method, 'amount_h', p.amount_h, 'paid_on', p.paid_on) order by p.id) from public.invoice_payments p where p.invoice_id = i.id), '[]'::jsonb)
  from public.invoices i
  where (p_id is null or i.id = p_id)
    and ((p_scope <> 'mine' and public.has_role('owner', 'manager', 'sales'))
      or i.customer_id = auth.uid()
      or (i.customer_id is null and i.data ->> 'email' = (select c.email from public.customers c where c.id = auth.uid())))
  order by i.created_at desc, i.no desc limit 3000
$$;

-- ===================== 7) قواعد الأمان (RLS) والصلاحيات =====================
do $$ declare t text; r record; begin
  foreach t in array array['customers','service_orders','service_order_notes','service_order_events','wallet_grants','wallet_uses','wallet_entries','invoices','invoice_payments','wallet_invoice_uses','doc_counters'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    for r in select policyname from pg_policies where schemaname = 'public' and tablename = t loop execute format('drop policy %I on public.%I', r.policyname, t); end loop;
  end loop;
end $$;
-- قراءة بس. الكتابة من الدوال اللي فوق
grant select on public.customers, public.service_orders, public.service_order_notes, public.service_order_events, public.wallet_entries to authenticated;
create policy cu_read  on public.customers            for select to authenticated using (id = auth.uid() or public.has_role('owner', 'manager'));
create policy so_read  on public.service_orders       for select to authenticated using (customer_id = auth.uid() or public.has_role('owner', 'manager', 'sales'));
create policy son_read on public.service_order_notes  for select to authenticated using (public.has_role('owner', 'manager', 'sales'));
create policy soe_read on public.service_order_events for select to authenticated using (exists (select 1 from public.service_orders o where o.id = order_id));
create policy we_read  on public.wallet_entries       for select to authenticated using (customer_id = auth.uid() or public.has_role('owner', 'manager'));
-- الفواتير بتتقري من invoice_list() بس

revoke all on function public.ck_setting(text), public.ck_lock(uuid), public.ck_expire(uuid), public.ck_balance(uuid), public.ck_return(public.service_orders),
  public.ck_event(uuid, text, text), public.ck_invoice(public.service_orders, text), public.keep_prices(), public.no_change(),
  public.ensure_customer(text, text), public.my_wallet(), public.place_service_order(text, int, text, text, text, text, text, text, text, boolean, uuid), public.cancel_service_order(uuid),
  public.admin_service_order(uuid, text, text, text, text, text), public.admin_wallet_gift(uuid[], int, text, date, uuid), public.admin_wallet_remove(uuid, int, text), public.admin_customers(),
  public.ck_no(text), public.ck_seller(), public.ck_pay(public.invoices, int, text, date, uuid), public.admin_invoice_create(uuid, text, text, text, jsonb, text, int, int, text, date, uuid), public.admin_invoice_pay(uuid, int, text, date, uuid), public.admin_invoice_void(uuid, text), public.invoice_list(text, uuid)
  from public, anon, authenticated;
grant execute on function public.ensure_customer(text, text), public.my_wallet(), public.place_service_order(text, int, text, text, text, text, text, text, text, boolean, uuid), public.cancel_service_order(uuid),
  public.admin_service_order(uuid, text, text, text, text, text), public.admin_wallet_gift(uuid[], int, text, date, uuid), public.admin_wallet_remove(uuid, int, text), public.admin_customers(),
  public.admin_invoice_create(uuid, text, text, text, jsonb, text, int, int, text, date, uuid), public.admin_invoice_pay(uuid, int, text, date, uuid), public.admin_invoice_void(uuid, text), public.invoice_list(text, uuid)
  to authenticated;

-- ===================== 8) ملفات التقارير (PDF خاصة – العميل يفتح تقريره هو بس) =====================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reports', 'reports', false, 20971520, array['application/pdf'])
on conflict (id) do update set public = false, file_size_limit = 20971520, allowed_mime_types = array['application/pdf'];
drop policy if exists reports_insert on storage.objects;
drop policy if exists reports_read on storage.objects;
create policy reports_insert on storage.objects for insert to authenticated with check (bucket_id = 'reports' and public.has_role('owner', 'manager', 'sales'));
create policy reports_read on storage.objects for select to authenticated using (bucket_id = 'reports' and (public.has_role('owner', 'manager', 'sales')
  or exists (select 1 from public.service_orders o where o.report_file = storage.objects.name and o.customer_id = auth.uid() and o.status in ('delivered', 'completed'))));

-- ===================== 9) السماح برفع GIF في صور الموقع =====================
update storage.buckets set file_size_limit = 10485760, allowed_mime_types = array['image/webp', 'image/jpeg', 'image/png', 'image/gif'] where id = 'media';
