-- =====================================================================
--  NEXORA 360 – تحديث قاعدة البيانات للمساعد الذكي (شغّله مرة واحدة)
--  Supabase ← SQL Editor ← New query ← الصق ← Run
-- =====================================================================

-- أعمدة المساعد الذكي (طلبات جاية من المحادثة)
alter table public.leads alter column phone drop not null;
alter table public.leads alter column email drop not null;
alter table public.leads add column if not exists source text not null default 'form' check (source in ('form', 'chat'));
alter table public.leads add column if not exists lead_status text check (lead_status in ('hot', 'warm', 'cold'));
alter table public.leads add column if not exists chat_id text unique check (char_length(chat_id) <= 64);
alter table public.leads add column if not exists transcript jsonb;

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

alter table public.chat_rate enable row level security;
revoke all on public.chat_rate from anon, authenticated;

drop policy if exists leads_insert on public.leads;
create policy leads_insert on public.leads for insert to anon, authenticated with check (status = 'new' and note is null and value is null and source = 'form' and email is not null and phone is not null and chat_id is null and transcript is null and lead_status is null);
