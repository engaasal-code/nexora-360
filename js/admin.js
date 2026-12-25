/* =====================================================================
   لوحة الإدارة (nexora-360.com/admin  أو  #admin)
   ---------------------------------------------------------------------
   الدخول: البريد + كلمة المرور (+ التحقق بخطوتين لو مفعّل)
   استعادة كلمة المرور: الرابط بيروح لإيميل المالك بس (OWNER_EMAIL)
   حماية: قفل بعد 5 محاولات غلط لمدة 15 دقيقة، خروج تلقائي بعد 30 دقيقة من غير نشاط،
          كلمة مرور قوية إجبارية، وتغيير كلمة المرور المؤقتة في أول دخول.
   الأقسام: نظرة عامة، طلبات التواصل، طلبات الدورات، المالية، العملاء، الدورات، الخدمات،
            المنهجية، واجهة الموقع، الصفحات، التواصل، الدفع والعملة، حسابات الإدارة،
            أمان حسابي، سجل النشاط، الإعدادات.
   أي تعديل في المحتوى بيظهر شريط "حفظ التغييرات" (savebar.js).
   ===================================================================== */
const ADM_KEY = 'nexora_admin_session';
const adminIn = () => !!APP.admin && !APP.admin.mustChange;
const can = k => !!APP.admin && (PERMS[k] || []).includes(APP.admin.role);
const isOwnerEmail = e => String(e || '').trim().toLowerCase() === OWNER_EMAIL.toLowerCase();
async function sha256(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('nexora360:' + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
const pwKey = e => 'nexora_pw_' + String(e).toLowerCase();
function pwRules(p) { return [[p.length >= 12, L('12 حرف على الأقل', 'At least 12 characters')], [/[A-Z]/.test(p), L('حرف كبير A-Z', 'An uppercase letter')], [/[a-z]/.test(p), L('حرف صغير a-z', 'A lowercase letter')], [/\d/.test(p), L('رقم', 'A number')], [/[^A-Za-z0-9]/.test(p), L('رمز مثل # ! @', 'A symbol like # ! @')]]; }
const pwOk = p => pwRules(p).every(r => r[0]);

/* ---------------- قفل المحاولات + الخروج التلقائي ---------------- */
const LOCK_KEY = 'nexora_lock';
function lockState() { try { return JSON.parse(localStorage.getItem(LOCK_KEY) || '{"n":0,"until":0}'); } catch (e) { return { n: 0, until: 0 }; } }
function lockFail() { const s = lockState(); s.n++; if (s.n >= 5) { s.until = Date.now() + 15 * 6e4; s.n = 0; } try { localStorage.setItem(LOCK_KEY, JSON.stringify(s)); } catch (e) {} }
function lockClear() { try { localStorage.removeItem(LOCK_KEY); } catch (e) {} }
const lockedFor = () => Math.max(0, lockState().until - Date.now());
let IDLE_T = 0;
function idleBump() { IDLE_T = Date.now(); try { sessionStorage.setItem('nexora_idle', IDLE_T); } catch (e) {} }
['click', 'keydown', 'mousemove', 'touchstart', 'scroll'].forEach(ev => document.addEventListener(ev, () => { if (APP.admin && Date.now() - IDLE_T > 15000) idleBump(); }, { passive: true }));
setInterval(() => { if (APP.admin && IDLE_T && Date.now() - IDLE_T > 30 * 6e4) { SVB.dirty = false; admLogout(true); toast(L('خرجنا تلقائياً بعد 30 دقيقة من غير نشاط', 'Signed out after 30 minutes of inactivity')); } }, 30000);
function admRestore() {
  if (IS_LIVE) return;
  try { const s = JSON.parse(sessionStorage.getItem(ADM_KEY) || 'null'), t = +sessionStorage.getItem('nexora_idle') || 0; if (s && Date.now() - t < 30 * 6e4) { APP.admin = s; idleBump(); } } catch (e) {}
}

/* ---------------- شاشات الدخول ---------------- */
const AU = { mode: 'login', msg: '', err: '' };
function authShell(inner) {
  return `<div class="auth"><div class="auth-card card"><div class="auth-top">${brandHTML("location.hash=''")}<div class="tools">${langBtn()}${themeBtn()}</div></div>${inner}
    <a class="btn sm ghost" href="./">${icon('back', 16, 'flip')} ${L('الرجوع للموقع', 'Back to site')}</a></div></div>`;
}
function adminLoginHTML() {
  if (APP.recovery) return authShell(`<h1>${L('كلمة مرور جديدة', 'New password')}</h1><p class="muted">${L('اكتب كلمة مرور قوية جديدة لحسابك.', 'Enter a strong new password for your account.')}</p>${pwForm('recSet')}`);
  if (APP.admin && APP.admin.mustChange) return authShell(`<h1>${L('غيّر كلمة المرور المؤقتة', 'Change your temporary password')}</h1><p class="muted">${L('للأمان لازم تختار كلمة مرور خاصة بيك قبل ما تكمّل.', 'For security, choose your own password before continuing.')}</p>${pwForm('firstSet')}`);
  if (APP.mfaNeeded) return authShell(`<h1>${L('التحقق بخطوتين', 'Two-step verification')}</h1><p class="muted">${L('اكتب الكود المكوّن من 6 أرقام من تطبيق المصادقة.', 'Enter the 6-digit code from your authenticator app.')}</p>
    <form onsubmit="admMfa(event)"><div class="field"><label for="a_code">${L('الكود', 'Code')}</label><input class="input ltr code" id="a_code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" required></div><div class="err" id="a_err" role="alert"></div><button class="btn block lg" type="submit">${L('تأكيد', 'Verify')}</button></form>
    <button class="btn sm ghost" onclick="admLogout()">${L('إلغاء', 'Cancel')}</button>`);
  const lk = lockedFor();
  if (AU.mode === 'forgot') return authShell(`<h1>${L('نسيت كلمة المرور', 'Forgot password')}</h1>
    <p class="muted">${L('للأمان، رابط استعادة كلمة المرور بيتبعت لإيميل مالك الموقع بس:', 'For security, the reset link is sent to the site owner’s email only:')} <b class="ltr">${esc(maskEmail(OWNER_EMAIL))}</b></p>
    ${AU.msg ? `<div class="note ok">${esc(AU.msg)}</div>` : `<button class="btn block lg" onclick="admForgot()">${icon('mail', 18)} ${L('ابعت رابط الاستعادة', 'Send reset link')}</button>`}
    <p class="small muted">${L('لو انت مدير تاني ونسيت كلمة المرور، اطلب من المالك يعيد إضافة حسابك.', 'If you are another admin, ask the owner to re-add your account.')}</p>
    <button class="btn sm ghost" onclick="AU.mode='login';AU.msg='';render()">${L('رجوع لتسجيل الدخول', 'Back to sign in')}</button>`);
  if (AU.mode === 'signup') return authShell(`<h1>${L('أول دخول لمدير جديد', 'First sign-in for a new admin')}</h1><p class="muted">${L('لو المالك ضاف إيميلك، اختار كلمة مرور. هيوصلك إيميل تأكيد لازم تضغط عليه.', 'If the owner added your email, choose a password. You will get a confirmation email to click.')}</p>
    ${AU.msg ? `<div class="note ok">${esc(AU.msg)}</div>` : `<form onsubmit="admSignup(event)"><div class="field"><label for="s_email">${L('البريد الإلكتروني', 'Email')}</label><input class="input ltr" id="s_email" type="email" autocomplete="username" required></div>${pwFields()}<div class="err" id="a_err" role="alert"></div><button class="btn block lg" type="submit">${L('إنشاء كلمة المرور', 'Create password')}</button></form>`}
    <button class="btn sm ghost" onclick="AU.mode='login';AU.msg='';render()">${L('رجوع لتسجيل الدخول', 'Back to sign in')}</button>`);
  return authShell(`<h1>${L('لوحة الإدارة', 'Admin panel')}</h1><p class="muted">${L('سجّل دخول بالبريد وكلمة المرور.', 'Sign in with your email and password.')}</p>
    ${lk ? `<div class="note bad">${L('محاولات كتير غلط – جرّب تاني بعد', 'Too many failed attempts – try again in')} <b class="num">${Math.ceil(lk / 6e4)}</b> ${L('دقيقة', 'min')}</div>` : ''}
    <form onsubmit="admLogin(event)"><div class="field"><label for="a_email">${L('البريد الإلكتروني', 'Email')}</label><input class="input ltr" id="a_email" type="email" autocomplete="username" required ${lk ? 'disabled' : ''}></div>
    <div class="field"><label for="a_pass">${L('كلمة المرور', 'Password')}</label><input class="input ltr" id="a_pass" type="password" autocomplete="current-password" required ${lk ? 'disabled' : ''}></div>
    <div class="err" id="a_err" role="alert"></div><button class="btn block lg" type="submit" ${lk ? 'disabled' : ''}>${icon('lock', 18)} ${L('دخول', 'Sign in')}</button></form>
    <div class="row between"><button class="btn link" onclick="AU.mode='forgot';render()">${L('نسيت كلمة المرور؟', 'Forgot password?')}</button><button class="btn link" onclick="AU.mode='signup';AU.msg='';render()">${L('مدير جديد؟', 'New admin?')}</button></div>
    ${IS_LIVE ? '' : `<div class="note">${L('نسخة تجريبية: الدخول بإيميل المالك وكلمة المرور المؤقتة. التعديلات بتتحفظ في المتصفح ده بس – عشان تظهر لكل الزوار فعّل النسخة الحقيقية (SETUP.md).', 'Demo version: sign in with the owner email and the temporary password. Changes are saved in this browser only – enable the live version (SETUP.md) so visitors see them.')}</div>`}`);
}
const maskEmail = e => { const [u, d] = String(e).split('@'); return (u || '').slice(0, 3) + '•••@' + (d || ''); };
const pwFields = () => `<div class="field"><label for="p_new">${L('كلمة المرور الجديدة', 'New password')}</label><input class="input ltr" id="p_new" type="password" autocomplete="new-password" oninput="pwMeter()" required></div><ul class="pw-r" id="pw_r">${pwRules('').map(r => `<li>• ${r[1]}</li>`).join('')}</ul>
  <div class="field"><label for="p_new2">${L('تأكيد كلمة المرور', 'Confirm password')}</label><input class="input ltr" id="p_new2" type="password" autocomplete="new-password" required></div>`;
const pwForm = fn => `<form onsubmit="${fn}(event)">${pwFields()}<div class="err" id="a_err" role="alert"></div><button class="btn block lg" type="submit">${L('حفظ كلمة المرور', 'Save password')}</button></form>`;
function pwMeter() { const p = val('p_new'), ul = $('#pw_r'); if (ul) ul.innerHTML = pwRules(p).map(r => `<li class="${r[0] ? 'ok' : ''}">${r[0] ? '✓' : '•'} ${r[1]}</li>`).join(''); }
function pwCheck() { const a = $('#p_new').value, b = $('#p_new2').value, e = $('#a_err'); if (!pwOk(a)) { e.textContent = L('كلمة المرور مش مطابقة للشروط', 'Password does not meet the rules'); return ''; } if (a !== b) { e.textContent = L('كلمتين المرور مش زي بعض', 'Passwords do not match'); return ''; } return a; }

async function admLogin(e) {
  e.preventDefault(); const err = $('#a_err'); err.textContent = '';
  if (lockedFor()) return render();
  const email = val('a_email').toLowerCase(), pass = $('#a_pass').value, b = $('.auth button[type=submit]'); b.disabled = true;
  if (!IS_LIVE) {
    const rec = isOwnerEmail(email) ? { email, role: 'owner' } : (D.admins || []).find(a => a.email === email);
    let stored = null; try { stored = localStorage.getItem(pwKey(email)); } catch (x) {}
    const ok = rec && (stored ? (await sha256(pass)) === stored : (isOwnerEmail(email) && (await sha256(pass)) === DEMO_PASS_HASH));
    b.disabled = false;
    if (!ok) { lockFail(); err.textContent = L('البريد أو كلمة المرور غلط', 'Wrong email or password'); if (lockedFor()) render(); return; }
    lockClear(); APP.admin = { email, role: rec.role, mustChange: !stored }; demoSess(); idleBump(); logAction('login', L('تسجيل دخول', 'Signed in')); render(); return;
  }
  const r = await liveSignIn(email, pass); b.disabled = false;
  if (r.mfa) { lockClear(); render(); return; }
  if (!r.ok) { lockFail(); err.textContent = r.msg; if (lockedFor()) render(); return; }
  lockClear(); idleBump(); logAction('login', L('تسجيل دخول', 'Signed in')); render();
}
function demoSess() { try { sessionStorage.setItem(ADM_KEY, JSON.stringify(APP.admin)); } catch (e) {} }
async function admMfa(e) { e.preventDefault(); const ok = await liveMfaVerify(val('a_code').replace(/\D/g, '')); if (!ok) { lockFail(); $('#a_err').textContent = L('الكود غلط أو انتهى – جرّب الكود الجديد', 'Wrong or expired code – try the new one'); return; } lockClear(); idleBump(); logAction('login', L('تسجيل دخول (بخطوتين)', 'Signed in (2-step)')); render(); }
async function admForgot() {
  if (!IS_LIVE) { AU.msg = L('في النسخة التجريبية مفيش إرسال إيميلات. فعّل النسخة الحقيقية عشان الرابط يوصلك على ', 'The demo cannot send emails. Enable the live version so the link reaches ') + OWNER_EMAIL; render(); return; }
  const ok = await liveReset(); AU.msg = ok ? L('تم إرسال رابط الاستعادة لإيميل المالك ✓', 'Reset link sent to the owner’s email ✓') : L('مقدرناش نبعت الرابط – جرّب بعد شوية', 'Could not send the link – try again later'); render();
}
async function admSignup(e) {
  e.preventDefault(); const pw = pwCheck(); if (!pw) return; const email = val('s_email').toLowerCase();
  if (!IS_LIVE) {
    if (!(D.admins || []).some(a => a.email === email)) { $('#a_err').textContent = L('الإيميل ده مش مضاف كمدير – اطلب من المالك يضيفه', 'This email is not an admin – ask the owner to add it'); return; }
    try { localStorage.setItem(pwKey(email), await sha256(pw)); } catch (x) {} AU.msg = L('تم ✓ – سجّل دخول دلوقتي', 'Done ✓ – sign in now'); render(); return;
  }
  const r = await liveSignUp(email, pw); if (!r.ok) { $('#a_err').textContent = r.msg; return; }
  AU.msg = L('تم ✓ – افتح إيميلك واضغط رابط التأكيد، وبعدين سجّل دخول.', 'Done ✓ – open your email, click the confirmation link, then sign in.'); render();
}
async function firstSet(e) {
  e.preventDefault(); const pw = pwCheck(); if (!pw) return;
  if (!IS_LIVE) { try { localStorage.setItem(pwKey(APP.admin.email), await sha256(pw)); } catch (x) {} APP.admin.mustChange = false; demoSess(); }
  else { const er = await liveUpdatePassword(pw); if (er) { $('#a_err').textContent = er; return; } }
  logAction('password', L('تغيير كلمة المرور', 'Changed password')); toast(L('تم حفظ كلمة المرور الجديدة ✓', 'New password saved ✓'), 'ok'); render();
}
async function recSet(e) {
  e.preventDefault(); const pw = pwCheck(); if (!pw) return;
  const er = await liveUpdatePassword(pw); if (er) { $('#a_err').textContent = er; return; }
  APP.recovery = false; history.replaceState('', '', location.pathname + '#admin');
  const { data: { user } } = await sbc().auth.getUser(); if (user) await liveResolveAdmin(user);
  logAction('password', L('استعادة كلمة المرور', 'Password recovered')); toast(L('تم تغيير كلمة المرور ✓', 'Password changed ✓'), 'ok'); render();
}
async function admLogout(silent) {
  if (!silent && SVB.dirty && !confirm(L('فيه تعديلات لسه ما اتحفظتش – تخرج برضه؟', 'You have unsaved changes – sign out anyway?'))) return;
  if (IS_LIVE) await liveSignOut(); APP.admin = null; APP.mfaNeeded = false; SVB.dirty = false; AU.mode = 'login';
  try { sessionStorage.removeItem(ADM_KEY); sessionStorage.removeItem('nexora_idle'); } catch (e) {} render();
}

/* ---------------- الهيكل ---------------- */
const ADM_VIEWS = () => [
  { grp: L('عام', 'General') }, { v: 'overview', i: 'home', t: L('نظرة عامة', 'Overview'), p: 'overview' },
  { grp: L('المبيعات', 'Sales') }, { v: 'leads', i: 'inbox', t: L('طلبات التواصل', 'Leads'), p: 'leads', b: D.leads.filter(l => l.status === 'new').length || '' },
  { v: 'orders', i: 'cap', t: L('طلبات الدورات والمدفوعات', 'Course orders & payments'), p: 'orders', b: (D.orders || []).filter(o => o.status === 'pending').length || '' },
  { v: 'svcOrders', i: 'search', t: L('طلبات فحص المواقع', 'Website check orders'), p: 'svcOrders', b: CA.orders.filter(o => ['pending', 'paid'].includes(o.status)).length || '' },
  { v: 'walletInv', i: 'wallet', t: L('المحفظة والفواتير', 'Wallet & invoices'), p: 'invoices' },
  { v: 'finance', i: 'trend', t: L('المالية', 'Finance'), p: 'finance' }, { v: 'clients', i: 'users', t: L('العملاء', 'Clients'), p: 'clients' },
  { grp: L('المحتوى', 'Content') }, { v: 'courses', i: 'book', t: L('الأكاديمية والدورات', 'Academy & courses'), p: 'content' },
  { v: 'services', i: 'layers', t: L('الخدمات (الوحدات الست)', 'Services (six units)'), p: 'content' }, { v: 'svcSetup', i: 'search', t: L('خدمة فحص المواقع والأسعار', 'Website check & prices'), p: 'svcSetup' }, { v: 'method', i: 'target', t: L('منهجية 360°', '360° method'), p: 'content' },
  { v: 'home', i: 'img', t: L('واجهة الموقع', 'Homepage'), p: 'content' }, { v: 'pages', i: 'page', t: L('الصفحات التعريفية', 'Site pages'), p: 'content' },
  { grp: L('الإعدادات', 'Settings') }, { v: 'contact', i: 'share', t: L('التواصل والسوشيال', 'Contact & social'), p: 'settings' },
  { v: 'payments', i: 'data', t: L('الدفع والعملة', 'Payments & currency'), p: 'settings' }, { v: 'agent', i: 'spark', t: L('المساعد الذكي', 'AI assistant'), p: 'settings' }, { v: 'staff', i: 'users', t: L('حسابات الإدارة والصلاحيات', 'Admins & permissions'), p: 'staff' },
  { v: 'security', i: 'lock', t: L('أمان حسابي', 'My security'), p: 'security' }, { v: 'log', i: 'list', t: L('سجل النشاط', 'Activity log'), p: 'log' }, { v: 'settings', i: 'settings', t: L('الإعدادات العامة', 'General settings'), p: 'settings' },
];
function adminShell() {
  const all = ADM_VIEWS(), items = all.filter(i => i.grp || can(i.p)), clean = items.filter((it, i) => !(it.grp && (!items[i + 1] || items[i + 1].grp)));
  const cur = clean.find(i => i.v === APP.view) || clean.find(i => i.v);
  const V = { overview: AD_overview, leads: AD_leads, orders: AD_orders, finance: AD_finance, svcOrders: AD_svcOrders, walletInv: AD_walletInv, svcSetup: AD_svcSetup, clients: AD_clients, courses: AD_courses, services: AD_services, method: AD_method, home: AD_home, pages: AD_pages, contact: AD_contact, payments: AD_payments, agent: AD_agent, staff: AD_staff, security: AD_security, log: AD_log, settings: AD_settings };
  return `<div class="adm ${APP.menu ? 'side-open' : ''}"><aside class="side"><div class="side-h">${brandHTML("location.hash=''")}</div>
    <div class="me"><span class="av">${esc(APP.admin.email[0].toUpperCase())}</span><div><b class="ltr">${esc(APP.admin.email)}</b><small>${roleName(APP.admin.role)}</small></div></div>
    <div class="visit"><a class="visit-btn" href="${esc(backTo())}" target="_blank" rel="noopener">${icon('globe', 18)}<span>${L('زيارة الموقع', 'Visit website')}</span>${icon('arrow', 16, 'flip')}</a><button class="visit-share" onclick="shareSite()" aria-label="${L('مشاركة لينك الموقع', 'Share site link')}" title="${L('مشاركة لينك الموقع', 'Share site link')}">${icon('share', 18)}</button></div>
    <nav>${clean.map(i => i.grp ? `<div class="sg">${i.grp}</div>` : `<button class="si ${i.v === cur.v ? 'on' : ''}" onclick="admGo('${i.v}')">${icon(i.i)}<span>${i.t}</span>${i.b ? `<em>${i.b}</em>` : ''}</button>`).join('')}</nav>
    <div class="side-f"><a class="si" href="./" target="_blank" rel="noopener">${icon('ext')}<span>${L('فتح الموقع', 'Open site')}</span></a><button class="si" onclick="admLogout()">${icon('logout')}<span>${L('خروج', 'Sign out')}</span></button></div></aside>
    <div class="side-bg" onclick="APP.menu=false;render()"></div>
    <div class="adm-main"><div class="adm-top"><button class="iconbtn menu-btn" onclick="APP.menu=!APP.menu;render()" aria-label="${L('القائمة', 'Menu')}">${icon('menu')}</button><h1>${cur.t}</h1><span class="sp"></span><a class="btn sm top-visit" href="${esc(backTo())}" target="_blank" rel="noopener">${icon('globe', 16)} <span>${L('زيارة الموقع', 'Visit website')}</span></a>${IS_LIVE ? '' : `<span class="pill warn">${L('نسخة تجريبية', 'Demo')}</span>`}${langBtn()}${themeBtn()}</div>
    ${PERMS.content.includes(APP.admin.role) || PERMS.settings.includes(APP.admin.role) ? SB_html() : ''}<div class="adm-body">${V[cur.v]()}</div></div></div>`;
}
async function shareSite() {
  const url = backTo();
  try { if (navigator.share) { await navigator.share({ title: 'NEXORA 360', url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  copyText(url);
}
function admGo(v) { APP.view = v; APP.menu = false; render(); window.scrollTo(0, 0); }

/* ---------------- أدوات التعديل ----------------
   data-p="home.hero.title"  → المسار جوه D      data-l="ar" / "en" → لغة الحقل */
const getP = p => p.split('.').reduce((o, k) => o == null ? o : o[k], D);
function setP(p, v) { const ks = p.split('.'), last = ks.pop(); const o = ks.reduce((o, k) => o[k], D); o[last] = v; }
function bindEdit(el) {
  const p = el.dataset.p, l = el.dataset.l; let v = el.type === 'checkbox' ? el.checked : el.type === 'number' ? +el.value : el.value;
  if (el.dataset.lines) v = el.value.split('\n').map(s => s.trim()).filter(Boolean);
  if (l) { const o = getP(p); if (el.dataset.lines) { const arr = Array.isArray(o) ? o : []; const max = Math.max(arr.length, v.length); const nu = []; for (let i = 0; i < max; i++) { const it = Object.assign({ ar: '', en: '' }, arr[i] || {}); it[l] = v[i] || ''; if (it.ar || it.en) nu.push(it); } setP(p, nu); } else { const obj = (o && typeof o === 'object') ? o : { ar: '', en: '' }; obj[l] = v; setP(p, obj); } }
  else setP(p, v);
  save();
}
document.addEventListener('change', e => { if (e.target.matches && e.target.matches('[data-p]')) bindEdit(e.target); });
document.addEventListener('input', e => { if (e.target.matches && e.target.matches('[data-p]:not(select):not([type=checkbox])')) { clearTimeout(window.__be); const t = e.target; window.__be = setTimeout(() => bindEdit(t), 400); } });
const qv = s => esc(s ?? '');
function bi(label, p, o = {}) {
  const v = getP(p) || {}, tag = o.area ? 'textarea' : 'input', rows = o.rows || 3;
  const f = l => `<${tag} class="input" ${o.area ? `rows="${rows}"` : ''} dir="${l === 'ar' ? 'rtl' : 'ltr'}" data-p="${p}" data-l="${l}" placeholder="${l === 'ar' ? 'عربي' : 'English'}" ${o.area ? `>${qv(v[l])}</textarea>` : `value="${qv(v[l])}">`}`;
  return `<div class="field"><label>${label}${o.hint ? ` <span class="tiny muted">${o.hint}</span>` : ''}</label><div class="bi"><div><span class="lt">AR</span>${f('ar')}</div><div><span class="lt">EN</span>${f('en')}</div></div></div>`;
}
function biLines(label, p, hint) {
  const arr = getP(p) || [];
  const f = l => `<textarea class="input" rows="${Math.max(3, arr.length + 1)}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" data-p="${p}" data-l="${l}" data-lines="1">${qv(arr.map(x => x[l] || '').join('\n'))}</textarea>`;
  return `<div class="field"><label>${label} <span class="tiny muted">${hint || L('كل سطر = عنصر (نفس الترتيب في اللغتين)', 'One item per line (same order in both)')}</span></label><div class="bi"><div><span class="lt">AR</span>${f('ar')}</div><div><span class="lt">EN</span>${f('en')}</div></div></div>`;
}
const one = (label, p, o = {}) => `<div class="field"><label>${label}${o.hint ? ` <span class="tiny muted">${o.hint}</span>` : ''}</label><input class="input ${o.ltr ? 'ltr' : ''}" type="${o.type || 'text'}" data-p="${p}" value="${qv(getP(p))}" ${o.ph ? `placeholder="${qv(o.ph)}"` : ''} ${o.min != null ? `min="${o.min}"` : ''} ${o.step ? `step="${o.step}"` : ''}></div>`;
const sw = (p, label) => `<label class="swl"><span class="sw"><input type="checkbox" data-p="${p}" ${getP(p) ? 'checked' : ''} onchange="setTimeout(render,0)"><span></span></span>${label ? `<span>${label}</span>` : ''}</label>`;
function moveIn(path, i, d) { const a = getP(path), j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; if (path === 'courses') a.forEach((c, k) => c.rank = k + 1); save(); render(); }
function delIn(path, i, name) { confirmBox(L('حذف ', 'Delete ') + (name || L('العنصر ده', 'this item')) + '؟', () => { getP(path).splice(i, 1); save(); render(); }, L('حذف', 'Delete')); }
const icoSel = (p) => `<select class="input" data-p="${p}" onchange="setTimeout(render,0)">${SERVICE_ICONS.concat(['book', 'data', 'layers', 'trend']).filter((v, i, a) => a.indexOf(v) === i).map(n => `<option ${getP(p) === n ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
const card = (title, body, extra = '') => `<section class="card ac">${title ? `<div class="ac-h"><h3>${title}</h3>${extra}</div>` : ''}${body}</section>`;
const noAccess = () => card('', `<div class="empty">${icon('lock', 28)}<div>${L('مش مسموح بالصلاحيات الحالية', 'Not allowed with your permissions')}</div></div>`);
// خانة صورة: معاينة + رفع + لصق رابط + حذف
const imgSize = (w, h) => { let a = w, b = h; while (b) [a, b] = [b, a % b]; return `<div class="imgf-s"><b>${L('المقاس المناسب:', 'Best size:')} <span class="ltr">${w} × ${h}</span> ${L('بكسل', 'px')}</b> <span class="ltr">(${w / a}:${h / a})</span><br>${L('GIF متحرك أو WebP أو PNG أو JPG، لحد 10 ميجا. الأحسن للـ GIF أقل من 2 ميجا عشان الصفحة تفضل سريعة.', 'Animated GIF, WebP, PNG or JPG, up to 10 MB. Keep GIFs under 2 MB so the page stays fast.')}</div>`; };
const imgNow = im => { const e = im.closest('.imgf').querySelector('.imgf-now'); if (e && im.naturalWidth) e.textContent = L('الصورة الحالية: ', 'Current image: ') + im.naturalWidth + ' × ' + im.naturalHeight; };
function imgField(path, label, o = {}) {
  const u = safeUrl(getP(path));
  return `<div class="field imgf"><label>${label}${o.hint ? ` <span class="tiny muted">${o.hint}</span>` : ''}</label><div class="imgf-in"><div class="imgf-pv ${o.logo ? 'logo' : ''}">${u ? `<img src="${esc(u)}" alt="" onload="imgNow(this)" onerror="this.classList.add('broken')">` : icon('img', 26)}</div>
    <div class="imgf-c">${imgSize(o.w || 1600, o.h || 1200)}<div class="row"><button type="button" class="btn sm" onclick="imgUpload('${path}',${o.w || 1600},${o.h || 1200})">${icon('img', 16)} ${L('رفع صورة', 'Upload')}</button>${u ? `<button type="button" class="btn sm ghost bad" onclick="setP('${path}','');save();render()">${L('حذف', 'Remove')}</button>` : ''}</div>
    <input class="input ltr sm" data-p="${path}" value="${qv(String(getP(path) || '').startsWith('data:') ? '' : getP(path))}" placeholder="${L('أو الصق رابط صورة https://', 'or paste an image link https://')}" onchange="setTimeout(render,0)"><small class="imgf-now muted"></small></div></div></div>`;
}
function imgUpload(path, w, h) {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/png,image/jpeg,image/webp,image/gif';
  i.onchange = async () => { const f = i.files[0]; if (!f) return; if (f.size > 10e6) return toast(L('الصورة كبيرة جداً (أقصى 10MB)', 'Image too large (max 10MB)'), 'bad'); toast(L('جاري رفع الصورة…', 'Uploading…')); try { const u = await uploadMedia(f, w, h); setP(path, u); save(); render(); toast(L('اترفعت ✓ – اضغط حفظ التغييرات', 'Uploaded ✓ – press Save changes'), 'ok'); } catch (e) { console.error(e); toast(uploadErr(e), 'bad'); } };
  i.click();
}

/* ---------------- نظرة عامة (ملخص الشهر) ---------------- */
const OV = { m: 0 };
const monthKey = off => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + off); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const monthName = k => new Date(k + '-01T12:00:00').toLocaleDateString(LANG === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', { month: 'long', year: 'numeric' });
function monthStats(k) {
  const vis = Object.entries(D.visits || {}).filter(([d]) => d.startsWith(k)).reduce((a, [, n]) => a + n, 0);
  const leads = D.leads.filter(l => (l.at || '').startsWith(k)), orders = (D.orders || []).filter(o => (o.at || '').startsWith(k));
  const paid = orders.filter(o => o.status === 'paid').reduce((a, o) => a + (+o.amount || 0), 0), won = leads.filter(l => l.status === 'won').reduce((a, l) => a + (+l.value || 0), 0);
  const checks = CA.orders.filter(o => caPaid(o) && (o.created_at || '').startsWith(k)).reduce((a, o) => a + o.due_h / 100, 0);
  return { vis, leads: leads.length, orders: orders.length, paid, won, checks, sales: paid + won + checks };
}
const deltaTxt = (a, b) => b ? `${a >= b ? '▲' : '▼'} ${Math.abs(Math.round((a - b) / b * 100))}% ${L('عن الشهر اللي قبله', 'vs previous month')}` : L('مفيش بيانات للشهر اللي قبله', 'No data for the previous month');
function ring(pct, label, sub) { const r = 52, c = 2 * Math.PI * r, p = Math.max(0, Math.min(100, pct)); return `<div class="gring"><svg viewBox="0 0 130 130"><defs><linearGradient id="gr"><stop offset="0" stop-color="var(--c1)"/><stop offset="1" stop-color="var(--c2)"/></linearGradient></defs><circle cx="65" cy="65" r="${r}" fill="none" stroke="var(--card2)" stroke-width="12"/><circle cx="65" cy="65" r="${r}" fill="none" stroke="url(#gr)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(c * p / 100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 65 65)"/></svg><div><b class="num">${Math.round(p)}%</b><small>${label}</small></div></div><p class="small muted center">${sub}</p>`; }
function AD_overview() {
  const k = monthKey(OV.m), pk = monthKey(OV.m - 1), S = monthStats(k), P = monthStats(pk);
  const [y, mo] = k.split('-').map(Number), days = new Date(y, mo, 0).getDate(), today = ymd(new Date());
  const dv = Array.from({ length: days }, (_, i) => { const d = k + '-' + pad(i + 1); return [d, (D.visits || {})[d] || 0]; }), mx = Math.max(1, ...dv.map(x => x[1]));
  const goalL = +D.settings.monthGoal || 0, goalR = +D.settings.revenueGoal || 0;
  const tile = (t, v, s, ic) => `<div class="tile"><span class="tile-ic">${icon(ic, 20)}</span><small>${t}</small><b class="num">${v}</b><span class="small muted">${s}</span></div>`;
  const allV = Object.values(D.visits || {}).reduce((a, b) => a + b, 0), allS = (D.orders || []).filter(o => o.status === 'paid').reduce((a, o) => a + (+o.amount || 0), 0) + D.leads.filter(l => l.status === 'won').reduce((a, l) => a + (+l.value || 0), 0) + CA.orders.filter(caPaid).reduce((a, o) => a + o.due_h / 100, 0);
  return `<div class="row between"><div class="mnav"><button class="iconbtn" onclick="OV.m--;render()" aria-label="${L('الشهر اللي قبله', 'Previous month')}">${icon('back', 16, 'flip')}</button><b>${monthName(k)}</b><button class="iconbtn" onclick="OV.m=Math.min(0,OV.m+1);render()" ${OV.m >= 0 ? 'disabled' : ''} aria-label="${L('الشهر اللي بعده', 'Next month')}">${icon('arrow', 16, 'flip')}</button></div>
    <span class="small muted">${L('من البداية:', 'All time:')} <b class="num">${allV}</b> ${L('زيارة', 'visits')} · <b class="num">${esc(money(allS))}</b> ${L('مبيعات', 'sales')}</span></div>
    <div class="tiles">${tile(L('الزيارات', 'Visits'), S.vis, deltaTxt(S.vis, P.vis), 'eye')}${tile(L('طلبات التواصل', 'Leads'), S.leads, deltaTxt(S.leads, P.leads), 'inbox')}${tile(L('المبيعات (المحصّل)', 'Sales (collected)'), esc(money(S.sales)), deltaTxt(S.sales, P.sales), 'trend')}${tile(L('طلبات الدورات', 'Course orders'), S.orders, (D.orders || []).filter(o => o.status === 'pending').length + ' ' + L('مستني الدفع', 'awaiting payment'), 'cap')}</div>
    <div class="ov-g">${card(L('هدف الشهر', 'Monthly goal'), goalR ? ring(S.sales / goalR * 100, L('من هدف المبيعات', 'of sales goal'), `${esc(money(S.sales))} / ${esc(money(goalR))}`) : goalL ? ring(S.leads / goalL * 100, L('من هدف الطلبات', 'of leads goal'), `${S.leads} / ${goalL}`) : `<div class="empty">${L('حدد الهدف من الإعدادات العامة', 'Set a goal in General settings')}</div>`)}
    ${card(L('الزيارات اليومية', 'Daily visits'), `<div class="vbars m">${dv.map(([d, n]) => `<div class="${d === today ? 'today' : ''}" title="${d}: ${n}"><i style="height:${Math.max(2, n / mx * 100)}%"></i><span>${+d.slice(8) % 5 === 0 || +d.slice(8) === 1 ? +d.slice(8) : ''}</span></div>`).join('')}</div>`)}</div>
    <div class="ov-l">${can('leads') ? card(L('أحدث طلبات التواصل', 'Latest leads'), D.leads.length ? leadsTable(D.leads.slice().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5), true) : `<div class="empty">${L('لسه مفيش طلبات', 'No leads yet')}</div>`, `<button class="btn sm ghost" onclick="admGo('leads')">${L('الكل', 'All')}</button>`) : ''}
    ${can('orders') ? card(L('أحدث طلبات الدورات', 'Latest course orders'), (D.orders || []).length ? ordersTable(D.orders.slice().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5), true) : `<div class="empty">${L('لسه مفيش طلبات', 'No orders yet')}</div>`, `<button class="btn sm ghost" onclick="admGo('orders')">${L('الكل', 'All')}</button>`) : ''}</div>
    ${card(L('روابط الموقع', 'Site links'), `<div class="links"><div><small>${L('واجهة الزوار', 'Public site')}</small><code>https://nexora-360.com</code><button class="btn sm ghost" onclick="copyText('https://nexora-360.com')">${icon('copy', 16)}</button></div><div><small>${L('لوحة الإدارة', 'Admin')}</small><code>https://nexora-360.com/admin</code><button class="btn sm ghost" onclick="copyText('https://nexora-360.com/admin')">${icon('copy', 16)}</button></div><div><small>${L('الرابط الحالي', 'Current address')}</small><code>${esc(backTo())}</code></div></div>`)}`;
}

/* ---------------- طلبات التواصل (CRM) ---------------- */
const LEAD_ST = [['new', 'جديد', 'New'], ['contacted', 'تم التواصل', 'Contacted'], ['proposal', 'عرض سعر', 'Proposal'], ['won', 'تم التعاقد', 'Won'], ['lost', 'مغلق', 'Closed']];
const stName = s => { const x = LEAD_ST.find(a => a[0] === s); return x ? L(x[1], x[2]) : s; };
const LF = { st: 'all', q: '', board: false };
function leadsTable(list, short) {
  return `<div class="scroll"><table class="tbl stack"><thead><tr><th>${L('التاريخ', 'Date')}</th><th>${L('الاسم', 'Name')}</th>${short ? '' : `<th>${L('التواصل', 'Contact')}</th>`}<th>${L('الخدمة', 'Service')}</th><th>${L('الحالة', 'Status')}</th><th></th></tr></thead><tbody>
    ${list.map(l => { const s = svcById(l.service); return `<tr><td class="nowrap small">${fmtDate(l.at)}</td><td><b>${esc(l.name)}</b>${l.source === 'chat' ? ` <span class="pill ai">${icon('spark', 12)} AI</span>` : ''}${l.leadStatus ? ` <span class="pill ls-${esc(l.leadStatus)}">${esc(l.leadStatus)}</span>` : ''}${l.company ? `<div class="small muted">${esc(l.company)}</div>` : ''}</td>${short ? '' : `<td class="small"><span class="ltr">${esc(l.phone || '—')}</span><div class="muted ltr">${esc(l.email)}</div></td>`}<td>${s ? esc(s.name) : l.service === 'other' ? L('أخرى', 'Other') : '—'}${+l.value ? `<div class="small price">${esc(money(l.value))}</div>` : ''}</td>
      <td><select class="input sm st-${esc(l.status)}" onchange="leadSet('${esc(l.id)}','status',this.value)">${LEAD_ST.map(x => `<option value="${x[0]}" ${l.status === x[0] ? 'selected' : ''}>${L(x[1], x[2])}</option>`).join('')}</select></td>
      <td class="nowrap"><button class="btn sm ghost" onclick="leadView('${esc(l.id)}')">${icon('eye', 16)} ${L('عرض', 'View')}</button></td></tr>`; }).join('')}</tbody></table></div>`;
}
function AD_leads() {
  if (!can('leads')) return noAccess();
  const q = LF.q.toLowerCase();
  const list = D.leads.filter(l => (LF.st === 'all' || l.status === LF.st) && (!q || [l.name, l.company, l.email, l.phone, l.msg].join(' ').toLowerCase().includes(q))).sort((a, b) => b.at.localeCompare(a.at));
  const pipe = D.leads.filter(l => ['contacted', 'proposal'].includes(l.status)).reduce((a, l) => a + (+l.value || 0), 0), won = D.leads.filter(l => l.status === 'won').reduce((a, l) => a + (+l.value || 0), 0);
  const board = `<div class="board">${LEAD_ST.map(([k, ar, en]) => { const col = list.filter(l => l.status === k); return `<div class="col"><div class="col-h"><b>${L(ar, en)}</b><span class="num">${col.length}</span></div>${col.map(l => `<button class="kc" onclick="leadView('${esc(l.id)}')"><b>${esc(l.name)}</b><span class="small muted">${esc(l.company || (svcById(l.service) || {}).name || '')}</span>${+l.value ? `<span class="small price">${esc(money(l.value))}</span>` : ''}<span class="tiny muted">${fmtDate(l.at)}</span></button>`).join('') || `<div class="tiny muted center">—</div>`}</div>`; }).join('')}</div>`;
  return `<div class="tiles s3"><div class="tile"><small>${L('طلبات جديدة', 'New leads')}</small><b class="num">${D.leads.filter(l => l.status === 'new').length}</b></div><div class="tile"><small>${L('قيمة الفرص المفتوحة', 'Open pipeline value')}</small><b class="num">${esc(money(pipe))}</b></div><div class="tile"><small>${L('قيمة التعاقدات', 'Won value')}</small><b class="num">${esc(money(won))}</b></div></div>
    <div class="row between tb"><div class="chips">${[['all', L('الكل', 'All')]].concat(LEAD_ST.map(x => [x[0], L(x[1], x[2])])).map(([k, t]) => `<button class="chip ${LF.st === k ? 'on' : ''}" onclick="LF.st='${k}';render()">${t} <span class="num">${k === 'all' ? D.leads.length : D.leads.filter(l => l.status === k).length}</span></button>`).join('')}</div>
    <div class="row"><input class="input" type="search" placeholder="${L('بحث…', 'Search…')}" value="${esc(LF.q)}" onchange="LF.q=this.value;render()"><button class="btn ghost" onclick="LF.board=!LF.board;render()">${icon(LF.board ? 'list' : 'layers', 16)} ${LF.board ? L('جدول', 'Table') : L('لوحة المراحل', 'Board')}</button><button class="btn ghost" onclick="toCSV('leads')">${icon('copy', 16)} CSV</button>${IS_LIVE ? `<button class="btn ghost" onclick="liveLoadPrivate().then(render)">${L('تحديث', 'Refresh')}</button>` : ''}</div></div>
    ${LF.board ? board : card('', list.length ? leadsTable(list) : `<div class="empty">${icon('inbox', 28)}<div>${L('مفيش طلبات هنا', 'No leads here')}</div></div>`)}
    <p class="small muted">${L('الطلبات بتوصل من نموذج "تواصل معنا". الحالة والقيمة والملاحظات بتتحفظ فوراً. قيمة "تم التعاقد" بتتحسب في المبيعات.', 'Leads come from the contact form. Status, value and notes save instantly. “Won” value counts as sales.')}</p>`;
}
function leadView(id) {
  const l = D.leads.find(x => x.id === id); if (!l) return; const s = svcById(l.service);
  const msg = L('مرحباً ', 'Hi ') + l.name + L('، معاك فريق NEXORA 360 بخصوص طلبك.', ', this is the NEXORA 360 team about your request.');
  const ph = String(l.phone || '').replace(/\D/g, '').replace(/^0(5)/, '966$1');
  modal(l.name, `<dl class="dl"><dt>${L('التاريخ', 'Date')}</dt><dd>${fmtDT(l.at)}</dd><dt>${L('الشركة', 'Company')}</dt><dd>${esc(l.company || '—')}</dd>
    <dt>${L('البريد', 'Email')}</dt><dd class="ltr">${esc(l.email)}</dd><dt>${L('الجوال', 'Mobile')}</dt><dd class="ltr">${esc(l.phone || '—')}</dd>
    <dt>${L('الخدمة', 'Service')}</dt><dd>${s ? esc(s.name) : '—'}</dd><dt>${L('الميزانية', 'Budget')}</dt><dd>${esc(budgetName(l.budget || '')) || '—'}</dd></dl>
    <div class="msg">${esc(l.msg).replace(/\n/g, '<br>')}</div>
    ${Array.isArray(l.transcript) && l.transcript.length ? `<details class="tr"><summary>${icon('spark', 16)} ${L('المحادثة مع المساعد الذكي', 'Conversation with the AI assistant')} (${l.transcript.length})</summary><div class="tr-b">${l.transcript.map(m => `<div class="ag-m ${m.role === 'user' ? 'me' : 'bot'}" dir="auto">${esc(m.content).replace(/\n/g, '<br>')}</div>`).join('')}</div></details>` : ''}
    <div class="fg2"><div class="field"><label for="ld_st">${L('الحالة', 'Status')}</label><select class="input" id="ld_st">${LEAD_ST.map(x => `<option value="${x[0]}" ${l.status === x[0] ? 'selected' : ''}>${L(x[1], x[2])}</option>`).join('')}</select></div>
    <div class="field"><label for="ld_val">${L('قيمة الصفقة', 'Deal value')} (${curLabel()})</label><input class="input ltr" id="ld_val" type="number" min="0" step="1" value="${+l.value || ''}"></div></div>
    <div class="field"><label for="ld_note">${L('ملاحظات داخلية', 'Internal notes')}</label><textarea class="input" id="ld_note" rows="3">${esc(l.note || '')}</textarea></div>
    <div class="row">${l.email ? `<a class="btn sm ghost" href="mailto:${esc(l.email)}?subject=NEXORA%20360">${icon('mail', 16)} ${L('رد بالإيميل', 'Reply by email')}</a>` : ''}${ph.length > 8 ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/${ph}?text=${encodeURIComponent(msg)}">${bicon('whatsapp', 16)} ${L('واتساب', 'WhatsApp')}</a><a class="btn sm ghost" href="tel:${esc(l.phone)}">${icon('phone', 16)} ${L('اتصال', 'Call')}</a>` : ''}</div>`,
    `<button class="btn bad ghost" onclick="leadDel('${esc(l.id)}')">${icon('trash', 16)} ${L('حذف', 'Delete')}</button><span class="sp"></span><button class="btn" onclick="leadSaveAll('${esc(l.id)}')">${L('حفظ', 'Save')}</button>`, { noFocus: true });
}
async function leadSaveAll(id) { const l = D.leads.find(x => x.id === id); l.status = val('ld_st'); l.value = +val('ld_val') || 0; l.note = val('ld_note'); const ok = await rowSave('leads', id, { status: l.status, value: l.value, note: l.note }); if (ok) logAction('lead', l.name + ' → ' + stName(l.status)); closeModal(); toast(ok ? L('اتحفظ ✓', 'Saved ✓') : L('مقدرناش نحفظ', 'Could not save'), ok ? 'ok' : 'bad'); render(); }
async function leadSet(id, k, v) { const l = D.leads.find(x => x.id === id); if (!l) return; l[k] = v; const ok = await rowSave('leads', id, { [k]: v }); if (ok) logAction('lead', l.name + ' → ' + stName(l.status)); toast(ok ? L('اتحفظ ✓', 'Saved ✓') : L('مقدرناش نحفظ', 'Could not save'), ok ? 'ok' : 'bad'); render(); }
function leadDel(id) { closeModal(); confirmBox(L('حذف الطلب ده نهائياً؟', 'Delete this lead permanently?'), async () => { const l = D.leads.find(x => x.id === id); D.leads = D.leads.filter(x => x.id !== id); if (await rowDelete('leads', id)) logAction('delete', L('حذف طلب: ', 'Deleted lead: ') + (l ? l.name : '')); render(); }, L('حذف', 'Delete')); }
function toCSV(kind) {
  const cols = kind === 'leads' ? ['at', 'name', 'company', 'email', 'phone', 'service', 'budget', 'status', 'value', 'msg', 'note'] : ['at', 'name', 'email', 'phone', 'course', 'amount', 'method', 'status', 'note'];
  const rows = kind === 'leads' ? D.leads : D.orders;
  // الخلايا اللي بتبدأ بـ = + - @ بتتأمّن عشان ماتتنفذش كمعادلات في Excel
  const csv = '﻿' + cols.join(',') + '\n' + rows.map(l => cols.map(c => '"' + String(l[c] ?? '').replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"').join(',')).join('\n');
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'nexora-' + kind + '-' + ymd(new Date()) + '.csv'; a.click(); } catch (e) {}
  copyText(csv.slice(1)); logAction('export', kind + ' CSV');
}

/* ---------------- طلبات الدورات والمدفوعات ---------------- */
const ORD_ST = [['pending', 'مستني الدفع', 'Awaiting payment'], ['paid', 'تم الدفع', 'Paid'], ['cancelled', 'ملغي', 'Cancelled'], ['refunded', 'مسترد', 'Refunded']];
const ordSt = s => { const x = ORD_ST.find(a => a[0] === s); return x ? L(x[1], x[2]) : s; };
const pmName = id => { const m = (D.payMethods || []).find(x => x.id === id); return m ? tx(m.t) : (id || '—'); };
const OF = { st: 'all', q: '' };
function ordersTable(list, short) {
  return `<div class="scroll"><table class="tbl stack"><thead><tr><th>${L('التاريخ', 'Date')}</th><th>${L('العميل', 'Customer')}</th><th>${L('الدورة', 'Course')}</th><th>${L('المبلغ', 'Amount')}</th>${short ? '' : `<th>${L('الدفع', 'Payment')}</th>`}<th>${L('الحالة', 'Status')}</th><th></th></tr></thead><tbody>
  ${list.map(o => `<tr><td class="nowrap small">${fmtDate(o.at)}</td><td><b>${esc(o.name)}</b><div class="small muted ltr">${esc(o.phone)}</div></td><td>${esc(o.course)}</td><td class="nowrap"><b>${esc(money(o.amount))}</b></td>${short ? '' : `<td class="small">${esc(pmName(o.method))}</td>`}
    <td><span class="pill st-${esc(o.status)}">${ordSt(o.status)}</span></td><td class="nowrap"><button class="btn sm ghost" onclick="orderView('${esc(o.id)}')">${icon('eye', 16)} ${L('عرض', 'View')}</button></td></tr>`).join('')}</tbody></table></div>`;
}
function AD_orders() {
  if (!can('orders')) return noAccess();
  const q = OF.q.toLowerCase(), O = D.orders || [];
  const list = O.filter(o => (OF.st === 'all' || o.status === OF.st) && (!q || [o.name, o.email, o.phone, o.course].join(' ').toLowerCase().includes(q))).sort((a, b) => b.at.localeCompare(a.at));
  const sum = s => O.filter(o => o.status === s).reduce((a, o) => a + (+o.amount || 0), 0);
  return `<div class="tiles s3"><div class="tile"><small>${L('مستني الدفع', 'Awaiting payment')}</small><b class="num">${O.filter(o => o.status === 'pending').length}</b><span class="small muted">${esc(money(sum('pending')))}</span></div><div class="tile"><small>${L('إجمالي المحصّل', 'Total collected')}</small><b class="num">${esc(money(sum('paid')))}</b></div><div class="tile"><small>${L('مسترد', 'Refunded')}</small><b class="num">${esc(money(sum('refunded')))}</b></div></div>
    <div class="row between tb"><div class="chips">${[['all', L('الكل', 'All')]].concat(ORD_ST.map(x => [x[0], L(x[1], x[2])])).map(([k, t]) => `<button class="chip ${OF.st === k ? 'on' : ''}" onclick="OF.st='${k}';render()">${t} <span class="num">${k === 'all' ? O.length : O.filter(o => o.status === k).length}</span></button>`).join('')}</div>
    <div class="row"><input class="input" type="search" placeholder="${L('بحث…', 'Search…')}" value="${esc(OF.q)}" onchange="OF.q=this.value;render()"><button class="btn ghost" onclick="toCSV('orders')">${icon('copy', 16)} CSV</button></div></div>
    ${card('', list.length ? ordersTable(list) : `<div class="empty">${icon('cap', 28)}<div>${L('مفيش طلبات هنا', 'No orders here')}</div></div>`)}
    <p class="small muted">${L('الطلب بيتسجل لما حد يضغط "اشترك الآن" في صفحة دورة ليها سعر. بعد ما تتأكد من التحويل اضغط "تأكيد الدفع".', 'An order is created when someone clicks “Enrol now” on a priced course. After verifying the transfer, click “Confirm payment”.')}</p>`;
}
function orderView(id) {
  const o = D.orders.find(x => x.id === id); if (!o) return;
  const ph = String(o.phone || '').replace(/\D/g, '').replace(/^0(5)/, '966$1');
  const msg = L('مرحباً ', 'Hi ') + o.name + L('، تم تأكيد اشتراكك في دورة ', ', your enrolment is confirmed in ') + o.course + ' ✓';
  modal(o.name + ' · ' + o.course, `<dl class="dl"><dt>${L('التاريخ', 'Date')}</dt><dd>${fmtDT(o.at)}</dd><dt>${L('المبلغ', 'Amount')}</dt><dd>${esc(money(o.amount))}</dd><dt>${L('طريقة الدفع', 'Method')}</dt><dd>${esc(pmName(o.method))}</dd><dt>${L('البريد', 'Email')}</dt><dd class="ltr">${esc(o.email)}</dd><dt>${L('الجوال', 'Mobile')}</dt><dd class="ltr">${esc(o.phone)}</dd><dt>${L('الحالة', 'Status')}</dt><dd><span class="pill st-${esc(o.status)}">${ordSt(o.status)}</span></dd></dl>
    <div class="field"><label for="or_note">${L('ملاحظات (رقم التحويل مثلاً)', 'Notes (e.g. transfer reference)')}</label><textarea class="input" id="or_note" rows="2">${esc(o.note || '')}</textarea></div>
    <div class="row">${ph.length > 8 ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/${ph}?text=${encodeURIComponent(msg)}">${bicon('whatsapp', 16)} ${L('واتساب', 'WhatsApp')}</a>` : ''}<a class="btn sm ghost" href="mailto:${esc(o.email)}?subject=${encodeURIComponent('NEXORA Academy – ' + o.course)}">${icon('mail', 16)} ${L('إيميل', 'Email')}</a></div>`,
    `${o.status !== 'paid' ? `<button class="btn" onclick="orderSet('${esc(o.id)}','paid')">${icon('check', 16)} ${L('تأكيد الدفع', 'Confirm payment')}</button>` : `<button class="btn ghost" onclick="orderSet('${esc(o.id)}','refunded')">${L('تسجيل استرداد', 'Mark refunded')}</button>`}
     ${o.status === 'pending' ? `<button class="btn ghost" onclick="orderSet('${esc(o.id)}','cancelled')">${L('إلغاء الطلب', 'Cancel order')}</button>` : ''}<span class="sp"></span><button class="btn ghost" onclick="orderSet('${esc(o.id)}',null)">${L('حفظ الملاحظة', 'Save note')}</button>`, { noFocus: true });
}
async function orderSet(id, st) { const o = D.orders.find(x => x.id === id); o.note = val('or_note'); if (st) o.status = st; const ok = await rowSave('orders', id, { status: o.status, note: o.note }); if (ok) logAction('order', o.name + ' · ' + o.course + ' → ' + ordSt(o.status)); closeModal(); toast(ok ? L('اتحفظ ✓', 'Saved ✓') : L('مقدرناش نحفظ', 'Could not save'), ok ? 'ok' : 'bad'); render(); }

/* ---------------- المالية ---------------- */
function AD_finance() {
  if (!can('finance')) return noAccess();
  const months = Array.from({ length: 12 }, (_, i) => monthKey(i - 11)), st = months.map(k => [k, monthStats(k)]), mx = Math.max(1, ...st.map(x => x[1].sales));
  const paid = (D.orders || []).filter(o => o.status === 'paid'), byC = {}, byM = {};
  paid.forEach(o => { byC[o.course] = (byC[o.course] || 0) + (+o.amount || 0); byM[o.method] = (byM[o.method] || 0) + (+o.amount || 0); });
  const won = D.leads.filter(l => l.status === 'won'), byS = {}; won.forEach(l => { const n = (svcById(l.service) || {}).name || L('أخرى', 'Other'); byS[n] = (byS[n] || 0) + (+l.value || 0); });
  const rows = (o) => { const e = Object.entries(o).sort((a, b) => b[1] - a[1]), m = Math.max(1, ...e.map(x => x[1])); return e.length ? e.map(([k, v]) => `<div class="hb"><span>${esc(k)}</span><div><i style="width:${v / m * 100}%"></i></div><b class="num">${esc(money(v))}</b></div>`).join('') : `<div class="empty">${L('لسه مفيش بيانات', 'No data yet')}</div>`; };
  const yr = st.reduce((a, [, s]) => a + s.sales, 0);
  return `<div class="tiles"><div class="tile"><small>${L('مبيعات آخر 12 شهر', 'Sales – last 12 months')}</small><b class="num">${esc(money(yr))}</b></div><div class="tile"><small>${L('من الدورات', 'From courses')}</small><b class="num">${esc(money(st.reduce((a, [, s]) => a + s.paid, 0)))}</b></div><div class="tile"><small>${L('من تعاقدات الخدمات', 'From service deals')}</small><b class="num">${esc(money(st.reduce((a, [, s]) => a + s.won, 0)))}</b></div><div class="tile"><small>${L('من فحص المواقع', 'From website checks')}</small><b class="num">${esc(money(st.reduce((a, [, s]) => a + s.checks, 0)))}</b></div></div>
    ${card(L('المبيعات الشهرية', 'Monthly sales'), `<div class="mbars">${st.map(([k, s]) => `<div title="${monthName(k)}: ${money(s.sales)}"><div class="stk" style="height:${Math.max(1, s.sales / mx * 100)}%"><i class="a" style="flex:${s.paid || 0}"></i><i class="b" style="flex:${s.won || 0}"></i><i class="c" style="flex:${s.checks || 0}"></i></div><span>${new Date(k + '-01T12:00:00').toLocaleDateString(LANG === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', { month: 'short' })}</span></div>`).join('')}</div><div class="legend"><span><i class="a"></i>${L('الدورات', 'Courses')}</span><span><i class="b"></i>${L('تعاقدات الخدمات', 'Service deals')}</span><span><i class="c"></i>${L('فحص المواقع', 'Website checks')}</span></div>`)}
    <div class="ov-g2">${card(L('حسب الدورة', 'By course'), rows(byC))}${card(L('حسب الخدمة (التعاقدات)', 'By service (deals)'), rows(byS))}</div>
    ${card(L('حسب طريقة الدفع', 'By payment method'), rows(Object.fromEntries(Object.entries(byM).map(([k, v]) => [pmName(k), v]))))}`;
}

/* ---------------- العملاء ---------------- */
function AD_clients() {
  if (!can('clients')) return noAccess();
  const C = D.clients;
  return `<div class="row between tb"><p class="muted">${L('العملاء بيظهروا في قسم "عملاؤنا" في الصفحة الرئيسية وفي صفحة العملاء. القسم بيستخبى لو مفيش عملاء.', 'Clients appear in the homepage “Our clients” section and on the clients page. The section hides when empty.')}</p><button class="btn" onclick="D.clients.push({id:uid('cl'),name:'',logo:'',url:'',on:true,sector:T2('',''),d:T2('','')});save();render()">${icon('plus', 16)} ${L('عميل جديد', 'New client')}</button></div>`
    + (C.length ? C.map((c, i) => card(esc(c.name || L('عميل جديد', 'New client')), `<div class="fg2">${one(L('اسم العميل / الشركة', 'Client / company name'), `clients.${i}.name`)}${one(L('رابط موقعه (اختياري)', 'Website (optional)'), `clients.${i}.url`, { ltr: 1, ph: 'https://' })}</div>
      ${imgField(`clients.${i}.logo`, L('اللوجو', 'Logo'), { w: 600, h: 300, logo: 1, hint: L('يفضّل PNG بخلفية شفافة', 'Transparent PNG preferred') })}${bi(L('القطاع', 'Sector'), `clients.${i}.sector`)}${bi(L('وصف المشروع', 'Project description'), `clients.${i}.d`, { area: 1, rows: 2 })}`,
      `<div class="row">${sw(`clients.${i}.on`, L('ظاهر', 'Visible'))}<button class="iconbtn" onclick="moveIn('clients',${i},-1)">${icon('up', 16)}</button><button class="iconbtn" onclick="moveIn('clients',${i},1)">${icon('down', 16)}</button><button class="iconbtn bad" onclick="delIn('clients',${i},'${esc(c.name).replace(/'/g, '')}')">${icon('trash', 16)}</button></div>`)).join('')
      : card('', `<div class="empty">${icon('users', 28)}<div>${L('لسه مفيش عملاء – اضغط "عميل جديد"', 'No clients yet – click “New client”')}</div></div>`));
}

/* ---------------- الدورات ---------------- */
function AD_courses() {
  if (!can('content')) return noAccess();
  return `<div class="row between tb">${sw('settings.academyOn', L('إظهار قسم الأكاديمية في الموقع', 'Show the Academy section on the site'))}<button class="btn" onclick="courseEdit()">${icon('plus', 16)} ${L('دورة جديدة', 'New course')}</button></div>
    <div class="clist">${D.courses.map((c, i) => `<div class="citem ${c.on ? '' : 'off'}"><div class="cthumb">${courseCover(c)}</div><div class="cinfo"><b>${esc(tx(c.t))}</b><span class="small muted">${typeName(c.type)}${priceOf(c) ? ' · ' + esc(priceOf(c)) : ' · ' + L('من غير سعر', 'no price')}${tx(c.dur) ? ' · ' + esc(tx(c.dur)) : ''}</span></div>
      <div class="cact">${sw('courses.' + i + '.on')}<button class="iconbtn" onclick="moveIn('courses',${i},-1)" aria-label="${L('لفوق', 'Up')}">${icon('up', 16)}</button><button class="iconbtn" onclick="moveIn('courses',${i},1)" aria-label="${L('لتحت', 'Down')}">${icon('down', 16)}</button>
      <button class="iconbtn" onclick="courseEdit('${esc(c.id)}')" aria-label="${L('تعديل', 'Edit')}">${icon('edit', 16)}</button><button class="iconbtn bad" onclick="delIn('courses',${i},'${esc(tx(c.t)).replace(/'/g, '')}')" aria-label="${L('حذف', 'Delete')}">${icon('trash', 16)}</button></div></div>`).join('') || `<div class="empty">${L('لسه مفيش دورات', 'No courses yet')}</div>`}</div>
    <p class="small muted">${L('الترتيب هنا هو ترتيب "الموصى به" في الموقع. الدورة اللي ليها سعر بيظهر فيها زرار "اشترك الآن" وبتوصلك في "طلبات الدورات".', 'This order is the site’s “Recommended” order. Priced courses show “Enrol now” and arrive in “Course orders”.')}</p>`;
}
let CE = null;
function courseEdit(id) {
  const ex = D.courses.find(c => c.id === id);
  CE = ex ? JSON.parse(JSON.stringify(ex)) : { id: uid('c'), type: 'course', ic: 'book', on: true, rank: D.courses.length + 1, created: new Date().toISOString(), hue: 210, img: '', amount: '', price: '', link: '', t: T2('', ''), d: T2('', ''), level: T2('', ''), dur: T2('', ''), learn: [] };
  const f = (k, l, area) => `<${area ? 'textarea rows="3"' : 'input'} class="input" id="ce_${k}_${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" placeholder="${l === 'ar' ? 'عربي' : 'English'}" ${area ? `>${qv(CE[k][l])}</textarea>` : `value="${qv(CE[k][l])}">`}`;
  const pair = (lab, k, area) => `<div class="field"><label>${lab}</label><div class="bi"><div><span class="lt">AR</span>${f(k, 'ar', area)}</div><div><span class="lt">EN</span>${f(k, 'en', area)}</div></div></div>`;
  const ln = l => `<textarea class="input" id="ce_learn_${l}" rows="4" dir="${l === 'ar' ? 'rtl' : 'ltr'}">${qv(CE.learn.map(x => x[l]).join('\n'))}</textarea>`;
  modal(ex ? L('تعديل دورة', 'Edit course') : L('دورة جديدة', 'New course'), `<div class="ce-g"><div><div id="ce_cv">${courseCover(CE, true)}</div>
      <div class="row"><button class="btn sm" onclick="ceUpload()">${icon('img', 16)} ${L('رفع صورة', 'Upload image')}</button><button class="btn sm ghost" onclick="CE.img='';$('#ce_img').value='';ceRe()">${L('شيل الصورة', 'Remove image')}</button></div>
      ${imgSize(1280, 720)}
      <div class="field" style="margin-top:10px"><label for="ce_img">${L('أو رابط صورة', 'Or image link')}</label><input class="input ltr sm" id="ce_img" value="${qv(String(CE.img).startsWith('data:') ? '' : CE.img)}" placeholder="https://" onchange="CE.img=safeUrl(this.value)?this.value:'';ceRe()"></div>
      <p class="tiny muted">${L('مقاس مقترح 1280×720. من غير صورة بيظهر غلاف تلقائي بالأيقونة واللون.', 'Suggested 1280×720. Without an image an automatic cover is shown.')}</p>
      <div class="fg2"><div class="field"><label for="ce_ic">${L('الأيقونة', 'Icon')}</label><select class="input" id="ce_ic" onchange="CE.ic=this.value;ceRe()">${SERVICE_ICONS.concat(['book', 'data', 'trend']).map(n => `<option ${CE.ic === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="field"><label for="ce_hue">${L('لون الغلاف', 'Cover colour')}</label><input id="ce_hue" type="range" min="160" max="320" value="${+CE.hue || 210}" oninput="CE.hue=+this.value;ceRe()"></div></div></div>
    <div><div class="fg2"><div class="field"><label for="ce_type">${L('النوع', 'Type')}</label><select class="input" id="ce_type">${COURSE_TYPES.map(c => `<option value="${c[0]}" ${CE.type === c[0] ? 'selected' : ''}>${L(c[1], c[2])}</option>`).join('')}</select></div>
      <div class="field"><label for="ce_amount">${L('السعر', 'Price')} (${curLabel()}) <span class="tiny muted">${L('فاضي = تواصل معنا', 'empty = contact us')}</span></label><input class="input ltr" id="ce_amount" type="number" min="0" step="1" value="${+CE.amount || ''}"></div></div>
      ${pair(L('اسم الدورة', 'Title'), 't')}${pair(L('وصف قصير', 'Short description'), 'd', 1)}${pair(L('المستوى', 'Level'), 'level')}${pair(L('المدة', 'Duration'), 'dur')}
      <div class="field"><label>${L('هتتعلم إيه', 'What you’ll learn')} <span class="tiny muted">${L('كل سطر نقطة', 'One point per line')}</span></label><div class="bi"><div><span class="lt">AR</span>${ln('ar')}</div><div><span class="lt">EN</span>${ln('en')}</div></div></div>
      <div class="field"><label for="ce_link">${L('رابط تسجيل خارجي', 'External enrolment link')} <span class="tiny muted">${L('اختياري – لو موجود بيستخدم بدل طلب الاشتراك', 'optional – replaces the built-in order form')}</span></label><input class="input ltr" id="ce_link" value="${qv(CE.link)}" placeholder="https://"></div></div></div>`,
    `<button class="btn ghost" onclick="closeModal()">${L('إلغاء', 'Cancel')}</button><button class="btn" onclick="courseSave(${ex ? 1 : 0})">${icon('check', 16)} ${L('تم', 'Done')}</button>`, { wide: true, noFocus: true });
}
function ceRe() { const el = $('#ce_cv'); if (el) el.innerHTML = courseCover(CE, true); }
function ceUpload() {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/png,image/jpeg,image/webp,image/gif';
  i.onchange = async () => { const f = i.files[0]; if (!f) return; toast(L('جاري رفع الصورة…', 'Uploading…')); try { CE.img = await uploadMedia(f, 1280, 720); $('#ce_img').value = CE.img.startsWith('data:') ? '' : CE.img; ceRe(); } catch (e) { toast(uploadErr(e), 'bad'); } };
  i.click();
}
function courseSave(isEdit) {
  ['t', 'd', 'level', 'dur'].forEach(k => CE[k] = { ar: val(`ce_${k}_ar`), en: val(`ce_${k}_en`) });
  if (!CE.t.ar && !CE.t.en) return toast(L('اكتب اسم الدورة', 'Enter a title'), 'bad');
  const la = val('ce_learn_ar').split('\n').map(s => s.trim()), le = val('ce_learn_en').split('\n').map(s => s.trim());
  CE.learn = Array.from({ length: Math.max(la.length, le.length) }, (_, i) => ({ ar: la[i] || '', en: le[i] || '' })).filter(x => x.ar || x.en);
  CE.type = val('ce_type'); CE.amount = +val('ce_amount') > 0 ? +val('ce_amount') : ''; CE.link = safeUrl(val('ce_link')) ? val('ce_link') : '';
  if (isEdit) { const i = D.courses.findIndex(c => c.id === CE.id); D.courses[i] = CE; } else D.courses.push(CE);
  closeModal(); save(); render();
}

/* ---------------- الخدمات ---------------- */
function AD_services() {
  if (!can('content')) return noAccess();
  return D.services.map((s, i) => card(`<span class="svc-ic sm">${icon(s.ic, 18)}</span> ${esc(s.name)}`, `${imgField(`services.${i}.img`, L('صورة الكارت', 'Card image'), { w: 1200, h: 800 })}<div class="fg2">${one(L('الاسم (بالإنجليزي)', 'Name'), `services.${i}.name`, { ltr: 1 })}<div class="field"><label>${L('الأيقونة', 'Icon')}</label>${icoSel(`services.${i}.ic`)}</div></div>
    ${bi(L('العنوان الفرعي', 'Subtitle'), `services.${i}.t`)}${bi(L('الوصف', 'Description'), `services.${i}.d`, { area: 1 })}${biLines(L('الخدمات التفصيلية', 'Service items'), `services.${i}.items`)}`,
    `<div class="row">${sw(`services.${i}.on`, L('ظاهرة', 'Visible'))}<button class="iconbtn" onclick="moveIn('services',${i},-1)">${icon('up', 16)}</button><button class="iconbtn" onclick="moveIn('services',${i},1)">${icon('down', 16)}</button></div>`)).join('');
}

/* ---------------- المنهجية ---------------- */
function AD_method() {
  if (!can('content')) return noAccess();
  return `<div class="row between tb"><div style="max-width:320px">${one(L('مدة عرض كل مرحلة في الدائرة (ثانية)', 'Seconds per stage on the ring'), 'settings.ringSec', { type: 'number', min: 0.5, step: 0.5 })}</div><button class="btn" onclick="D.steps.push({id:uid('st'),en:'New stage',t:T2('مرحلة جديدة','New stage'),d:T2('',''),out:T2('','')});save();render()">${icon('plus', 16)} ${L('مرحلة', 'Stage')}</button></div>`
    + D.steps.map((s, i) => card(`<span class="num">${i + 1}</span> · ${esc(tx(s.t))}`, `${one(L('الاسم بالإنجليزي (بيظهر في الدائرة)', 'English name (shown on the ring)'), `steps.${i}.en`, { ltr: 1 })}${bi(L('الاسم', 'Name'), `steps.${i}.t`)}${bi(L('الوصف', 'Description'), `steps.${i}.d`, { area: 1, rows: 2 })}${bi(L('المُخرج', 'Deliverable'), `steps.${i}.out`)}`,
      `<div class="row"><button class="iconbtn" onclick="moveIn('steps',${i},-1)">${icon('up', 16)}</button><button class="iconbtn" onclick="moveIn('steps',${i},1)">${icon('down', 16)}</button><button class="iconbtn bad" onclick="delIn('steps',${i})">${icon('trash', 16)}</button></div>`)).join('');
}

/* ---------------- واجهة الموقع ---------------- */
function secMove(k, d) { const o = D.home.order, i = o.indexOf(k), j = i + d; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; save(); render(); }
function secToggle(k) { const off = D.home.off; const i = off.indexOf(k); if (i >= 0) off.splice(i, 1); else off.push(k); save(); render(); }
let HE_open = 'hero';
function AD_home() {
  if (!can('content')) return noAccess();
  const name = k => { const s = HOME_SECTIONS.find(x => x[0] === k); return s ? L(s[1], s[2]) : k; };
  const order = card(L('ترتيب الأقسام وإظهارها', 'Section order & visibility'), `<div class="secs">${D.home.order.map((k, i) => `<div class="sec ${D.home.off.includes(k) ? 'off' : ''} ${HE_open === k ? 'on' : ''}"><button class="sec-n" onclick="HE_open='${k}';render()">${i + 1}. ${name(k)}</button>
    <button class="iconbtn" onclick="secMove('${k}',-1)">${icon('up', 16)}</button><button class="iconbtn" onclick="secMove('${k}',1)">${icon('down', 16)}</button><button class="iconbtn" onclick="secToggle('${k}')" title="${L('إظهار / إخفاء', 'Show / hide')}">${icon(D.home.off.includes(k) ? 'eyeoff' : 'eye', 16)}</button></div>`).join('')}</div>
    <p class="tiny muted">${L('في العناوين تقدر تحط كلمة بين &lt;em&gt; و &lt;/em&gt; عشان تتلوّن.', 'In titles, wrap a word in &lt;em&gt;&lt;/em&gt; to colour it.')}</p>
    <button class="btn sm ghost" onclick="confirmBox(L('إرجاع كل نصوص وصور الواجهة للافتراضي؟','Reset all homepage text and images to defaults?'),()=>{D.home=homeDefaults();save();render()})">${L('إرجاع الافتراضي', 'Reset to defaults')}</button>`);
  const k = HE_open, p = 'home.' + k;
  const listEd = (path, fields, addTpl, addLabel) => (getP(path) || []).map((it, i) => `<div class="sub-card"><div class="row between"><b>${i + 1}</b><div class="row"><button class="iconbtn" onclick="moveIn('${path}',${i},-1)">${icon('up', 16)}</button><button class="iconbtn" onclick="moveIn('${path}',${i},1)">${icon('down', 16)}</button><button class="iconbtn bad" onclick="delIn('${path}',${i})">${icon('trash', 16)}</button></div></div>${fields(`${path}.${i}`)}</div>`).join('') + `<button class="btn sm ghost" onclick="getP('${path}').push(${addTpl});save();render()">${icon('plus', 16)} ${addLabel}</button>`;
  const B = {
    hero: () => `<div class="field"><label>${L('شكل البانر', 'Hero visual')}</label><select class="input" data-p="${p}.visual" onchange="setTimeout(render,0)"><option value="photos" ${D.home.hero.visual !== 'globe' ? 'selected' : ''}>${L('صور متغيّرة', 'Rotating photos')}</option><option value="globe" ${D.home.hero.visual === 'globe' ? 'selected' : ''}>${L('الكرة المتحركة', 'Animated globe')}</option></select></div>`
      + (D.home.hero.visual !== 'globe' ? `<p class="small muted">${L('صور البانر (بتتغير كل 5 ثواني) – مقاس مقترح 1600×1200:', 'Hero photos (rotate every 5s) – suggested 1600×1200:')}</p>` + listEd(p + '.slides', q => getP(q + '.anim') ? `<div class="note">${icon('globe', 16)} ${L('اللوجو المتحرك (النجوم بتلف حوالين الحرف)', 'Animated logo (stars orbiting the letter)')}</div>` : imgField(q + '.img', L('الصورة', 'Image'), { w: 1600, h: 1200 }), "{img:''}", L('صورة', 'Photo')) + (D.home.hero.slides.some(x => x.anim) ? '' : ` <button class="btn sm ghost" onclick="D.home.hero.slides.unshift({anim:true,img:''});save();render()">${icon('plus', 16)} ${L('اللوجو المتحرك', 'Animated logo')}</button>`) : '')
      + bi(L('السطر الصغير فوق العنوان', 'Badge'), p + '.badge') + bi(L('العنوان', 'Title'), p + '.title') + bi(L('النص', 'Text'), p + '.text', { area: 1 }) + bi(L('الزرار الأساسي', 'Main button'), p + '.btn') + bi(L('الزرار التاني', 'Second button'), p + '.btn2') + biLines(L('الكلمات تحت الأزرار', 'Words under buttons'), p + '.pills'),
    hub: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub', { area: 1, rows: 2 }) + `<p class="small muted">${L('الكروت وصورها بتتعدل من "الخدمات".', 'Cards and images are edited under “Services”.')}</p>`,
    check: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub', { area: 1, rows: 2 }) + bi(L('الزرار', 'Button'), p + '.btn') + `<p class="small muted">${L('السعر وصفحة الخدمة بيتعدلوا من "خدمة فحص المواقع والأسعار".', 'The price and service page are edited under “Website check & prices”.')}</p>`,
    method: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub', { area: 1, rows: 2 }) + `<p class="small muted">${L('المراحل وسرعة الدائرة بتتعدل من "منهجية 360°".', 'Stages and ring speed are edited under “360° method”.')}</p>`,
    why: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub', { area: 1, rows: 2 }) + listEd(p + '.items', q => imgField(q + '.img', L('الصورة', 'Image'), { w: 900, h: 700 }) + `<div class="field" style="max-width:200px"><label>${L('الأيقونة', 'Icon')}</label>${icoSel(q + '.ic')}</div>` + bi(L('العنوان', 'Title'), q + '.t') + bi(L('الوصف', 'Text'), q + '.d', { area: 1, rows: 2 }), "{ic:'spark',img:'',t:T2('',''),d:T2('','')}", L('ميزة', 'Item')),
    clients: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub') + `<p class="small muted">${L('العملاء نفسهم بيتضافوا من "العملاء".', 'Clients are added under “Clients”.')}</p>`,
    academy: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub', { area: 1, rows: 2 }) + `<p class="small muted">${L('الدورات بتتعدل من "الأكاديمية والدورات".', 'Courses are edited under “Academy & courses”.')}</p>`,
    markets: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub') + listEd(p + '.items', q => imgField(q + '.img', L('الصورة', 'Image'), { w: 900, h: 700 }) + bi(L('اسم القطاع', 'Sector name'), q + '.t'), "{t:T2('',''),img:''}", L('قطاع', 'Sector')),
    faq: () => bi(L('العنوان', 'Title'), p + '.title') + listEd(p + '.items', q => bi(L('السؤال', 'Question'), q + '.q') + bi(L('الإجابة', 'Answer'), q + '.a', { area: 1, rows: 2 }), "{q:T2('',''),a:T2('','')}", L('سؤال', 'Question')),
    cta: () => imgField(p + '.img', L('صورة الخلفية', 'Background image'), { w: 1800, h: 900 }) + bi(L('العنوان', 'Title'), p + '.title') + bi(L('النص', 'Text'), p + '.text') + bi(L('الزرار', 'Button'), p + '.btn'),
    contact: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub') + `<p class="small muted">${L('البريد والواتساب بيتعدلوا من "التواصل والسوشيال". خانات البريد والجوال إجبارية في النموذج.', 'Email and WhatsApp are edited under “Contact & social”. Email and mobile are required in the form.')}</p>`,
  };
  return `<div class="he-g">${order}${card(name(k), (B[k] || (() => ''))())}</div>`;
}

/* ---------------- الصفحات ---------------- */
let PG_i = 0;
function AD_pages() {
  if (!can('content')) return noAccess();
  const i = Math.min(PG_i, D.pages.length - 1);
  return `<div class="chips tb">${D.pages.map((p, k) => `<button class="chip ${k === i ? 'on' : ''}" onclick="PG_i=${k};render()">${esc(tx(p.t))}</button>`).join('')}</div>`
    + card(esc(tx(D.pages[i].t)), `${bi(L('العنوان', 'Title'), `pages.${i}.t`)}${bi(L('المحتوى', 'Content'), `pages.${i}.body`, { area: 1, rows: 12, hint: L('سطر فاضي = فقرة جديدة', 'Blank line = new paragraph') })}`, `<a class="btn sm ghost" href="./#page-${esc(D.pages[i].slug)}" target="_blank" rel="noopener">${icon('ext', 16)} ${L('عرض', 'View')}</a>`);
}

/* ---------------- التواصل والسوشيال ---------------- */
function AD_contact() {
  if (!can('settings')) return noAccess();
  return card(L('بيانات التواصل', 'Contact details'), `${sw('settings.waOn', L('إظهار زرار واتساب العائم في الموقع', 'Show the floating WhatsApp button'))}<div class="fg2">${one(L('البريد', 'Email'), 'settings.email', { ltr: 1, type: 'email' })}${one(L('رقم الواتساب', 'WhatsApp number'), 'settings.whatsapp', { ltr: 1, hint: L('بكود الدولة، مثلاً 966512345678', 'with country code, e.g. 966512345678') })}${one(L('رقم الهاتف (اختياري)', 'Phone (optional)'), 'settings.phone', { ltr: 1 })}</div>
    ${bi(L('العنوان', 'Address'), 'settings.address')}${bi(L('مواعيد العمل', 'Working hours'), 'settings.hours')}`)
    + card(L('روابط السوشيال', 'Social links'), `<div class="fg2">${SOCIALS.map(([k, n]) => `<div class="field"><label>${bicon(k, 16)} ${n}</label><input class="input ltr" data-p="settings.social.${k}" value="${qv(D.settings.social[k])}" placeholder="https://"></div>`).join('')}</div><p class="tiny muted">${L('الرابط الفاضي مش بيظهر في الموقع.', 'Empty links are hidden on the site.')}</p>`);
}

/* ---------------- الدفع والعملة ---------------- */
function AD_payments() {
  if (!can('settings')) return noAccess();
  return card(L('العملة', 'Currency'), `<div class="fg2">${one(L('كود العملة', 'Currency code'), 'settings.currency.code', { ltr: 1, ph: 'SAR' })}<div></div>${one(L('الرمز بالعربي', 'Arabic symbol'), 'settings.currency.ar', { ph: 'ر.س' })}${one(L('الرمز بالإنجليزي', 'English symbol'), 'settings.currency.en', { ltr: 1, ph: 'SAR' })}</div>`)
    + `<div class="row between tb"><h3>${L('طرق الدفع (للدورات وفحص المواقع)', 'Payment methods (courses & website checks)')}</h3><button class="btn" onclick="D.payMethods.push({id:uid('pm'),on:true,t:T2('',''),details:T2('',''),link:''});save();render()">${icon('plus', 16)} ${L('طريقة دفع', 'Method')}</button></div>`
    + D.payMethods.map((m, i) => card(esc(tx(m.t) || L('طريقة جديدة', 'New method')), `${bi(L('الاسم', 'Name'), `payMethods.${i}.t`)}${bi(L('التفاصيل اللي بتظهر للعميل بعد الطلب', 'Details shown to the customer after ordering'), `payMethods.${i}.details`, { area: 1, rows: 4, hint: L('مثلاً رقم الآيبان أو رقم المحفظة', 'e.g. IBAN or wallet number') })}${one(L('رابط دفع (اختياري)', 'Payment link (optional)'), `payMethods.${i}.link`, { ltr: 1, ph: 'https://' })}`,
      `<div class="row">${sw(`payMethods.${i}.on`, L('مفعّلة', 'Enabled'))}<button class="iconbtn bad" onclick="delIn('payMethods',${i})">${icon('trash', 16)}</button></div>`)).join('')
    + `<p class="small muted">${L('للأمان: الموقع مش بيستقبل بيانات بطاقات. الدفع الإلكتروني بيتم من رابط بوابة دفع خارجية (مثل Moyasar أو Tap أو PayTabs).', 'For security the site never takes card details. Online payments go through an external gateway link (e.g. Moyasar, Tap, PayTabs).')}</p>`;
}

/* ---------------- المساعد الذكي ---------------- */
function AD_agent() {
  if (!can('settings')) return noAccess();
  const repo = 'https://github.com/engaasal-code/nexora-360/blob/main/AGENT.md';
  return card(L('المساعد الذكي على الموقع (Nexora Assistant)', 'Website AI assistant (Nexora Assistant)'), `${sw('settings.agentOn', L('تشغيل المساعد الذكي في الموقع', 'Turn on the AI assistant on the site'))}
      <p class="small muted">${IS_LIVE ? L('شغّله بعد ما تخلّص خطوات الإعداد (مفتاح Gemini المجاني + نشر الـ Function). لو اتشغّل من غير إعداد، الزائر هيشوف رسالة إن المساعد مش متاح ومعاها واتساب والإيميل.', 'Turn it on after finishing setup (free Gemini key + deploying the function). If on without setup, visitors see an “unavailable” message with WhatsApp and email.') : L('المساعد بيشتغل في النسخة الحقيقية بس.', 'The assistant works in the live version only.')}</p>
      <a class="btn sm ghost" href="${repo}" target="_blank" rel="noopener">${icon('book', 16)} ${L('خطوات الإعداد (AGENT.md)', 'Setup steps (AGENT.md)')}</a>`)
    + card(L('معلومات المساعد', 'Assistant knowledge'), `${bi(L('مدة الرد على العميل', 'Team response time'), 'settings.agentResponseTime', { hint: L('مثلاً 24 ساعة', 'e.g. 24 hours') })}
      ${bi(L('معلومات إضافية (باقات، عروض، مشاريع سابقة حقيقية…)', 'Extra information (packages, offers, real past projects…)'), 'settings.agentExtra', { area: 1, rows: 6, hint: L('المساعد بيستخدمها في الرد – متكتبش أسعار لو مش عايزه يقولها', 'The assistant uses this in replies – omit prices you do not want shared') })}
      <p class="small muted">${L('الخدمات والدورات وبيانات التواصل بيقراها المساعد تلقائياً من محتوى الموقع، فأي تعديل تحفظه بيوصله على طول.', 'Services, courses and contact details are read automatically from the site content, so any saved change reaches it immediately.')}</p>`)
    + card(L('الأمان والتكلفة (مجاني)', 'Security & cost (free)'), `<ul class="sec-l"><li>${icon('check', 16)} ${L('مفتاح الذكاء الاصطناعي محفوظ على السيرفر بس – مش موجود في ملفات الموقع', 'The AI key lives on the server only – never in site files')}</li><li>${icon('check', 16)} ${L('شغال بس من دومين الموقع', 'Works only from the site’s domain')}</li><li>${icon('check', 16)} ${L('مجاني: Gemini من Google، ولو وصل للحد بيتحول لـ Groq المجاني تلقائياً – مفيش أي خصم فلوس', 'Free: Google Gemini, automatically falling back to free Groq at the limit – never charges')}</li><li>${icon('check', 16)} ${L('حد أقصى 80 رسالة لكل زائر في اليوم و1500 للموقع كله', 'Max 80 messages per visitor per day and 1500 site-wide')}</li><li>${icon('check', 16)} ${L('العملاء اللي بيسيبوا بياناتهم بيظهروا في "طلبات التواصل" بعلامة AI ومعاهم المحادثة', 'Visitors who leave details appear in “Leads” with an AI badge and the conversation')}</li></ul>`);
}

/* ---------------- حسابات الإدارة والصلاحيات (المالك بس) ---------------- */
function AD_staff() {
  if (!can('staff')) return noAccess();
  const list = [{ email: OWNER_EMAIL, role: 'owner', owner: true }].concat((D.admins || []).filter(a => !isOwnerEmail(a.email)));
  return card(L('حسابات الإدارة', 'Admin accounts'), `<div class="scroll"><table class="tbl stack"><thead><tr><th>${L('البريد', 'Email')}</th><th>${L('الدور', 'Role')}</th><th></th></tr></thead><tbody>
    ${list.map(a => `<tr><td><b class="ltr">${esc(a.email)}</b>${a.owner ? ` <span class="pill">${L('المالك', 'Owner')}</span>` : ''}</td><td>${a.owner ? roleName('owner') : `<select class="input sm" onchange="staffRole('${esc(a.email)}',this.value)">${ROLES.filter(r => r.id !== 'owner').map(r => `<option value="${r.id}" ${a.role === r.id ? 'selected' : ''}>${L(r.ar, r.en)}</option>`).join('')}</select>`}</td>
      <td>${a.owner ? '' : `<button class="btn sm bad ghost" onclick="staffDel('${esc(a.email)}')">${icon('trash', 16)} ${L('شيل', 'Remove')}</button>`}</td></tr>`).join('')}</tbody></table></div>
    <form class="row" onsubmit="staffAdd(event)" style="margin-top:14px"><input class="input ltr" id="st_email" type="email" placeholder="email@example.com" style="flex:1 1 240px" required><select class="input" id="st_role" style="width:auto">${ROLES.filter(r => r.id !== 'owner').map(r => `<option value="${r.id}">${L(r.ar, r.en)}</option>`).join('')}</select><button class="btn" type="submit">${icon('plus', 16)} ${L('إضافة مدير', 'Add admin')}</button></form>
    <p class="small muted">${L('بعد الإضافة: المدير الجديد يفتح لوحة الإدارة ويضغط "مدير جديد؟" ويختار كلمة مرور، ويأكد إيميله. أي إيميل مش في القائمة مايقدرش يعمل حساب.', 'After adding: the new admin opens the panel, clicks “New admin?”, chooses a password and confirms their email. Emails not on this list cannot register.')}</p>`)
    + card(L('الأدوار والصلاحيات', 'Roles & permissions'), `<div class="scroll"><table class="tbl perm"><thead><tr><th></th>${ROLES.map(r => `<th>${L(r.ar, r.en)}</th>`).join('')}</tr></thead><tbody>${Object.keys(PERMS).map(k => `<tr><td>${L(PERM_NAMES[k][0], PERM_NAMES[k][1])}</td>${ROLES.map(r => `<td class="center">${PERMS[k].includes(r.id) ? `<span class="yes">${icon('check', 16)}</span>` : '<span class="muted">—</span>'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <p class="small muted">${L('الصلاحيات دي متطبقة في قاعدة البيانات نفسها، مش بس في الشاشة.', 'These permissions are enforced in the database itself, not just on screen.')}</p>`);
}
async function staffAdd(e) { e.preventDefault(); const em = val('st_email').toLowerCase(), r = val('st_role'); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(em)) return toast(L('إيميل مش صحيح', 'Invalid email'), 'bad'); if (isOwnerEmail(em)) return toast(L('ده إيميل المالك بالفعل', 'That is already the owner'), 'bad'); const er = await adminAdd(em, r); if (er) return toast(er, 'bad'); logAction('staff', L('إضافة مدير: ', 'Added admin: ') + em + ' (' + roleName(r) + ')'); toast(L('اتضاف ✓', 'Added ✓'), 'ok'); render(); }
async function staffRole(em, r) { const er = await adminAdd(em, r); if (er) return toast(er, 'bad'); logAction('staff', em + ' → ' + roleName(r)); toast(L('اتحفظ ✓', 'Saved ✓'), 'ok'); render(); }
function staffDel(em) { confirmBox(L('شيل صلاحية الإدارة من ', 'Remove admin access from ') + em + '؟', async () => { const er = await adminRemove(em); if (er) return toast(er, 'bad'); logAction('staff', L('حذف مدير: ', 'Removed admin: ') + em); render(); }, L('شيل', 'Remove')); }

/* ---------------- أمان حسابي ---------------- */
const MF = { factors: null, enroll: null };
function AD_security() {
  if (IS_LIVE && MF.factors === null) { MF.factors = []; mfaFactors().then(f => { MF.factors = f; if (APP.view === 'security') render(); }); }
  const verified = (MF.factors || []).filter(f => f.status === 'verified');
  const mfa = !IS_LIVE ? `<p class="muted">${L('التحقق بخطوتين متاح في النسخة الحقيقية (Supabase).', 'Two-step verification is available in the live version (Supabase).')}</p>`
    : MF.enroll ? `<div class="mfa-g"><img src="${esc(MF.enroll.totp.qr_code)}" alt="QR" width="180" height="180"><div><p>${L('1) افتح تطبيق Google Authenticator أو Microsoft Authenticator وامسح الكود.', '1) Open Google Authenticator or Microsoft Authenticator and scan the code.')}</p><p class="small muted">${L('أو اكتب المفتاح:', 'Or type the key:')} <code class="ltr">${esc(MF.enroll.totp.secret)}</code></p><p>${L('2) اكتب الكود اللي ظهر في التطبيق:', '2) Enter the code shown in the app:')}</p><div class="row"><input class="input ltr code" id="mf_code" inputmode="numeric" maxlength="6" style="width:160px"><button class="btn" onclick="mfaDo()">${L('تفعيل', 'Enable')}</button><button class="btn ghost" onclick="MF.enroll=null;render()">${L('إلغاء', 'Cancel')}</button></div></div></div>`
    : verified.length ? `<div class="note ok">${icon('check', 16)} ${L('التحقق بخطوتين مفعّل على حسابك', 'Two-step verification is on')}</div><button class="btn sm bad ghost" onclick="mfaOff('${esc(verified[0].id)}')">${L('إيقاف التحقق بخطوتين', 'Turn off two-step verification')}</button>`
    : `<p class="muted">${L('بعد التفعيل، الدخول هيطلب كلمة المرور + كود متغيّر من تطبيق على موبايلك. ده بيحمي حسابك حتى لو كلمة المرور اتسربت.', 'Once on, sign-in asks for your password + a changing code from an app on your phone. This protects you even if your password leaks.')}</p><button class="btn" onclick="mfaStart()">${icon('lock', 16)} ${L('تفعيل التحقق بخطوتين', 'Enable two-step verification')}</button>`;
  return card(L('تغيير كلمة المرور', 'Change password'), `<form onsubmit="secPw(event)" style="max-width:460px">${pwFields()}<div class="err" id="a_err" role="alert"></div><button class="btn" type="submit">${L('حفظ كلمة المرور', 'Save password')}</button></form>`)
    + card(L('التحقق بخطوتين', 'Two-step verification'), mfa)
    + card(L('حماية الحساب', 'Account protection'), `<ul class="sec-l"><li>${icon('check', 16)} ${L('قفل الدخول 15 دقيقة بعد 5 محاولات غلط', 'Sign-in locked for 15 min after 5 failed attempts')}</li><li>${icon('check', 16)} ${L('خروج تلقائي بعد 30 دقيقة من غير نشاط', 'Auto sign-out after 30 minutes of inactivity')}</li><li>${icon('check', 16)} ${L('رابط استعادة كلمة المرور بيروح لإيميل المالك بس: ', 'Password reset links go to the owner email only: ')}<b class="ltr">${esc(maskEmail(OWNER_EMAIL))}</b></li><li>${icon('check', 16)} ${L('كلمة مرور قوية إجبارية (12 حرف + حروف كبيرة وصغيرة + أرقام + رموز)', 'Strong password required (12+ chars, upper, lower, number, symbol)')}</li><li>${icon('check', 16)} ${L('كل عملية مهمة بتتسجل في سجل النشاط', 'Every important action is recorded in the activity log')}</li></ul>`);
}
async function secPw(e) {
  e.preventDefault(); const pw = pwCheck(); if (!pw) return;
  if (!IS_LIVE) { try { localStorage.setItem(pwKey(APP.admin.email), await sha256(pw)); } catch (x) {} }
  else { const er = await liveUpdatePassword(pw); if (er) { $('#a_err').textContent = er; return; } }
  logAction('password', L('تغيير كلمة المرور', 'Changed password')); toast(L('تم تغيير كلمة المرور ✓', 'Password changed ✓'), 'ok'); render();
}
async function mfaStart() { const r = await mfaEnroll(); if (r.err) return toast(r.err, 'bad'); MF.enroll = r; render(); }
async function mfaDo() { const er = await mfaConfirm(MF.enroll.id, val('mf_code').replace(/\D/g, '')); if (er) return toast(L('الكود غلط – جرّب الكود الجديد', 'Wrong code – try the new one'), 'bad'); MF.enroll = null; MF.factors = null; logAction('security', L('تفعيل التحقق بخطوتين', 'Enabled 2-step verification')); toast(L('تم التفعيل ✓', 'Enabled ✓'), 'ok'); render(); }
function mfaOff(id) { confirmBox(L('إيقاف التحقق بخطوتين؟ حسابك هيبقى أقل أماناً.', 'Turn off two-step verification? Your account will be less secure.'), async () => { const er = await mfaRemove(id); if (er) return toast(er, 'bad'); MF.factors = null; logAction('security', L('إيقاف التحقق بخطوتين', 'Disabled 2-step verification')); render(); }, L('إيقاف', 'Turn off')); }

/* ---------------- سجل النشاط ---------------- */
function AD_log() {
  if (!can('log')) return noAccess();
  const lg = D.log || [];
  return card(L('آخر العمليات', 'Recent actions'), lg.length ? `<div class="scroll"><table class="tbl stack"><thead><tr><th>${L('الوقت', 'Time')}</th><th>${L('المدير', 'Admin')}</th><th>${L('العملية', 'Action')}</th></tr></thead><tbody>${lg.slice(0, 300).map(r => `<tr><td class="nowrap small">${fmtDT(r.at)}</td><td class="ltr small">${esc(r.email)}</td><td>${esc(r.detail || r.action)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${L('لسه مفيش عمليات', 'No actions yet')}</div>`);
}

/* ---------------- الإعدادات العامة ---------------- */
function AD_settings() {
  if (!can('settings')) return noAccess();
  return card(L('عام', 'General'), `${sw('settings.academyOn', L('إظهار الأكاديمية', 'Show the Academy'))}${sw('settings.bgAnim', L('الخلفية المتحركة في الموقع', 'Animated site background'))}<div class="fg2" style="margin-top:14px">${one(L('هدف المبيعات الشهري', 'Monthly sales goal') + ` (${curLabel()})`, 'settings.revenueGoal', { type: 'number', min: 0 })}${one(L('هدف طلبات التواصل الشهري', 'Monthly leads goal'), 'settings.monthGoal', { type: 'number', min: 0 })}${one(L('مدة كل مرحلة في دائرة المنهجية (ثانية)', 'Seconds per stage on the method ring'), 'settings.ringSec', { type: 'number', min: 0.5, step: 0.5 })}</div>`)
    + card(L('نسخ احتياطي واسترجاع', 'Backup & restore'), `<div class="row"><button class="btn ghost" onclick="backupDl()">${icon('copy', 16)} ${L('نسخة احتياطية للمحتوى (JSON)', 'Back up content (JSON)')}</button><button class="btn ghost" onclick="restoreOpen()">${L('استرجاع من نسخة', 'Restore from backup')}</button>
      ${IS_LIVE ? '' : `<button class="btn bad ghost" onclick="confirmBox(L('مسح كل التعديلات والرجوع للبيانات التجريبية؟','Erase all edits and restore demo data?'),()=>{resetDemo();SVB.dirty=false;render();toast(L('رجعت البيانات التجريبية','Demo data restored'),'ok')})">${L('إعادة البيانات التجريبية', 'Reset demo data')}</button>`}</div>
      <p class="small muted">${L('النسخة الاحتياطية فيها المحتوى بس (من غير الطلبات والبيانات الشخصية).', 'The backup includes content only (no leads or personal data).')}</p>`);
}
const contentOnly = () => { const c = JSON.parse(JSON.stringify(D)); ['leads', 'orders', 'visits', 'log', 'admins'].forEach(k => delete c[k]); return c; };
function backupDl() { const t = JSON.stringify(contentOnly(), null, 1); try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' })); a.download = 'nexora-backup-' + ymd(new Date()) + '.json'; a.click(); } catch (e) {} copyText(t); logAction('backup', L('نسخة احتياطية', 'Backup')); }
function restoreOpen() {
  modal(L('استرجاع من نسخة احتياطية', 'Restore from backup'), `<p class="small muted">${L('اختار ملف النسخة (JSON) أو الصق محتواه. المحتوى الحالي هيتبدّل بعد ما تضغط حفظ التغييرات.', 'Choose the backup file (JSON) or paste it. Current content is replaced once you press Save changes.')}</p><input type="file" accept="application/json" id="rs_f" class="input"><textarea class="input ltr" id="rs_t" rows="6" placeholder="{ ... }" style="margin-top:10px"></textarea>`,
    `<button class="btn ghost" onclick="closeModal()">${L('إلغاء', 'Cancel')}</button><button class="btn" onclick="restoreDo()">${L('استرجاع', 'Restore')}</button>`);
  $('#rs_f').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $('#rs_t').value = r.result; }; r.readAsText(f); };
}
function restoreDo() {
  let x; try { x = JSON.parse($('#rs_t').value); } catch (e) { return toast(L('الملف مش صالح', 'Invalid file'), 'bad'); }
  if (!x || typeof x !== 'object' || !x.home || !Array.isArray(x.services)) return toast(L('ده مش ملف نسخة احتياطية لـ NEXORA', 'Not a NEXORA backup file'), 'bad');
  const keep = {}; ['leads', 'orders', 'visits', 'log', 'admins'].forEach(k => keep[k] = D[k]);
  D = Object.assign(mergeDefaults(x), keep); closeModal(); save(); logAction('restore', L('استرجاع نسخة احتياطية', 'Restored backup')); render(); toast(L('اتسترجعت – اضغط حفظ التغييرات', 'Restored – press Save changes'), 'ok');
}
