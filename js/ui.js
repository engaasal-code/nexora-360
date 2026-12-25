/* =====================================================================
   الواجهة المشتركة: الأيقونات، الوضع الليلي، اللغة، النوافذ، التنقل
   ===================================================================== */
const IC = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 8a5 5 0 0 1 0 8"/><path d="M18 5a9 9 0 0 1 0 14"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 13h18"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 2 12 2 12 0v-5"/><path d="M22 9v6"/>',
  chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3 15 0 18c-3-3-3-15 0-18z"/>',
  spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M19 3v4"/><path d="M17 5h4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6"/><path d="M16 4a3.5 3.5 0 0 1 0 7"/><path d="M18 14c2.5.5 4 2.5 4 6"/>',
  book: '<path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h5z"/>',
  data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  phone: '<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  pin: '<path d="M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 15A8 8 0 0 1 9 4a8 8 0 1 0 11 11z"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.2 3.9M6.6 6.6A17 17 0 0 0 2 12s4 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  check: '<path d="M5 12l5 5L20 7"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  logout: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4"/><path d="M10 17l-5-5 5-5"/><path d="M5 12h11"/>',
  page: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>',
  share: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
  inbox: '<path d="M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
  ext: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
};
const icon = (n, sz = 18, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;
const BRAND = {
  whatsapp: '<path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.4-.3z"/>',
  facebook: '<path fill="currentColor" d="M14 8.5V6.8c0-.8.5-1 1-1h2.4V2.1L14.2 2C10.8 2 10 4.5 10 6.2v2.3H7.6V12H10v10h4V12h3l.5-3.5z"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/>',
  x: '<path fill="currentColor" d="M17.8 3h3.1l-6.8 7.8 8 10.2h-6.3l-4.9-6.4L5.3 21H2.2l7.3-8.3L1.8 3h6.4l4.4 5.9zm-1.1 16.2h1.7L7.4 4.7H5.6z"/>',
  linkedin: '<path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zm7 0h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.2c0-1.2 0-2.9-1.8-2.9s-2 1.4-2 2.8V21h-4z"/>',
  tiktok: '<path fill="currentColor" d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.3v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.5a6 6 0 1 0 5.1 5.9V9a7.6 7.6 0 0 0 4.5 1.4V7.1a4.3 4.3 0 0 1-3.4-1.3z"/>',
  youtube: '<path fill="currentColor" d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-3.8 31 31 0 0 0-.4-3.8zM10 15V9l5.2 3z"/>',
  snapchat: '<path fill="currentColor" d="M12 2.5c3 0 5.2 2.2 5.2 5.3v2.4l1.4-.5c.6-.1 1.1.5.7 1-.4.4-1.6.8-2 1-.4.3-.2.8 0 1.2.8 1.6 2.2 2.8 3.9 3.2.4.1.4.6 0 .8-.6.3-1.6.5-2.1.6-.2.4-.2 1-.6 1.1-.7.1-1.5-.2-2.4 0-1.2.2-2.1 1.9-4.1 1.9s-2.9-1.7-4.1-1.9c-.9-.2-1.7.1-2.4 0-.4-.1-.4-.7-.6-1.1-.5-.1-1.5-.3-2.1-.6-.4-.2-.4-.7 0-.8 1.7-.4 3.1-1.6 3.9-3.2.2-.4.4-.9 0-1.2-.4-.2-1.6-.6-2-1-.4-.5.1-1.1.7-1l1.4.5V7.8C6.8 4.7 9 2.5 12 2.5z"/>',
};
const bicon = (n, sz = 18) => `<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" aria-hidden="true">${BRAND[n] || ''}</svg>`;
const SOCIALS = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['x', 'X'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn'], ['snapchat', 'Snapchat']];

/* ---------------- الحالة العامة والتنقل ----------------
   الروابط:  /            الموقع للزوار
             #admin       لوحة الإدارة
             #course-ID   صفحة دورة
             #clients     صفحة العملاء
             #check       خدمة فحص المواقع، و #account حساب العميل (شوف js/check.js)
             #page-about  صفحة تعريفية (about / privacy / terms) */
const APP = { route: 'home', param: '', view: 'overview', menu: false, admin: null };
const PREF_KEY = 'nexora_prefs_v3';  // v3: الكل يبدأ بالإنجليزي والوضع الليلي، وبعدها اختيار الزائر بيتحفظ
function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify({ lang: LANG })); } catch (e) {} }
function loadPrefs() { try { const p = JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); if (p.lang === 'en' || p.lang === 'ar') LANG = p.lang; } catch (e) {} }
function onHash() {
  const h = decodeURIComponent((location.hash || '').slice(1));
  const prev = APP.route + APP.param;
  if (h === 'admin') { APP.route = 'admin'; APP.param = ''; }
  else if (CK_LINK && (h === '' || /(^|&)(access_token|error|type)=/.test(h))) { APP.route = 'account'; APP.param = ''; return render(); }
  else if (h === 'check') { APP.route = 'check'; APP.param = ''; }
  else if (h === 'account' || h.startsWith('account-')) { APP.route = 'account'; APP.param = h.slice(8); }
  else if (h.startsWith('order-')) { APP.route = 'order'; APP.param = h.slice(6); }
  else if (h.startsWith('invoice-')) { APP.route = 'invoice'; APP.param = h.slice(8); }
  else if (h === 'clients') { APP.route = 'clients'; APP.param = ''; }
  else if (/(^|&)(access_token|error_description|type)=/.test(h)) { APP.route = 'admin'; APP.param = ''; return render(); }
  else if (h.startsWith('course-')) { APP.route = 'course'; APP.param = h.slice(7); }
  else if (h.startsWith('page-')) { APP.route = 'page'; APP.param = h.slice(5); }
  else { APP.route = 'home'; APP.param = ''; }
  APP.menu = false;
  render();
  if (prev !== APP.route + APP.param && !APP.pendingScroll) window.scrollTo(0, 0);
  if (APP.pendingScroll) { const id = APP.pendingScroll; APP.pendingScroll = null; setTimeout(() => goSec(id), 30); }
}
function goHome(sec) { if (APP.route === 'home') { if (sec) goSec(sec); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; } APP.pendingScroll = sec || null; history.pushState('', '', location.pathname + location.search); onHash(); }
function goSec(id) { APP.menu = false; const m = $('.nav'); if (m) m.classList.remove('open'); const el = document.getElementById('s-' + id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function setLang(l) { LANG = l; savePrefs(); render(); }
const isDark = () => document.documentElement.dataset.theme === 'dark';
function applyTheme(t) { document.documentElement.dataset.theme = t; const m = $('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#0A101C' : '#F5F7FC'; }
function toggleTheme() { const t = isDark() ? 'light' : 'dark'; try { localStorage.setItem('nexora_theme_v2', t); } catch (e) {} applyTheme(t); $$('.theme-btn').forEach(b => b.innerHTML = icon(isDark() ? 'sun' : 'moon')); }
const themeBtn = () => `<button class="iconbtn theme-btn" onclick="toggleTheme()" aria-label="${L('تبديل الوضع الليلي', 'Toggle dark mode')}" title="${L('الوضع الليلي / النهاري', 'Dark / light mode')}">${icon(isDark() ? 'sun' : 'moon')}</button>`;
const langBtn = () => `<button class="iconbtn lang" onclick="setLang('${LANG === 'ar' ? 'en' : 'ar'}')" aria-label="${L('English', 'العربية')}">${LANG === 'ar' ? 'EN' : 'ع'}</button>`;
const brandHTML = (onclick = "goHome()") => `<a class="brand" href="javascript:void 0" onclick="${onclick}" aria-label="NEXORA 360"><img src="${LOGO_MARK}" alt="" width="44" height="40"><span class="bt"><b>NEXORA <i>360</i></b><small>Marketing • Media • AI</small></span></a>`;

/* ---------------- نوافذ ورسائل ---------------- */
function modal(title, body, foot = '', opts = {}) {
  closeModal();
  const o = document.createElement('div'); o.id = 'ov'; o.className = 'ov';
  o.innerHTML = `<div class="mdl ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="mdl-h"><h3>${esc(title)}</h3><button class="iconbtn" onclick="closeModal()" aria-label="${L('إغلاق', 'Close')}">${icon('x')}</button></div><div class="mdl-b">${body}</div>${foot ? `<div class="mdl-f">${foot}</div>` : ''}</div>`;
  o.addEventListener('mousedown', e => { if (e.target === o) closeModal(); });
  document.body.appendChild(o);
  const f = o.querySelector('input,textarea,select'); if (f && !opts.noFocus) f.focus();
}
function closeModal() { const o = $('#ov'); if (o) o.remove(); }
function toast(msg, kind = '') {
  let w = $('#toasts'); if (!w) { w = document.createElement('div'); w.id = 'toasts'; document.body.appendChild(w); }
  const t = document.createElement('div'); t.className = 'toast ' + kind; t.textContent = msg; w.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3200);
}
function confirmBox(msg, onYes, yes) {
  modal(L('تأكيد', 'Confirm'), `<p>${esc(msg)}</p>`, `<button class="btn ghost" onclick="closeModal()">${L('إلغاء', 'Cancel')}</button><button class="btn bad" id="cfy">${esc(yes || L('تأكيد', 'Confirm'))}</button>`, { noFocus: true });
  $('#cfy').onclick = () => { closeModal(); onYes(); };
}
async function copyText(t) { try { await navigator.clipboard.writeText(t); toast(L('تم النسخ ✓', 'Copied ✓'), 'ok'); } catch (e) { toast(L('مقدرناش ننسخ – انسخ يدوي', 'Could not copy – copy manually'), 'bad'); } }
const val = id => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
// تصغير الصورة قبل الحفظ (WebP)
function fileToDataURL(file, maxW = 960, maxH = 600, q = 0.82) {
  return new Promise((res, rej) => {
    const r = new FileReader(); r.onerror = rej;
    r.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => {
      const s = Math.min(1, maxW / im.width, maxH / im.height), c = document.createElement('canvas');
      c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      let u = c.toDataURL('image/webp', q); if (!u.startsWith('data:image/webp')) u = c.toDataURL('image/jpeg', q); res(u);
    }; im.src = r.result; };
    r.readAsDataURL(file);
  });
}
function pickImage(cb, maxW, maxH) {
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/png,image/jpeg,image/webp';
  i.onchange = async () => { const f = i.files[0]; if (!f) return; if (f.size > 8e6) return toast(L('الصورة كبيرة جداً (أقصى 8MB)', 'Image too large (max 8MB)'), 'bad'); try { cb(await fileToDataURL(f, maxW, maxH)); } catch (e) { toast(L('ملف الصورة مش مقروء', 'Unreadable image'), 'bad'); } };
  i.click();
}

/* ---------------- حماية الواجهة ----------------
   - منع فتح الموقع جوه iframe على موقع تاني (حماية من clickjacking) على الدومين الحقيقي.
   - روابط خارجية بتتفتح بـ noopener. */
(function () {
  const h = location.hostname;
  if ((h.endsWith('nexora-360.com') || h.endsWith('github.io')) && window.top !== window.self) {
    try { window.top.location = window.self.location; } catch (e) { document.documentElement.style.display = 'none'; }
  }
})();

/* ---------------- زرار العين لإظهار/إخفاء كلمة المرور ----------------
   بيتضاف تلقائياً لأي خانة كلمة مرور في الموقع (الدخول، كلمة المرور الجديدة، التأكيد…) */
function pwEnhance() {
  document.querySelectorAll('input[type=password]:not([data-eye])').forEach(inp => {
    inp.dataset.eye = '1';
    const w = document.createElement('div'); w.className = 'pw-wrap';
    inp.parentNode.insertBefore(w, inp); w.appendChild(inp);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pw-eye';
    const set = show => { b.innerHTML = icon(show ? 'eyeoff' : 'eye', 20); b.setAttribute('aria-label', show ? L('إخفاء كلمة المرور', 'Hide password') : L('إظهار كلمة المرور', 'Show password')); b.title = b.getAttribute('aria-label'); b.setAttribute('aria-pressed', show ? 'true' : 'false'); };
    set(false);
    b.addEventListener('click', () => { const show = inp.type === 'password'; inp.type = show ? 'text' : 'password'; set(show); inp.focus({ preventScroll: true }); });
    w.appendChild(b);
  });
}
new MutationObserver(pwEnhance).observe(document.documentElement, { childList: true, subtree: true });
