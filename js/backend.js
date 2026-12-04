/* =====================================================================
   الربط بالسيرفر (Supabase) – بيشتغل بس لو ملّيت js/config.js
   الجداول (supabase/schema.sql):
     site_data  صف واحد فيه كل محتوى الموقع (JSON) – الكل يقرأ، المدير بس يعدّل
     leads      طلبات التواصل – أي زائر يضيف، المدير بس يشوف ويعدّل ويحذف
     visits     عدّاد الزيارات اليومي (بدون أي بيانات شخصية)
     admins     حسابات المديرين
   ===================================================================== */
let SB = null;
const LIVE = { ready: false };
function sbc() { if (!SB && IS_LIVE) SB = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY); return SB; }

async function liveLoadSite() {
  const { data, error } = await sbc().from('site_data').select('data').eq('id', 1).maybeSingle();
  if (error) throw error;
  const leads = D && Array.isArray(D.leads) ? D.leads : [], visits = D && D.visits ? D.visits : {};
  D = mergeDefaults(Object.assign({}, (data && data.data) || {}, { leads: [], visits: {} }));
  D.leads = leads; D.visits = visits;
}
async function liveBoot() {
  D = mergeDefaults({ leads: [], visits: {} });
  await liveLoadSite();
  const { data: { session } } = await sbc().auth.getSession();
  if (session) { const { data: ok } = await sbc().rpc('is_admin'); if (ok) { APP.admin = { email: session.user.email }; await liveLoadLeads(); } }
  LIVE.ready = true;
}
async function liveSaveSite() {
  try {
    const content = Object.assign({}, D); delete content.leads; delete content.visits;
    const { error } = await sbc().from('site_data').upsert({ id: 1, data: content, updated_at: new Date().toISOString() });
    if (error) throw error; return true;
  } catch (e) { console.error(e); return false; }
}
async function liveSignIn(email, password) {
  const { data, error } = await sbc().auth.signInWithPassword({ email, password });
  if (error) return { ok: false, msg: L('البريد أو كلمة المرور غلط', 'Wrong email or password') };
  const { data: ok } = await sbc().rpc('is_admin');
  if (!ok) { await sbc().auth.signOut(); return { ok: false, msg: L('الحساب ده مش مدير – ضيفه في جدول admins (شوف SETUP.md)', 'This account is not an admin – add it to the admins table (see SETUP.md)') }; }
  return { ok: true, email: data.user.email };
}
async function liveSignOut() { try { await sbc().auth.signOut(); } catch (e) {} D.leads = []; D.visits = {}; }
async function liveLoadLeads() {
  try {
    const { data, error } = await sbc().from('leads').select('*').order('created_at', { ascending: false }).limit(2000);
    if (error) throw error;
    D.leads = (data || []).map(r => ({ id: r.id, at: r.created_at, name: r.name, company: r.company || '', email: r.email, phone: r.phone || '', service: r.service || '', budget: r.budget || '', msg: r.msg, status: r.status || 'new', note: r.note || '', lang: r.lang }));
    const since = new Date(); since.setDate(since.getDate() - 70);
    const v = await sbc().from('visits').select('day,n').gte('day', ymd(since));
    D.visits = {}; (v.data || []).forEach(r => D.visits[r.day] = r.n);
  } catch (e) { console.error(e); toast(L('مقدرناش نحمّل الطلبات', 'Could not load leads'), 'bad'); }
}

/* ---------- طلبات التواصل (بتشتغل في النسختين) ---------- */
async function addLead(l) {
  if (!IS_LIVE) { D.leads.unshift(l); persistRaw(); return true; }
  const { error } = await sbc().from('leads').insert({ name: l.name, company: l.company, email: l.email, phone: l.phone, service: l.service, budget: l.budget, msg: l.msg, lang: l.lang });
  if (error) console.error(error); return !error;
}
async function leadPersist(l) {
  if (!IS_LIVE) { persistRaw(); return true; }
  const { error } = await sbc().from('leads').update({ status: l.status, note: l.note }).eq('id', l.id);
  if (error) console.error(error); return !error;
}
async function leadRemove(id) {
  if (!IS_LIVE) { D.leads = D.leads.filter(x => x.id !== id); persistRaw(); return true; }
  const { error } = await sbc().from('leads').delete().eq('id', id);
  if (error) { console.error(error); toast(L('مقدرناش نحذف', 'Could not delete'), 'bad'); } return !error;
}

/* ---------- عدّاد الزيارات (مرة واحدة لكل زائر في الجلسة، والإدارة مش بتتحسب) ---------- */
function trackVisit() {
  if (APP.route === 'admin') return;
  try { if (sessionStorage.getItem('nexora_v')) return; sessionStorage.setItem('nexora_v', '1'); } catch (e) { return; }
  if (IS_LIVE) { sbc().rpc('track_visit').then(() => {}, () => {}); return; }
  const k = ymd(new Date()); D.visits[k] = (D.visits[k] || 0) + 1; persistRaw();
}
