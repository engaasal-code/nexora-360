/* =====================================================================
   شريط "حفظ التغييرات" في لوحة الإدارة
   - أي تعديل في المحتوى مش بيتحفظ لوحده: بيظهر شريط فوق فيه "حفظ التغييرات".
   - بعد الحفظ بيظهر "تم الحفظ ✓ وظهر على الموقع"، ولو فشل بتظهر رسالة.
   - Ctrl+S = حفظ، والمتصفح بيحذّرك لو قفلت الصفحة وفيه تعديلات.
   ===================================================================== */
const SVB = { dirty: false, saving: false, last: null };
const persistRaw = save;                       // التجربة: المتصفح – الحقيقية: السيرفر
const SB_on = () => APP.route === 'admin' && adminIn();
save = function () { if (SB_on()) { if (!SVB.dirty) { SVB.dirty = true; SB_paint(); } return; } persistRaw(); };

async function SB_flush() { if (!IS_LIVE) { persistRaw(); return true; } return await liveSaveSite(); }
async function SB_save() {
  if (SVB.saving) return;
  if (!SVB.dirty) { toast(L('مفيش تغييرات جديدة – كل حاجة محفوظة ✓', 'No new changes – everything is saved ✓'), 'ok'); return; }
  const a = document.activeElement; if (a && a.matches && a.matches('[data-p]')) { clearTimeout(window.__be); bindEdit(a); }
  SVB.saving = true; SB_paint();
  const ok = await SB_flush();
  SVB.saving = false;
  if (ok) { SVB.dirty = false; SVB.last = Date.now(); toast(L('تم حفظ التغييرات ✓ وظهرت على الموقع', 'Changes saved ✓ – live on the site'), 'ok'); }
  else toast(L('مقدرناش نحفظ – راجع الاتصال وجرّب تاني', 'Save failed – check your connection and retry'), 'bad');
  SB_paint();
}
function SB_discard() {
  confirmBox(L('تجاهل كل التعديلات اللي لسه ما اتحفظتش؟', 'Discard all unsaved changes?'), async () => {
    if (IS_LIVE) { try { await liveLoadSite(); } catch (e) { console.error(e); } } else load();
    SVB.dirty = false; render(); toast(L('رجعنا لآخر نسخة محفوظة', 'Back to the last saved version'));
  }, L('تجاهل', 'Discard'));
}
const SB_time = t => new Date(t).toLocaleTimeString(LANG === 'ar' ? 'ar-SA' : 'en-US', { hour: 'numeric', minute: '2-digit' });
function SB_html() {
  if (SVB.saving) return `<div id="savebar" class="savebar on"><span class="sb-dot spin"></span><b>${L('جاري الحفظ…', 'Saving…')}</b></div>`;
  if (SVB.dirty) return `<div id="savebar" class="savebar on"><span class="sb-dot"></span><div class="sb-tx"><b>${L('عندك تعديلات لسه ما اتحفظتش', 'You have unsaved changes')}</b><span class="small">${L('مش هتظهر للزوار غير بعد الحفظ', 'Visitors won’t see them until you save')}</span></div><span class="sp"></span>
    <button class="btn sm ghost" onclick="SB_discard()">${L('تجاهل', 'Discard')}</button><button class="btn sm" onclick="SB_save()">${icon('check', 16)} ${L('حفظ التغييرات', 'Save changes')}</button></div>`;
  return `<div id="savebar" class="savebar ok">${icon('check', 16)} <span>${L('كل التغييرات محفوظة', 'All changes saved')}${SVB.last ? ` · <span class="num">${SB_time(SVB.last)}</span>` : ''}</span></div>`;
}
function SB_paint() { const el = $('#savebar'); if (el) el.outerHTML = SB_html(); }
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && SB_on()) { e.preventDefault(); SB_save(); } });
window.addEventListener('beforeunload', e => { if (SB_on() && SVB.dirty) { e.preventDefault(); e.returnValue = ''; } });
