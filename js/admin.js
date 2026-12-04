/* =====================================================================
   لوحة الإدارة (nexora-360.com/admin  أو  #admin)
   - نظرة عامة، طلبات التواصل، الدورات، الخدمات، المنهجية،
     واجهة الموقع، الصفحات، التواصل والسوشيال، الإعدادات.
   - أي تعديل بيظهر شريط "حفظ التغييرات" (savebar.js) – مش بيظهر للزوار غير بعد الحفظ.
   - طلبات التواصل (حالة/ملاحظة/حذف) بتتحفظ فوراً.
   ===================================================================== */
const ADM_KEY = 'nexora_admin_session';
const adminIn = () => !!APP.admin;
function admRestore() { if (IS_LIVE) return; try { if (sessionStorage.getItem(ADM_KEY) === '1') APP.admin = { email: 'demo' }; } catch (e) {} }

/* ---------------- الدخول ---------------- */
function adminLoginHTML() {
  return `<div class="auth"><div class="auth-card card"><div class="auth-top">${brandHTML("location.hash=''")}<div class="tools">${langBtn()}${themeBtn()}</div></div>
    <h1>${L('لوحة الإدارة', 'Admin panel')}</h1><p class="muted">${L('سجّل دخول عشان تعدّل محتوى الموقع وتتابع الطلبات.', 'Sign in to edit site content and follow up on leads.')}</p>
    <form onsubmit="admLogin(event)">${IS_LIVE ? `<div class="field"><label for="a_email">${L('البريد الإلكتروني', 'Email')}</label><input class="input ltr" id="a_email" type="email" autocomplete="username" required></div>` : ''}
    <div class="field"><label for="a_pass">${L('كلمة المرور', 'Password')}</label><input class="input ltr" id="a_pass" type="password" autocomplete="current-password" required></div>
    <div class="err" id="a_err" role="alert"></div><button class="btn block lg" type="submit">${icon('lock', 18)} ${L('دخول', 'Sign in')}</button></form>
    ${IS_LIVE ? '' : `<div class="note">${L('نسخة تجريبية: كلمة المرور', 'Demo version: password')} <b class="ltr">${esc(DEMO_ADMIN_PASS)}</b> · ${L('التعديلات بتتحفظ في المتصفح ده بس. للنسخة الحقيقية شوف SETUP.md.', 'Changes are saved in this browser only. For the live version see SETUP.md.')}</div>`}
    <a class="btn sm ghost" href="./">${icon('back', 16, 'flip')} ${L('الرجوع للموقع', 'Back to site')}</a></div></div>`;
}
async function admLogin(e) {
  e.preventDefault(); const err = $('#a_err'); err.textContent = '';
  if (!IS_LIVE) {
    if (val('a_pass') !== DEMO_ADMIN_PASS) { err.textContent = L('كلمة المرور غلط', 'Wrong password'); return; }
    APP.admin = { email: 'demo' }; try { sessionStorage.setItem(ADM_KEY, '1'); } catch (x) {} render(); return;
  }
  const b = $('.auth button[type=submit]'); b.disabled = true;
  const r = await liveSignIn(val('a_email'), val('a_pass')); b.disabled = false;
  if (!r.ok) { err.textContent = r.msg; return; }
  APP.admin = { email: r.email }; await liveLoadLeads(); render();
}
async function admLogout() {
  if (SVB.dirty && !confirm(L('فيه تعديلات لسه ما اتحفظتش – تخرج برضه؟', 'You have unsaved changes – sign out anyway?'))) return;
  if (IS_LIVE) await liveSignOut(); APP.admin = null; SVB.dirty = false; try { sessionStorage.removeItem(ADM_KEY); } catch (e) {} render();
}

/* ---------------- الهيكل ---------------- */
const ADM_VIEWS = () => [
  { grp: L('عام', 'General') }, { v: 'overview', i: 'home', t: L('نظرة عامة', 'Overview') },
  { v: 'leads', i: 'inbox', t: L('طلبات التواصل', 'Leads'), b: D.leads.filter(l => l.status === 'new').length || '' },
  { grp: L('المحتوى', 'Content') }, { v: 'courses', i: 'cap', t: L('الأكاديمية والدورات', 'Academy & courses') },
  { v: 'services', i: 'layers', t: L('الخدمات (الوحدات الست)', 'Services (six units)') }, { v: 'method', i: 'target', t: L('منهجية ⁦360°⁩', '⁦360°⁩ method') },
  { v: 'home', i: 'page', t: L('واجهة الموقع', 'Homepage') }, { v: 'pages', i: 'book', t: L('الصفحات التعريفية', 'Site pages') },
  { grp: L('الإعدادات', 'Settings') }, { v: 'contact', i: 'share', t: L('التواصل والسوشيال', 'Contact & social') }, { v: 'settings', i: 'settings', t: L('الإعدادات', 'Settings') },
];
function adminShell() {
  const items = ADM_VIEWS(), cur = items.find(i => i.v === APP.view) || items[1];
  const V = { overview: AD_overview, leads: AD_leads, courses: AD_courses, services: AD_services, method: AD_method, home: AD_home, pages: AD_pages, contact: AD_contact, settings: AD_settings };
  return `<div class="adm ${APP.menu ? 'side-open' : ''}"><aside class="side"><div class="side-h">${brandHTML("location.hash=''")}</div><nav>${items.map(i => i.grp ? `<div class="sg">${i.grp}</div>` : `<button class="si ${i.v === cur.v ? 'on' : ''}" onclick="admGo('${i.v}')">${icon(i.i)}<span>${i.t}</span>${i.b ? `<em>${i.b}</em>` : ''}</button>`).join('')}</nav>
    <div class="side-f"><a class="si" href="./" target="_blank" rel="noopener">${icon('ext')}<span>${L('فتح الموقع', 'Open site')}</span></a><button class="si" onclick="admLogout()">${icon('logout')}<span>${L('خروج', 'Sign out')}</span></button></div></aside>
    <div class="side-bg" onclick="APP.menu=false;render()"></div>
    <div class="adm-main"><div class="adm-top"><button class="iconbtn menu-btn" onclick="APP.menu=!APP.menu;render()" aria-label="${L('القائمة', 'Menu')}">${icon('menu')}</button><h1>${cur.t}</h1><span class="sp"></span>${IS_LIVE ? '' : `<span class="pill warn">${L('نسخة تجريبية', 'Demo')}</span>`}${langBtn()}${themeBtn()}</div>
    ${SB_html()}<div class="adm-body">${V[cur.v]()}</div></div></div>`;
}
function admGo(v) { APP.view = v; APP.menu = false; render(); window.scrollTo(0, 0); }

/* ---------------- أدوات التعديل ----------------
   data-p="home.hero.title"  → المسار جوه D
   data-l="ar" / "en"        → لغة الحقل في الكائن {ar,en}            */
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
const one = (label, p, o = {}) => `<div class="field"><label>${label}${o.hint ? ` <span class="tiny muted">${o.hint}</span>` : ''}</label><input class="input ${o.ltr ? 'ltr' : ''}" type="${o.type || 'text'}" data-p="${p}" value="${qv(getP(p))}" ${o.ph ? `placeholder="${qv(o.ph)}"` : ''}></div>`;
const sw = (p, label) => `<label class="swl"><span class="sw"><input type="checkbox" data-p="${p}" ${getP(p) ? 'checked' : ''} onchange="setTimeout(render,0)"><span></span></span>${label ? `<span>${label}</span>` : ''}</label>`;
function moveIn(path, i, d) { const a = getP(path), j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; if (path === 'courses') a.forEach((c, k) => c.rank = k + 1); save(); render(); }
function delIn(path, i, name) { confirmBox(L('حذف ', 'Delete ') + (name || '') + '؟', () => { getP(path).splice(i, 1); save(); render(); }, L('حذف', 'Delete')); }
const icoSel = (p) => `<select class="input" data-p="${p}" onchange="setTimeout(render,0)">${SERVICE_ICONS.concat(['book', 'data', 'layers', 'trend']).filter((v, i, a) => a.indexOf(v) === i).map(n => `<option ${getP(p) === n ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
const card = (title, body, extra = '') => `<section class="card ac">${title ? `<div class="ac-h"><h3>${title}</h3>${extra}</div>` : ''}${body}</section>`;

/* ---------------- نظرة عامة ---------------- */
function AD_overview() {
  const now = new Date(), mk = d => d.getFullYear() + '-' + pad(d.getMonth() + 1), thisM = mk(now), lastM = mk(new Date(now.getFullYear(), now.getMonth() - 1, 1));
  const lm = D.leads.filter(l => (l.at || '').startsWith(thisM)).length, ll = D.leads.filter(l => (l.at || '').startsWith(lastM)).length;
  const vis = Object.entries(D.visits || {}), vm = vis.filter(([k]) => k.startsWith(thisM)).reduce((a, [, n]) => a + n, 0);
  const goal = +D.settings.monthGoal || 0, pct = goal ? Math.min(100, Math.round(lm / goal * 100)) : 0;
  const days = Array.from({ length: 14 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = ymd(d); return [k, (D.visits || {})[k] || 0]; });
  const mx = Math.max(1, ...days.map(d => d[1]));
  const delta = ll ? Math.round((lm - ll) / ll * 100) : null;
  const tile = (t, v, s, ic) => `<div class="tile"><span class="tile-ic">${icon(ic, 20)}</span><small>${t}</small><b class="num">${v}</b>${s ? `<span class="small muted">${s}</span>` : ''}</div>`;
  const base = location.href.split('#')[0].replace(/admin\/?(index\.html)?$/, '');
  return `<div class="tiles">${tile(L('طلبات الشهر', 'Leads this month'), lm, delta == null ? L('مفيش بيانات للشهر اللي فات', 'No data last month') : `${delta >= 0 ? '▲' : '▼'} ${Math.abs(delta)}% ${L('عن الشهر اللي فات', 'vs last month')}`, 'inbox')}
    ${tile(L('طلبات جديدة لسه', 'New, not handled'), D.leads.filter(l => l.status === 'new').length, '', 'mail')}
    ${tile(L('زيارات الشهر', 'Visits this month'), vm, '', 'eye')}${tile(L('دورات منشورة', 'Published courses'), D.courses.filter(c => c.on).length + ' / ' + D.courses.length, '', 'cap')}</div>
    <div class="ov-g">${card(L('هدف الشهر (طلبات تواصل)', 'Monthly goal (leads)'), `<div class="goal"><div class="goal-bar"><i style="width:${pct}%"></i></div><div class="row between"><b class="num">${lm} / ${goal}</b><span class="muted">${pct}%</span></div><p class="small muted">${L('غيّر الهدف من الإعدادات.', 'Change the goal in Settings.')}</p></div>`)}
    ${card(L('الزيارات آخر 14 يوم', 'Visits – last 14 days'), `<div class="vbars">${days.map(([k, n]) => `<div title="${k}: ${n}"><i style="height:${Math.max(3, n / mx * 100)}%"></i><span>${+k.slice(8)}</span></div>`).join('')}</div>`)}</div>
    ${card(L('أحدث الطلبات', 'Latest leads'), D.leads.length ? leadsTable(D.leads.slice().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5)) : `<div class="empty">${L('لسه مفيش طلبات', 'No leads yet')}</div>`, `<button class="btn sm ghost" onclick="admGo('leads')">${L('الكل', 'All')}</button>`)}
    ${card(L('روابط الموقع', 'Site links'), `<div class="links"><div><small>${L('واجهة الزوار', 'Public site')}</small><code>https://nexora-360.com</code><button class="btn sm ghost" onclick="copyText('https://nexora-360.com')">${icon('copy', 16)}</button></div><div><small>${L('لوحة الإدارة', 'Admin')}</small><code>https://nexora-360.com/admin</code><button class="btn sm ghost" onclick="copyText('https://nexora-360.com/admin')">${icon('copy', 16)}</button></div><div><small>${L('الرابط الحالي', 'Current address')}</small><code>${esc(base)}</code></div></div>`)}`;
}

/* ---------------- طلبات التواصل ---------------- */
const LEAD_ST = [['new', 'جديد', 'New'], ['contacted', 'تم التواصل', 'Contacted'], ['won', 'تم التعاقد', 'Won'], ['lost', 'مغلق', 'Closed']];
const stName = s => { const x = LEAD_ST.find(a => a[0] === s); return x ? L(x[1], x[2]) : s; };
const LF = { st: 'all', q: '' };
function leadsTable(list) {
  return `<div class="scroll"><table class="tbl stack"><thead><tr><th>${L('التاريخ', 'Date')}</th><th>${L('الاسم', 'Name')}</th><th>${L('الخدمة', 'Service')}</th><th>${L('الميزانية', 'Budget')}</th><th>${L('الحالة', 'Status')}</th><th></th></tr></thead><tbody>
    ${list.map(l => { const s = svcById(l.service); return `<tr><td class="nowrap small">${fmtDate(l.at)}</td><td><b>${esc(l.name)}</b>${l.company ? `<div class="small muted">${esc(l.company)}</div>` : ''}</td><td>${s ? esc(s.name) : l.service === 'other' ? L('أخرى', 'Other') : '—'}</td><td class="small">${esc(budgetName(l.budget || '')) || '—'}</td>
      <td><select class="input sm st-${esc(l.status)}" onchange="leadSet('${esc(l.id)}','status',this.value)">${LEAD_ST.map(x => `<option value="${x[0]}" ${l.status === x[0] ? 'selected' : ''}>${L(x[1], x[2])}</option>`).join('')}</select></td>
      <td class="nowrap"><button class="btn sm ghost" onclick="leadView('${esc(l.id)}')">${icon('eye', 16)} ${L('عرض', 'View')}</button></td></tr>`; }).join('')}</tbody></table></div>`;
}
function AD_leads() {
  const q = LF.q.toLowerCase();
  const list = D.leads.filter(l => (LF.st === 'all' || l.status === LF.st) && (!q || [l.name, l.company, l.email, l.phone, l.msg].join(' ').toLowerCase().includes(q))).sort((a, b) => b.at.localeCompare(a.at));
  return `<div class="row between tb"><div class="chips">${[['all', L('الكل', 'All')]].concat(LEAD_ST.map(x => [x[0], L(x[1], x[2])])).map(([k, t]) => `<button class="chip ${LF.st === k ? 'on' : ''}" onclick="LF.st='${k}';render()">${t} <span class="num">${k === 'all' ? D.leads.length : D.leads.filter(l => l.status === k).length}</span></button>`).join('')}</div>
    <div class="row"><input class="input" type="search" placeholder="${L('بحث…', 'Search…')}" value="${esc(LF.q)}" onchange="LF.q=this.value;render()"><button class="btn ghost" onclick="leadsCSV()">${icon('copy', 16)} CSV</button>${IS_LIVE ? `<button class="btn ghost" onclick="liveLoadLeads().then(render)">${L('تحديث', 'Refresh')}</button>` : ''}</div></div>
    ${card('', list.length ? leadsTable(list) : `<div class="empty">${icon('inbox', 28)}<div>${L('مفيش طلبات هنا', 'No leads here')}</div></div>`)}
    <p class="small muted">${L('الطلبات بتوصل من نموذج "تواصل معنا" في الموقع. تغيير الحالة أو الملاحظة أو الحذف بيتحفظ فوراً.', 'Leads arrive from the site contact form. Status, notes and deletes save instantly.')}</p>`;
}
function leadView(id) {
  const l = D.leads.find(x => x.id === id); if (!l) return; const s = svcById(l.service);
  const msg = L('مرحباً ', 'Hi ') + l.name + L('، معاك فريق NEXORA 360 بخصوص طلبك.', ', this is the NEXORA 360 team about your request.');
  const ph = String(l.phone || '').replace(/\D/g, '').replace(/^0(5)/, '966$1');
  modal(l.name, `<dl class="dl"><dt>${L('التاريخ', 'Date')}</dt><dd>${fmtDT(l.at)}</dd><dt>${L('الشركة', 'Company')}</dt><dd>${esc(l.company || '—')}</dd>
    <dt>${L('البريد', 'Email')}</dt><dd class="ltr">${esc(l.email)}</dd><dt>${L('الجوال', 'Mobile')}</dt><dd class="ltr">${esc(l.phone || '—')}</dd>
    <dt>${L('الخدمة', 'Service')}</dt><dd>${s ? esc(s.name) : '—'}</dd><dt>${L('الميزانية', 'Budget')}</dt><dd>${esc(budgetName(l.budget || '')) || '—'}</dd></dl>
    <div class="msg">${esc(l.msg).replace(/\n/g, '<br>')}</div>
    <div class="field"><label for="ld_note">${L('ملاحظات داخلية', 'Internal notes')}</label><textarea class="input" id="ld_note" rows="3">${esc(l.note || '')}</textarea></div>
    <div class="row">${l.email ? `<a class="btn sm ghost" href="mailto:${esc(l.email)}?subject=NEXORA%20360">${icon('mail', 16)} ${L('رد بالإيميل', 'Reply by email')}</a>` : ''}${ph.length > 8 ? `<a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/${ph}?text=${encodeURIComponent(msg)}">${bicon('whatsapp', 16)} ${L('واتساب', 'WhatsApp')}</a>` : ''}</div>`,
    `<button class="btn bad ghost" onclick="leadDel('${esc(l.id)}')">${icon('trash', 16)} ${L('حذف', 'Delete')}</button><span class="sp"></span><button class="btn" onclick="leadSet('${esc(l.id)}','note',val('ld_note'));closeModal()">${L('حفظ الملاحظة', 'Save note')}</button>`, { noFocus: true });
}
async function leadSet(id, k, v) { const l = D.leads.find(x => x.id === id); if (!l) return; l[k] = v; const ok = await leadPersist(l); toast(ok ? L('اتحفظ ✓', 'Saved ✓') : L('مقدرناش نحفظ', 'Could not save'), ok ? 'ok' : 'bad'); render(); }
function leadDel(id) { closeModal(); confirmBox(L('حذف الطلب ده نهائياً؟', 'Delete this lead permanently?'), async () => { const ok = await leadRemove(id); if (ok) D.leads = D.leads.filter(x => x.id !== id); render(); }, L('حذف', 'Delete')); }
function leadsCSV() {
  const cols = ['at', 'name', 'company', 'email', 'phone', 'service', 'budget', 'status', 'msg', 'note'];
  const csv = '﻿' + cols.join(',') + '\n' + D.leads.map(l => cols.map(c => '"' + String(l[c] ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'nexora-leads-' + ymd(new Date()) + '.csv'; a.click(); } catch (e) {}
  copyText(csv.slice(1));
}

/* ---------------- الدورات ---------------- */
function AD_courses() {
  return `<div class="row between tb">${sw('settings.academyOn', L('إظهار قسم الأكاديمية في الموقع', 'Show the Academy section on the site'))}<button class="btn" onclick="courseEdit()">${icon('plus', 16)} ${L('دورة جديدة', 'New course')}</button></div>
    <div class="clist">${D.courses.map((c, i) => `<div class="citem ${c.on ? '' : 'off'}"><div class="cthumb">${courseCover(c)}</div><div class="cinfo"><b>${esc(tx(c.t))}</b><span class="small muted">${typeName(c.type)}${c.price ? ' · ' + esc(c.price) : ''}${tx(c.dur) ? ' · ' + esc(tx(c.dur)) : ''}</span></div>
      <div class="cact">${sw('courses.' + i + '.on')}<button class="iconbtn" onclick="moveIn('courses',${i},-1)" aria-label="${L('لفوق', 'Up')}">${icon('up', 16)}</button><button class="iconbtn" onclick="moveIn('courses',${i},1)" aria-label="${L('لتحت', 'Down')}">${icon('down', 16)}</button>
      <button class="iconbtn" onclick="courseEdit('${esc(c.id)}')" aria-label="${L('تعديل', 'Edit')}">${icon('edit', 16)}</button><button class="iconbtn bad" onclick="delIn('courses',${i},'${esc(tx(c.t)).replace(/'/g, '')}')" aria-label="${L('حذف', 'Delete')}">${icon('trash', 16)}</button></div></div>`).join('') || `<div class="empty">${L('لسه مفيش دورات', 'No courses yet')}</div>`}</div>
    <p class="small muted">${L('الترتيب هنا هو ترتيب "الموصى به" في الموقع. الدورة المقفولة مش بتظهر للزوار.', 'This order is the site’s “Recommended” order. Switched-off courses are hidden from visitors.')}</p>`;
}
let CE = null;
function courseEdit(id) {
  const ex = D.courses.find(c => c.id === id);
  CE = ex ? JSON.parse(JSON.stringify(ex)) : { id: uid('c'), type: 'course', ic: 'book', on: true, rank: D.courses.length + 1, created: new Date().toISOString(), hue: 210, img: '', price: '', link: '', t: T2('', ''), d: T2('', ''), level: T2('', ''), dur: T2('', ''), learn: [] };
  const f = (k, l, area) => `<${area ? 'textarea rows="3"' : 'input'} class="input" id="ce_${k}_${l}" dir="${l === 'ar' ? 'rtl' : 'ltr'}" placeholder="${l === 'ar' ? 'عربي' : 'English'}" ${area ? `>${qv(CE[k][l])}</textarea>` : `value="${qv(CE[k][l])}">`}`;
  const pair = (lab, k, area) => `<div class="field"><label>${lab}</label><div class="bi"><div><span class="lt">AR</span>${f(k, 'ar', area)}</div><div><span class="lt">EN</span>${f(k, 'en', area)}</div></div></div>`;
  const ln = l => `<textarea class="input" id="ce_learn_${l}" rows="4" dir="${l === 'ar' ? 'rtl' : 'ltr'}">${qv(CE.learn.map(x => x[l]).join('\n'))}</textarea>`;
  modal(ex ? L('تعديل دورة', 'Edit course') : L('دورة جديدة', 'New course'), `<div class="ce-g"><div><div id="ce_cv">${courseCover(CE, true)}</div>
      <div class="row"><button class="btn sm ghost" onclick="pickImage(u=>{CE.img=u;$('#ce_cv').innerHTML=courseCover(CE,true)},960,540)">${icon('img', 16)} ${L('رفع صورة', 'Upload image')}</button><button class="btn sm ghost" onclick="CE.img='';$('#ce_cv').innerHTML=courseCover(CE,true)">${L('شيل الصورة', 'Remove image')}</button></div>
      <p class="tiny muted">${L('مقاس مقترح 960×540. من غير صورة بيظهر غلاف تلقائي بالأيقونة واللون.', 'Suggested 960×540. Without an image an automatic cover is shown.')}</p>
      <div class="fg2"><div class="field"><label for="ce_ic">${L('الأيقونة', 'Icon')}</label><select class="input" id="ce_ic" onchange="CE.ic=this.value;$('#ce_cv').innerHTML=courseCover(CE,true)">${SERVICE_ICONS.concat(['book', 'data', 'trend']).map(n => `<option ${CE.ic === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="field"><label for="ce_hue">${L('لون الغلاف', 'Cover colour')}</label><input id="ce_hue" type="range" min="160" max="320" value="${+CE.hue || 210}" oninput="CE.hue=+this.value;$('#ce_cv').innerHTML=courseCover(CE,true)"></div></div></div>
    <div><div class="fg2"><div class="field"><label for="ce_type">${L('النوع', 'Type')}</label><select class="input" id="ce_type">${COURSE_TYPES.map(c => `<option value="${c[0]}" ${CE.type === c[0] ? 'selected' : ''}>${L(c[1], c[2])}</option>`).join('')}</select></div>
      <div class="field"><label for="ce_price">${L('السعر', 'Price')} <span class="tiny muted">${L('مثلاً 499 ر.س – فاضي = تواصل معنا', 'e.g. SAR 499 – empty = contact us')}</span></label><input class="input" id="ce_price" value="${qv(CE.price)}"></div></div>
      ${pair(L('اسم الدورة', 'Title'), 't')}${pair(L('وصف قصير', 'Short description'), 'd', 1)}${pair(L('المستوى', 'Level'), 'level')}${pair(L('المدة', 'Duration'), 'dur')}
      <div class="field"><label>${L('هتتعلم إيه', 'What you’ll learn')} <span class="tiny muted">${L('كل سطر نقطة', 'One point per line')}</span></label><div class="bi"><div><span class="lt">AR</span>${ln('ar')}</div><div><span class="lt">EN</span>${ln('en')}</div></div></div>
      <div class="field"><label for="ce_link">${L('رابط التسجيل / الدفع', 'Enrolment / payment link')} <span class="tiny muted">${L('اختياري', 'optional')}</span></label><input class="input ltr" id="ce_link" value="${qv(CE.link)}" placeholder="https://"></div></div></div>`,
    `<button class="btn ghost" onclick="closeModal()">${L('إلغاء', 'Cancel')}</button><button class="btn" onclick="courseSave(${ex ? 1 : 0})">${icon('check', 16)} ${L('تم', 'Done')}</button>`, { wide: true, noFocus: true });
}
function courseSave(isEdit) {
  ['t', 'd', 'level', 'dur'].forEach(k => CE[k] = { ar: val(`ce_${k}_ar`), en: val(`ce_${k}_en`) });
  if (!CE.t.ar && !CE.t.en) return toast(L('اكتب اسم الدورة', 'Enter a title'), 'bad');
  const la = val('ce_learn_ar').split('\n').map(s => s.trim()), le = val('ce_learn_en').split('\n').map(s => s.trim());
  CE.learn = Array.from({ length: Math.max(la.length, le.length) }, (_, i) => ({ ar: la[i] || '', en: le[i] || '' })).filter(x => x.ar || x.en);
  CE.type = val('ce_type'); CE.price = val('ce_price'); CE.link = safeUrl(val('ce_link')) ? val('ce_link') : '';
  if (isEdit) { const i = D.courses.findIndex(c => c.id === CE.id); D.courses[i] = CE; } else D.courses.push(CE);
  closeModal(); save(); render();
}

/* ---------------- الخدمات ---------------- */
function AD_services() {
  return D.services.map((s, i) => card(`<span class="svc-ic sm">${icon(s.ic, 18)}</span> ${esc(s.name)}`, `<div class="fg2">${one(L('الاسم (بالإنجليزي)', 'Name'), `services.${i}.name`, { ltr: 1 })}<div class="field"><label>${L('الأيقونة', 'Icon')}</label>${icoSel(`services.${i}.ic`)}</div></div>
    ${bi(L('العنوان الفرعي', 'Subtitle'), `services.${i}.t`)}${bi(L('الوصف', 'Description'), `services.${i}.d`, { area: 1 })}${biLines(L('الخدمات التفصيلية', 'Service items'), `services.${i}.items`)}`,
    `<div class="row">${sw(`services.${i}.on`, L('ظاهرة', 'Visible'))}<button class="iconbtn" onclick="moveIn('services',${i},-1)">${icon('up', 16)}</button><button class="iconbtn" onclick="moveIn('services',${i},1)">${icon('down', 16)}</button></div>`)).join('');
}

/* ---------------- المنهجية ---------------- */
function AD_method() {
  return `<div class="row between tb"><p class="muted">${L('المراحل بتظهر في دائرة الـ ⁦360°⁩ بنفس الترتيب ده.', 'Stages appear on the ⁦360°⁩ ring in this order.')}</p><button class="btn" onclick="D.steps.push({id:uid('st'),en:'New stage',t:T2('مرحلة جديدة','New stage'),d:T2('',''),out:T2('','')});save();render()">${icon('plus', 16)} ${L('مرحلة', 'Stage')}</button></div>`
    + D.steps.map((s, i) => card(`<span class="num">${i + 1}</span> · ${esc(tx(s.t))}`, `${one(L('الاسم بالإنجليزي (بيظهر في الدائرة)', 'English name (shown on the ring)'), `steps.${i}.en`, { ltr: 1 })}${bi(L('الاسم', 'Name'), `steps.${i}.t`)}${bi(L('الوصف', 'Description'), `steps.${i}.d`, { area: 1, rows: 2 })}${bi(L('المُخرج', 'Deliverable'), `steps.${i}.out`)}`,
      `<div class="row"><button class="iconbtn" onclick="moveIn('steps',${i},-1)">${icon('up', 16)}</button><button class="iconbtn" onclick="moveIn('steps',${i},1)">${icon('down', 16)}</button><button class="iconbtn bad" onclick="delIn('steps',${i})">${icon('trash', 16)}</button></div>`)).join('');
}

/* ---------------- واجهة الموقع ---------------- */
function secMove(k, d) { const o = D.home.order, i = o.indexOf(k), j = i + d; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; save(); render(); }
function secToggle(k) { const off = D.home.off; const i = off.indexOf(k); if (i >= 0) off.splice(i, 1); else off.push(k); save(); render(); }
let HE_open = 'hero';
function AD_home() {
  const name = k => { const s = HOME_SECTIONS.find(x => x[0] === k); return s ? L(s[1], s[2]) : k; };
  const order = card(L('ترتيب الأقسام وإظهارها', 'Section order & visibility'), `<div class="secs">${D.home.order.map((k, i) => `<div class="sec ${D.home.off.includes(k) ? 'off' : ''} ${HE_open === k ? 'on' : ''}"><button class="sec-n" onclick="HE_open='${k}';render()">${i + 1}. ${name(k)}</button>
    <button class="iconbtn" onclick="secMove('${k}',-1)">${icon('up', 16)}</button><button class="iconbtn" onclick="secMove('${k}',1)">${icon('down', 16)}</button><button class="iconbtn" onclick="secToggle('${k}')" title="${L('إظهار / إخفاء', 'Show / hide')}">${icon(D.home.off.includes(k) ? 'eyeoff' : 'eye', 16)}</button></div>`).join('')}</div>
    <p class="tiny muted">${L('في العناوين تقدر تحط كلمة بين &lt;em&gt; و &lt;/em&gt; عشان تتلوّن.', 'In titles, wrap a word in &lt;em&gt;&lt;/em&gt; to colour it.')}</p>
    <button class="btn sm ghost" onclick="confirmBox(L('إرجاع كل نصوص الواجهة للنص الافتراضي؟','Reset all homepage text to defaults?'),()=>{D.home=homeDefaults();save();render()})">${L('إرجاع النصوص الافتراضية', 'Reset to defaults')}</button>`);
  const k = HE_open, p = 'home.' + k, B = {
    hero: () => bi(L('السطر الصغير فوق العنوان', 'Badge'), p + '.badge') + bi(L('العنوان', 'Title'), p + '.title') + bi(L('النص', 'Text'), p + '.text', { area: 1 }) + bi(L('الزرار الأساسي', 'Main button'), p + '.btn') + bi(L('الزرار التاني', 'Second button'), p + '.btn2') + biLines(L('الكلمات تحت الأزرار', 'Words under buttons'), p + '.pills'),
    hub: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub', { area: 1, rows: 2 }) + `<p class="small muted">${L('الكروت نفسها بتتعدل من "الخدمات".', 'The cards are edited under “Services”.')}</p>`,
    method: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub', { area: 1, rows: 2 }) + `<p class="small muted">${L('المراحل بتتعدل من "منهجية ⁦360°⁩".', 'Stages are edited under “⁦360°⁩ method”.')}</p>`,
    why: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub', { area: 1, rows: 2 }) + D.home.why.items.map((it, i) => `<div class="sub-card"><div class="row between"><b>${i + 1}</b><div class="row"><div style="width:140px">${icoSel(`${p}.items.${i}.ic`)}</div><button class="iconbtn bad" onclick="delIn('${p}.items',${i})">${icon('trash', 16)}</button></div></div>${bi(L('العنوان', 'Title'), `${p}.items.${i}.t`)}${bi(L('الوصف', 'Text'), `${p}.items.${i}.d`, { area: 1, rows: 2 })}</div>`).join('') + `<button class="btn sm ghost" onclick="D.home.why.items.push({ic:'spark',t:T2('',''),d:T2('','')});save();render()">${icon('plus', 16)} ${L('ميزة', 'Item')}</button>`,
    academy: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub', { area: 1, rows: 2 }) + `<p class="small muted">${L('الدورات بتتعدل من "الأكاديمية والدورات".', 'Courses are edited under “Academy & courses”.')}</p>`,
    markets: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub') + biLines(L('القطاعات', 'Sectors'), p + '.items'),
    faq: () => bi(L('العنوان', 'Title'), p + '.title') + D.home.faq.items.map((it, i) => `<div class="sub-card"><div class="row between"><b>${i + 1}</b><button class="iconbtn bad" onclick="delIn('${p}.items',${i})">${icon('trash', 16)}</button></div>${bi(L('السؤال', 'Question'), `${p}.items.${i}.q`)}${bi(L('الإجابة', 'Answer'), `${p}.items.${i}.a`, { area: 1, rows: 2 })}</div>`).join('') + `<button class="btn sm ghost" onclick="D.home.faq.items.push({q:T2('',''),a:T2('','')});save();render()">${icon('plus', 16)} ${L('سؤال', 'Question')}</button>`,
    cta: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('النص', 'Text'), p + '.text') + bi(L('الزرار', 'Button'), p + '.btn'),
    contact: () => bi(L('العنوان', 'Title'), p + '.title') + bi(L('الوصف', 'Subtitle'), p + '.sub') + `<p class="small muted">${L('البريد والواتساب بيتعدلوا من "التواصل والسوشيال".', 'Email and WhatsApp are edited under “Contact & social”.')}</p>`,
  };
  return `<div class="he-g">${order}${card(name(k), (B[k] || (() => ''))())}</div>`;
}

/* ---------------- الصفحات ---------------- */
let PG_i = 0;
function AD_pages() {
  const i = Math.min(PG_i, D.pages.length - 1);
  return `<div class="chips tb">${D.pages.map((p, k) => `<button class="chip ${k === i ? 'on' : ''}" onclick="PG_i=${k};render()">${esc(tx(p.t))}</button>`).join('')}</div>`
    + card(esc(tx(D.pages[i].t)), `${bi(L('العنوان', 'Title'), `pages.${i}.t`)}${bi(L('المحتوى', 'Content'), `pages.${i}.body`, { area: 1, rows: 12, hint: L('سطر فاضي = فقرة جديدة', 'Blank line = new paragraph') })}`, `<a class="btn sm ghost" href="./#page-${esc(D.pages[i].slug)}" target="_blank" rel="noopener">${icon('ext', 16)} ${L('عرض', 'View')}</a>`);
}

/* ---------------- التواصل والسوشيال ---------------- */
function AD_contact() {
  return card(L('بيانات التواصل', 'Contact details'), `<div class="fg2">${one(L('البريد', 'Email'), 'settings.email', { ltr: 1, type: 'email' })}${one(L('رقم الواتساب', 'WhatsApp number'), 'settings.whatsapp', { ltr: 1, hint: L('بكود الدولة، مثلاً 966512345678', 'with country code, e.g. 966512345678') })}${one(L('رقم الهاتف (اختياري)', 'Phone (optional)'), 'settings.phone', { ltr: 1 })}</div>
    ${bi(L('العنوان', 'Address'), 'settings.address')}${bi(L('مواعيد العمل', 'Working hours'), 'settings.hours')}`)
    + card(L('روابط السوشيال', 'Social links'), `<div class="fg2">${SOCIALS.map(([k, n]) => `<div class="field"><label>${bicon(k, 16)} ${n}</label><input class="input ltr" data-p="settings.social.${k}" value="${qv(D.settings.social[k])}" placeholder="https://"></div>`).join('')}</div><p class="tiny muted">${L('الرابط الفاضي مش بيظهر في الموقع.', 'Empty links are hidden on the site.')}</p>`);
}

/* ---------------- الإعدادات ---------------- */
function AD_settings() {
  return card(L('عام', 'General'), `${sw('settings.academyOn', L('إظهار الأكاديمية', 'Show the Academy'))}<div style="max-width:260px;margin-top:14px">${one(L('هدف الطلبات الشهري', 'Monthly leads goal'), 'settings.monthGoal', { type: 'number' })}</div>`)
    + card(L('الحساب', 'Account'), IS_LIVE ? `<p>${L('داخل بـ', 'Signed in as')} <b class="ltr">${esc(APP.admin.email)}</b></p><p class="small muted">${L('إضافة مدير جديد أو تغيير كلمة المرور من Supabase ← Authentication (شوف SETUP.md).', 'Add admins or change passwords in Supabase → Authentication (see SETUP.md).')}</p>`
      : `<p class="small muted">${L('كلمة مرور النسخة التجريبية موجودة في js/config.js (DEMO_ADMIN_PASS). النسخة الحقيقية بتستخدم حسابات Supabase.', 'The demo password lives in js/config.js (DEMO_ADMIN_PASS). The live version uses Supabase accounts.')}</p>`)
    + card(L('البيانات', 'Data'), `<div class="row"><button class="btn ghost" onclick="copyText(JSON.stringify(Object.assign({},D,{leads:undefined,visits:undefined}),null,1))">${icon('copy', 16)} ${L('نسخ احتياطي للمحتوى (JSON)', 'Back up content (JSON)')}</button>
      ${IS_LIVE ? '' : `<button class="btn bad ghost" onclick="confirmBox(L('مسح كل التعديلات والرجوع للبيانات التجريبية؟','Erase all edits and restore demo data?'),()=>{resetDemo();SVB.dirty=false;render();toast(L('رجعت البيانات التجريبية','Demo data restored'),'ok')})">${L('إعادة البيانات التجريبية', 'Reset demo data')}</button>`}</div>`);
}
