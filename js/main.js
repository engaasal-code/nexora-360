/* ================= تشغيل الموقع ================= */
function render() {
  document.documentElement.lang = LANG; document.documentElement.dir = LANG === 'ar' ? 'rtl' : 'ltr';
  const root = $('#app');
  if (IS_LIVE && !LIVE.ready) { root.innerHTML = `<div class="boot"><img src="${LOGO_MARK}" alt="" width="96" height="88"><div class="muted">${L('جاري التحميل…', 'Loading…')}</div></div>`; return; }
  let title = 'NEXORA 360 – ' + L('تسويق • ميديا • حلول ذكاء اصطناعي', 'Marketing • Media • AI Solutions');
  try {
    if (APP.route === 'admin') { root.innerHTML = adminIn() ? adminShell() : adminLoginHTML(); title = 'NEXORA 360 – ' + L('لوحة الإدارة', 'Admin'); }
    else if (APP.route === 'course') { root.innerHTML = coursePage(APP.param); const c = D.courses.find(x => x.id === APP.param); if (c) title = tx(c.t) + ' – NEXORA Academy'; }
    else if (APP.route === 'check') { root.innerHTML = checkPage(); title = L('فحص المواقع والمتاجر', 'Website check') + ' – NEXORA 360'; }
    else if (APP.route === 'account') { root.innerHTML = accountPage(); title = L('حسابي', 'My account') + ' – NEXORA 360'; }
    else if (APP.route === 'order') { root.innerHTML = orderPage(APP.param); title = L('متابعة الطلب', 'Your order') + ' – NEXORA 360'; }
    else if (APP.route === 'invoice') { root.innerHTML = invoicePage(APP.param); title = (CK.inv && CK.inv.no ? CK.inv.no : L('فاتورة', 'Invoice')) + ' – NEXORA 360'; }
    else if (APP.route === 'clients') { root.innerHTML = clientsPage(); title = L('عملاؤنا', 'Our clients') + ' – NEXORA 360'; }
    else if (APP.route === 'page') { root.innerHTML = publicPage(APP.param); const p = pageBy(APP.param); if (p) title = tx(p.t) + ' – NEXORA 360'; }
    else root.innerHTML = landingHTML();
  } catch (e) { console.error(e); root.innerHTML = `<div class="wrap pg"><h2>Error</h2><pre>${esc(e.stack)}</pre></div>`; }
  document.title = title;
  homeAfter();
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
window.addEventListener('hashchange', onHash);
loadPrefs();
if (IS_LIVE) {
  D = mergeDefaults({ leads: [], visits: {} }); onHash();
  liveBoot().then(() => { render(); trackVisit(); }).catch(e => { console.error(e); LIVE.ready = true; render(); toast(L('تعذّر الاتصال بالسيرفر – راجع js/config.js', 'Could not reach the server – check js/config.js'), 'bad'); });
} else { load(); admRestore(); onHash(); trackVisit(); }
