/* =====================================================================
   الربط بالسيرفر (Supabase) – بيشتغل بس لو ملّيت js/config.js
   الجداول (supabase/schema.sql):
     site_data     صف واحد فيه كل محتوى الموقع (JSON) – الكل يقرأ، المحرر/المدير بس يعدّل
     leads         طلبات التواصل – أي زائر يضيف، المبيعات/المدير بس يشوف
     orders        طلبات الاشتراك في الدورات – نفس القواعد
     visits        عدّاد الزيارات اليومي (بدون أي بيانات شخصية)
     admin_emails  الإيميلات المسموح لها بالإدارة + دور كل واحد (المالك بس يعدّل)
     admin_log     سجل النشاط
     storage/media الصور المرفوعة
   الحماية: كلمة مرور + التحقق بخطوتين (اختياري) + قواعد RLS في قاعدة البيانات
   ===================================================================== */
let SB = null;
const LIVE = { ready: false };
function sbc() { if (!SB && IS_LIVE) SB = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'implicit' } }); return SB; }
const backTo = () => location.origin + location.pathname.replace(/admin\/?(index\.html)?$/, '');

async function liveLoadSite() {
  const { data, error } = await sbc().from('site_data').select('data').eq('id', 1).maybeSingle();
  if (error) throw error;
  const keep = {}; ['leads', 'orders', 'visits', 'log', 'admins'].forEach(k => keep[k] = D && D[k] ? D[k] : (k === 'visits' ? {} : []));
  D = mergeDefaults(Object.assign({}, (data && data.data) || {}, { leads: [], orders: [], log: [], admins: [], visits: {} }));
  Object.assign(D, keep);
}
async function liveBoot() {
  D = mergeDefaults({ leads: [], orders: [], log: [], admins: [], visits: {} });
  sbc().auth.onAuthStateChange((ev, s) => { const u = (s && s.user) || null; if (!u || !APP.user || u.id !== APP.user.id) ckClear(); APP.user = u;
    if (ev === 'PASSWORD_RECOVERY' && CK_LINK) { CK.mode = 'recover'; if (LIVE.ready) render(); }
    else if (ev === 'PASSWORD_RECOVERY') { APP.recovery = true; APP.route = 'admin'; if (LIVE.ready) render(); } });
  await liveLoadSite();
  const { data: { session } } = await sbc().auth.getSession();
  if (session) { APP.user = session.user; await liveResolveAdmin(session.user); }
  ckLinkDone();
  LIVE.ready = true;
}
// بيحدد هل المستخدم الحالي مدير، ودوره، ومحتاج يدخل كود التحقق بخطوتين ولا لأ
async function liveResolveAdmin(user) {
  const aal = await sbc().auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal.data && aal.data.nextLevel === 'aal2' && aal.data.currentLevel !== 'aal2') { APP.mfaNeeded = true; return false; }
  const { data, error } = await sbc().rpc('my_admin');
  const me = Array.isArray(data) ? data[0] : data;
  if (error || !me || !me.role) { APP.admin = null; return false; }
  APP.admin = { email: user.email, role: me.role, mustChange: !(user.user_metadata && user.user_metadata.pw_set) };
  await liveLoadPrivate();
  return true;
}
async function liveSignIn(email, password) {
  const { data, error } = await sbc().auth.signInWithPassword({ email, password });
  if (error) return { ok: false, msg: /confirm/i.test(error.message) ? L('لازم تأكد بريدك الأول من الرسالة اللي وصلتك', 'Please confirm your email first from the message you received') : L('البريد أو كلمة المرور غلط', 'Wrong email or password') };
  const ok = await liveResolveAdmin(data.user);
  if (APP.mfaNeeded) return { ok: false, mfa: true };
  if (!ok) { await sbc().auth.signOut(); return { ok: false, msg: L('الحساب ده مش ضمن حسابات الإدارة', 'This account is not an admin account') }; }
  return { ok: true };
}
async function liveMfaVerify(code) {
  const { data } = await sbc().auth.mfa.listFactors();
  const f = data && data.totp && data.totp.find(x => x.status === 'verified');
  if (!f) return false;
  const { error } = await sbc().auth.mfa.challengeAndVerify({ factorId: f.id, code });
  if (error) return false;
  APP.mfaNeeded = false; const { data: { user } } = await sbc().auth.getUser();
  return await liveResolveAdmin(user);
}
// تسجيل أول مرة لإيميل اتضاف كمدير (قاعدة البيانات بترفض أي إيميل مش في القائمة)
async function liveSignUp(email, password) {
  const { error } = await sbc().auth.signUp({ email, password, options: { emailRedirectTo: backTo() + '#admin', data: { pw_set: true } } });
  if (error) return { ok: false, msg: /saving new user|not allowed/i.test(error.message) ? L('الإيميل ده مش مضاف كمدير – اطلب من المالك يضيفه', 'This email is not an admin – ask the owner to add it') : error.message };
  return { ok: true };
}
// استعادة كلمة المرور: الرابط بيتبعت لإيميل المالك بس (OWNER_EMAIL في js/config.js)
async function liveReset() { const { error } = await sbc().auth.resetPasswordForEmail(OWNER_EMAIL, { redirectTo: backTo() }); return !error; }
async function liveUpdatePassword(pw) { const { error } = await sbc().auth.updateUser({ password: pw, data: { pw_set: true } }); if (error) return error.message; if (APP.admin) APP.admin.mustChange = false; return ''; }
async function liveSignOut() { try { await sbc().auth.signOut(); } catch (e) {} ['leads', 'orders', 'log', 'admins'].forEach(k => D[k] = []); D.visits = {}; APP.user = null; ckClear(); caClear(); }

/* ---------- التحقق بخطوتين (تطبيق Google Authenticator / Microsoft Authenticator) ---------- */
async function mfaFactors() { const { data } = await sbc().auth.mfa.listFactors(); return (data && data.totp) || []; }
async function mfaEnroll() {
  (await mfaFactors()).filter(f => f.status !== 'verified').forEach(f => sbc().auth.mfa.unenroll({ factorId: f.id }));
  const { data, error } = await sbc().auth.mfa.enroll({ factorType: 'totp', friendlyName: 'NEXORA ' + new Date().toLocaleString('en-GB', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) });
  if (error) return { err: error.message }; return data;
}
async function mfaConfirm(factorId, code) { const { error } = await sbc().auth.mfa.challengeAndVerify({ factorId, code }); return error ? error.message : ''; }
async function mfaRemove(factorId) { const { error } = await sbc().auth.mfa.unenroll({ factorId }); return error ? error.message : ''; }

/* ---------- البيانات الخاصة بالإدارة ---------- */
async function liveLoadPrivate() {
  const can = k => PERMS[k].includes(APP.admin.role), q = (t) => sbc().from(t).select('*').order('created_at', { ascending: false }).limit(3000);
  try {
    if (can('leads')) { const r = await q('leads'); D.leads = (r.data || []).map(x => ({ id: x.id, at: x.created_at, name: x.name, company: x.company || '', email: x.email, phone: x.phone || '', service: x.service || '', budget: x.budget || '', msg: x.msg, status: x.status, note: x.note || '', value: +x.value || 0, lang: x.lang, source: x.source || 'form', leadStatus: x.lead_status || '', transcript: x.transcript || null })); }
    if (can('orders')) { const r = await q('orders'); D.orders = (r.data || []).map(x => ({ id: x.id, at: x.created_at, courseId: x.course_id, course: x.course, amount: +x.amount || 0, name: x.name, email: x.email, phone: x.phone, method: x.method, status: x.status, note: x.note || '' })); }
    if (can('svcOrders')) await caLoad();
    if (can('log')) { const r = await q('admin_log'); D.log = (r.data || []).map(x => ({ at: x.created_at, email: x.email, action: x.action, detail: x.detail || '' })); }
    if (can('staff')) { const r = await sbc().from('admin_emails').select('*').order('created_at'); D.admins = (r.data || []).map(x => ({ email: x.email, role: x.role, at: x.created_at })); }
    const since = new Date(); since.setDate(since.getDate() - 400);
    const v = await sbc().from('visits').select('day,n').gte('day', ymd(since)); D.visits = {}; (v.data || []).forEach(r => D.visits[r.day] = r.n);
  } catch (e) { console.error(e); toast(L('مقدرناش نحمّل كل البيانات', 'Could not load all data'), 'bad'); }
}
async function liveSaveSite() {
  try {
    const content = Object.assign({}, D); ['leads', 'orders', 'visits', 'log', 'admins'].forEach(k => delete content[k]);
    const { error } = await sbc().from('site_data').upsert({ id: 1, data: content, updated_at: new Date().toISOString() });
    if (error) throw error; logAction('save', L('حفظ تعديلات المحتوى', 'Saved content changes')); return true;
  } catch (e) { console.error(e); return false; }
}

/* ---------- طلبات التواصل وطلبات الدورات (النسختين) ---------- */
async function addLead(l) {
  if (!IS_LIVE) { D.leads.unshift(l); persistRaw(); return true; }
  const { error } = await sbc().from('leads').insert({ name: l.name, company: l.company, email: l.email, phone: l.phone, service: l.service, budget: l.budget, msg: l.msg, lang: l.lang });
  if (error) console.error(error); return !error;
}
async function addOrder(o) {
  if (!IS_LIVE) { D.orders.unshift(o); persistRaw(); return true; }
  const { error } = await sbc().from('orders').insert({ course_id: o.courseId, course: o.course, amount: o.amount, name: o.name, email: o.email, phone: o.phone, method: o.method });
  if (error) console.error(error); return !error;
}
async function rowSave(table, id, patch) {
  if (!IS_LIVE) { persistRaw(); return true; }
  const { error } = await sbc().from(table).update(patch).eq('id', id); if (error) console.error(error); return !error;
}
async function rowDelete(table, id) {
  if (!IS_LIVE) { persistRaw(); return true; }
  const { error } = await sbc().from(table).delete().eq('id', id); if (error) { console.error(error); toast(L('مقدرناش نحذف', 'Could not delete'), 'bad'); } return !error;
}

/* ---------- حسابات الإدارة (المالك بس) ---------- */
async function adminAdd(email, role) {
  email = email.trim().toLowerCase();
  if (!IS_LIVE) { D.admins = D.admins.filter(a => a.email !== email); D.admins.push({ email, role, at: new Date().toISOString() }); persistRaw(); return ''; }
  const { error } = await sbc().from('admin_emails').upsert({ email, role }); return error ? error.message : '';
}
async function adminRemove(email) {
  if (!IS_LIVE) { D.admins = D.admins.filter(a => a.email !== email); persistRaw(); return ''; }
  const { error } = await sbc().from('admin_emails').delete().eq('email', email); return error ? error.message : '';
}

/* ---------- سجل النشاط ---------- */
function logAction(action, detail) {
  const me = APP.admin ? APP.admin.email : '';
  const row = { at: new Date().toISOString(), email: me, action, detail: String(detail || '').slice(0, 300) };
  D.log = D.log || []; D.log.unshift(row); if (D.log.length > 1000) D.log.length = 1000;
  if (!IS_LIVE) { persistRaw(); return; }
  sbc().from('admin_log').insert({ action, detail: row.detail }).then(() => {}, () => {});
}

/* ---------- رفع الصور ---------- */
// GIF أو WebP متحركة؟ دي بتترفع زي ما هي، لأن التصغير بيوقف الحركة
async function isAnimated(file) {
  const b = new Uint8Array(await file.slice(0, 32).arrayBuffer()), s = String.fromCharCode(...b);
  return s.startsWith('GIF8') || (s.slice(0, 4) === 'RIFF' && s.slice(8, 16) === 'WEBPVP8X' && !!(b[20] & 2));
}
async function uploadRaw(file) {
  const gif = String.fromCharCode(...new Uint8Array(await file.slice(0, 4).arrayBuffer())) === 'GIF8', type = gif ? 'image/gif' : 'image/webp';
  if (!IS_LIVE) return new Promise((ok, no) => { const r = new FileReader(); r.onerror = no; r.onload = () => ok(r.result); r.readAsDataURL(new Blob([file], { type })); });
  const name = new Date().toISOString().slice(0, 7) + '/' + uid('m') + (gif ? '.gif' : '.webp');
  const { error } = await sbc().storage.from('media').upload(name, new Blob([file], { type }), { contentType: type, upsert: false, cacheControl: '31536000' });
  if (error) throw error;
  return sbc().storage.from('media').getPublicUrl(name).data.publicUrl;
}
const uploadErr = e => /mime/i.test((e && e.message) || '') ? L('رفع GIF لسه مش مفعّل: شغّل ملف supabase/gif.sql مرة واحدة في Supabase ← SQL Editor', 'GIF upload is not enabled yet: run supabase/gif.sql once in Supabase → SQL Editor') : /size|large/i.test((e && e.message) || '') ? L('الصورة أكبر من الحد المسموح – صغّرها وجرّب تاني', 'The image is over the size limit – make it smaller and retry') : L('مقدرناش نرفع الصورة', 'Upload failed');
async function uploadMedia(file, maxW = 1600, maxH = 1200) {
  if (await isAnimated(file)) return uploadRaw(file);
  const url = await fileToDataURL(file, maxW, maxH, 0.82);
  if (!IS_LIVE) return url;
  const [head, b64] = url.split(','), blob = new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))], { type: head.slice(5, head.indexOf(';')) }),  // من غير fetch عشان سياسة الأمان بتمنعه
    ext = blob.type.includes('webp') ? 'webp' : 'jpg';
  const name = new Date().toISOString().slice(0, 7) + '/' + uid('m') + '.' + ext;
  const { error } = await sbc().storage.from('media').upload(name, blob, { contentType: blob.type, upsert: false, cacheControl: '31536000' });
  if (error) throw error;
  return sbc().storage.from('media').getPublicUrl(name).data.publicUrl;
}

/* ---------- عدّاد الزيارات (مرة واحدة لكل زائر في الجلسة، والإدارة مش بتتحسب) ---------- */
function trackVisit() {
  if (APP.route === 'admin') return;
  try { if (sessionStorage.getItem('nexora_v')) return; sessionStorage.setItem('nexora_v', '1'); } catch (e) { return; }
  if (IS_LIVE) { sbc().rpc('track_visit').then(() => {}, () => {}); return; }
  const k = ymd(new Date()); D.visits[k] = (D.visits[k] || 0) + 1; persistRaw();
}
