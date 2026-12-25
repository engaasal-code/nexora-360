/* =====================================================================
   خدمة فحص المواقع والمتاجر + حساب العميل + المحفظة + الفواتير (واجهة العميل)
   ---------------------------------------------------------------------
   الروابط:  #check            صفحة الخدمة وطلبها      (أو nexora-360.com/check)
             #account          حساب العميل (طلباتي)
             #account-wallet   المحفظة   |  #account-invoices  الفواتير  |  #account-profile  بياناتي
             #order-ID         متابعة طلب واستلام التقرير
             #invoice-ID       الفاتورة (قابلة للطباعة / PDF)
   - النصوص والأسعار بتتعدل من لوحة الإدارة ← "خدمة فحص المواقع".
   - الحسابات والطلبات والرصيد في Supabase (supabase/checks.sql)، والسيرفر هو اللي
     بيحسب السعر والرصيد. المتصفح بيعرض بس.
   - بيانات العملاء محفوظة في CK (مش في D) عشان مستحيل تتحفظ مع محتوى الموقع العام.
   ===================================================================== */
Object.assign(IC, {
  wallet: '<path d="M4 7a2 2 0 0 1 2-2h11v3"/><path d="M4 7v10a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H6a2 2 0 0 1-2-1z"/><circle cx="16" cy="13.5" r="1.2"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7"/>',
  cart: '<path d="M3 4h2l2.5 11h10L20 7H6"/><circle cx="9" cy="19" r="1.5"/><circle cx="16" cy="19" r="1.5"/>',
  gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11"/><path d="M12 9C9 9 7 8 7 6s3-2.5 5 3c2-5.5 5-5 5-3s-2 3-5 3z"/>',
});

/* ---------------- المحتوى الافتراضي ---------------- */
const CK_ICONS = ['users', 'target', 'globe', 'cart', 'megaphone', 'pen', 'chart', 'search', 'mail', 'spark'];
function seedPlans() {
  return [{ id: 'full', on: true, amount: 59, t: T2('الفحص الشامل للموقع أو المتجر', 'Full website or store check'),
    d: T2('فحص كامل لموقع واحد وتقرير جاهز للتنفيذ.', 'A complete check of one website, with a report ready to act on.'),
    inc: [T2('فحص المجالات العشرة كلها', 'All ten areas checked'), T2('مقارنة بمنافسين حقيقيين', 'Comparison with real competitors'), T2('نصوص وإصلاحات جاهزة للنسخ', 'Copy and fixes ready to paste'), T2('خطة حملة إعلانية لقناة واحدة', 'Campaign plan for one ad channel'), T2('خطة عمل مرتبة بالأولوية', 'Action plan in priority order'), T2('مراجعة مجانية واحدة خلال 14 يوم', 'One free revision within 14 days')] }];
}
// كارت = عنوان + شرح + صورة (ثابتة أو GIF). الصيغة القديمة "العنوان|الشرح" بتتحوّل لوحدها، وبتاخد الصورة الأصلية بترتيبها
function ckItems(list, kind, n) {
  return (list || []).map((a, i) => {
    if (a && a.t) return a;
    const cut = l => { const [x, ...y] = String((a && a[l]) || '').split('|'); return [x.trim(), y.join('|').trim()]; }, ar = cut('ar'), en = cut('en');
    return { t: T2(ar[0], en[0]), d: T2(ar[1], en[1]), img: i < n ? `assets/gif/${kind}-${i + 1}.gif` : '' };
  });
}
function seedCheck() {
  return {
    on: true, loyaltyPct: 0, loyaltyDays: 90,
    title: T2('اعرف موقعك <em>بيخسر العميل فين</em>', 'Find out <em>where your website loses customers</em>'),
    sub: T2('فريق NEXORA بيفحص موقعك أو متجرك بعين العميل، ويسلّمك تقرير فيه المشاكل بالدليل، والإصلاح مكتوب، وتبدأ بإيه الأول.', 'The NEXORA team goes through your website or store the way a customer would, then gives you a report with the evidence for each problem, the written fix, and what to do first.'),
    delivery: T2('خلال 3 أيام عمل من تأكيد الدفع', 'Within 3 working days of payment confirmation'),
    refund: T2('تقدر تلغي وتسترد المبلغ كامل قبل ما نبدأ الفحص. ولو التقرير ناقص بنكمّله أو نرجّعلك المبلغ.', 'You can cancel for a full refund before we start. If a report is incomplete, we complete it or refund you.'),
    heroImg: '',
    areas: ckItems([
      T2('العميل والسوق|مين بيشتري منك، وبيدوّر على إيه، وإيه اللي بيخليه يقرر.', 'Customer & market|Who buys from you, what they look for and what makes them decide.'),
      T2('المنافسين|مقارنة بمنافسين حقيقيين في العرض والسعر والتوصيل والثقة.', 'Competitors|A comparison with real competitors on offer, price, delivery and trust.'),
      T2('الموقع والمتجر|مراجعة الصفحات المهمة على الجوال والكمبيوتر: الوضوح والسرعة والعوائق.', 'Website & store|Key pages reviewed on mobile and desktop for clarity, speed and obstacles.'),
      T2('رحلة الشراء|بنمشي نفس خطوات عميلك من أول زيارة لحد الدفع أو التواصل.', 'Buying journey|We take the same steps as your customer, from first visit to payment or contact.'),
      T2('الإعلانات|خطة حملة لقناة واحدة: الجمهور والنصوص والميزانية والتتبع.', 'Advertising|A campaign plan for one channel: audience, copy, budget and tracking.'),
      T2('محتوى السوشيال|أفكار ونصوص منشورات بأسلوب علامتك.', 'Social content|Post ideas and copy in your brand’s voice.'),
      T2('أرقام التسويق|تكلفة البيع اللي تكسب عندها، وإمتى توقف الإعلان أو تكبّره.', 'Marketing numbers|The cost per sale that still makes a profit, and when to stop or scale an ad.'),
      T2('الظهور في البحث|العناوين والأوصاف والمشاكل اللي بتقلل ظهورك في Google.', 'Search visibility|Titles, descriptions and the issues that hold you back on Google.'),
      T2('تحويل الاستفسارات|ردود ورسائل متابعة جاهزة تحوّل السؤال لطلب.', 'Turning enquiries into orders|Ready replies and follow-ups that turn a question into an order.'),
      T2('العلامة والعرض|هل عرضك مفهوم من أول ثواني، ومتّسق في كل مكان؟', 'Brand & offer|Is your offer clear in the first seconds, and consistent everywhere?'),
    ], 'area', 10),
    steps: ckItems([
      T2('اكتب رابط موقعك|والتحدي اللي بتواجهه. مش محتاجين أي كلمة مرور.', 'Send your website link|And your main challenge. We never need a password.'),
      T2('ادفع مرة واحدة|من رصيد محفظتك أو بطريقة الدفع المتاحة. مفيش اشتراك.', 'Pay once|With wallet credit or an available payment method. No subscription.'),
      T2('إحنا بنفحص|وانت بتتابع حالة الطلب من حسابك.', 'We run the check|You follow the order status from your account.'),
      T2('استلم التقرير|المشاكل والإصلاحات وخطة العمل، في حسابك.', 'Get your report|Findings, fixes and the action plan, in your account.'),
    ], 'step', 4),
    challenges: [T2('بيدخلوا الموقع وما بيشتروش', 'People visit but don’t buy'), T2('بصرف على إعلانات من غير نتيجة', 'I spend on ads without results'), T2('المنافسين سابقينّي', 'Competitors are ahead of me'), T2('مش عارف أبدأ التسويق منين', 'I don’t know where to start with marketing'), T2('عايز فحص شامل لكل حاجة', 'I want everything checked')],
    faq: [
      T2('محتاجين كلمات مرور أو دخول على حساباتي؟|لأ. بنفحص الصفحات اللي أي زائر يقدر يشوفها.', 'Do you need passwords or access to my accounts?|No. We check the pages any visitor can see.'),
      T2('هل ده اشتراك شهري؟|لأ، دفعة واحدة لموقع واحد.', 'Is this a monthly subscription?|No, it is one payment for one website.'),
      T2('هتنفذوا الإصلاحات بنفسكم؟|التقرير بيديك الإصلاحات جاهزة. ولو حابب فريقنا ينفذها، نعملك عرض سعر منفصل.', 'Do you apply the fixes yourselves?|The report gives you the fixes ready to use. If you want our team to apply them, we send a separate quote.'),
      T2('بتضمنوا زيادة المبيعات؟|لأ. بنديك تشخيص بالدليل وخطوات واضحة، والنتيجة بتعتمد على التنفيذ والسوق.', 'Do you guarantee more sales?|No. You get an evidence-based diagnosis and clear steps; results depend on execution and the market.'),
    ],
    seller: { name: 'NEXORA 360', cr: '', address: T2('المملكة العربية السعودية', 'Saudi Arabia') },
  };
}
// أي حاجة ناقصة في المحتوى المحفوظ بتتكمّل من الافتراضي
function ckMerge(x) {
  const c = seedCheck(), p = seedPlans();
  x.check = Object.assign({}, c, x.check || {}); x.check.seller = Object.assign({}, c.seller, x.check.seller || {});
  x.check.areas = ckItems(x.check.areas, 'area', 10); x.check.steps = ckItems(x.check.steps, 'step', 4);
  x.plans = Array.isArray(x.plans) ? x.plans.map(s => Object.assign({ inc: [], d: T2('', '') }, p.find(q => q.id === s.id) || {}, s)) : p;
  return x;
}
const ck2 = o => { const [a, ...b] = tx(o).split('|'); return [a.trim(), b.join('|').trim()]; };   // "العنوان|الشرح"
const plansOn = () => (D.plans || []).filter(p => p.on && +p.amount > 0);
// الخدمة بتظهر للزوار بعد ما ملف supabase/checks.sql يتشغّل (هو اللي بيحط علامة dbv)
const ckDb = () => !IS_LIVE || +D.dbv >= 2;
const ckOn = () => !!(ckDb() && D.check && D.check.on !== false && plansOn().length);
const toH = v => Math.round((+v || 0) * 100);
const mh = h => money((+h || 0) / 100);

/* ---------------- قسم الصفحة الرئيسية ---------------- */
SEC.check = function () {
  if (!ckOn()) return '';
  const c = H().check, ps = plansOn(), min = ps.reduce((a, p) => +p.amount < +a.amount ? p : a);
  return `<section class="band alt" id="s-check"><div class="wrap ck-home"><div>${secHead(c, 'start')}
      <ul class="ck-mini">${D.check.areas.slice(0, 6).map((a, i) => `<li>${icon(CK_ICONS[i % 10], 18)}<span>${esc(tx(a.t))}</span></li>`).join('')}</ul>
      <div class="row ck-buy"><div class="ck-price"><small>${ps.length > 1 ? L('ابتداءً من', 'From') : L('دفعة واحدة', 'One payment')}</small><b>${esc(money(min.amount))}</b></div><a class="btn lg" href="#check">${esc(tx(c.btn))} ${icon('arrow', 18, 'flip')}</a></div></div>${ckArt()}</div></section>`;
};
// صورة الكارت. اللي مفعّل "تقليل الحركة" في جهازه بيشوف نسخة ثابتة من الصور الأصلية
function ckPic(x, ic) {
  const u = safeUrl(x.img); if (!u) return `<div class="ck-pic no">${icon(ic, 44)}</div>`;
  const still = /^assets\/gif\/[\w-]+\.gif$/.test(u) ? `<source media="(prefers-reduced-motion:reduce)" srcset="${esc(u.replace(/gif$/, 'webp'))}">` : '';
  return `<div class="ck-pic"><picture>${still}${pic(u, '')}</picture></div>`;
}
function ckArt() {
  if (safeUrl(D.check.heroImg)) return `<div class="ck-himg">${pic(D.check.heroImg, '')}</div>`;
  const rows = [['ok', L('العرض واضح من أول شاشة', 'Offer is clear on the first screen')], ['bad', L('زرار الشراء مش ظاهر على الجوال', 'Buy button is hidden on mobile')], ['warn', L('سعر التوصيل بيظهر متأخر', 'Delivery cost appears too late')], ['ok', L('وسائل التواصل سهلة', 'Contact options are easy to find')]];
  return `<div class="ck-art"><div class="ck-bar"><i></i><i></i><i></i><span class="ltr">your-store.com</span></div><div class="ck-scan" aria-hidden="true"></div>
    <ul>${rows.map(([k, t]) => `<li class="${k}">${icon(k === 'ok' ? 'check' : k === 'bad' ? 'x' : 'clock', 16)}<span>${t}</span></li>`).join('')}</ul><p class="tiny muted">${L('مثال توضيحي لشكل النتائج', 'Illustrative example of findings')}</p></div>`;
}

/* ---------------- الحالة ---------------- */
const CK = { me: null, bal: 0, soon: null, orders: [], events: [], entries: [], invoices: [], loaded: false, loading: false, err: '', mode: 'login', msg: '', inv: null };
const CK_DRAFT = 'nexora_check_draft';
const newKey = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
const ckNew = () => ({ plan: '', url: '', country: 'SA', ch: '', details: '', name: '', phone: '', method: '', wallet: true, key: newKey(), going: false });
let CF = ckNew();
try { CF = Object.assign(CF, JSON.parse(localStorage.getItem(CK_DRAFT) || '{}')); } catch (e) {}
function cf(k, v) { CF[k] = v; try { localStorage.setItem(CK_DRAFT, JSON.stringify(CF)); } catch (e) {} }
function ckClear() { Object.assign(CK, { me: null, bal: 0, soon: null, orders: [], events: [], entries: [], invoices: [], loaded: false, loading: false, err: '', inv: null }); }

async function ckLoad() {
  if (!IS_LIVE || !APP.user || CK.loading) return;
  CK.loading = true; const uidNow = APP.user.id;
  try {
    const m = APP.user.user_metadata || {}, own = t => sbc().from(t).select('*').eq('customer_id', uidNow).limit(1000);
    let r = await sbc().rpc('ensure_customer', { p_name: '', p_phone: '' }); if (r.error) throw r.error;
    CK.me = Array.isArray(r.data) ? r.data[0] : r.data;
    if (!CK.me.name && m.name) { r = await sbc().rpc('ensure_customer', { p_name: String(m.name), p_phone: phoneOk(String(m.phone || '')) ? String(m.phone) : '' }); if (!r.error) CK.me = Array.isArray(r.data) ? r.data[0] : r.data; }
    const w = await sbc().rpc('my_wallet'); if (w.error) throw w.error;   // الأول، عشان ينهي أي رصيد خلصت مدته
    const [o, e, i] = await Promise.all([own('service_orders').order('created_at', { ascending: false }), own('wallet_entries').order('id', { ascending: false }), sbc().rpc('invoice_list', { p_scope: 'mine' })]);
    if (o.error || e.error || i.error) throw o.error || e.error || i.error;
    const b = (w.data || [])[0] || {};
    CK.bal = b.balance_h || 0; CK.soon = b.soon_at ? { h: b.soon_h, at: b.soon_at } : null;
    CK.orders = o.data || []; CK.entries = e.data || []; CK.invoices = i.data || [];
    const ids = CK.orders.map(x => x.id); CK.events = ids.length ? ((await sbc().from('service_order_events').select('*').in('order_id', ids.slice(0, 100)).order('id')).data || []) : [];
    if (!CF.name) CF.name = CK.me.name; if (!CF.phone) CF.phone = CK.me.phone;
    CK.loaded = true; CK.err = '';
  } catch (e) { console.error(e); CK.err = ckErr(e); }
  CK.loading = false;
  if (!APP.user || APP.user.id !== uidNow) ckClear();
}
// بيتنادى من صفحات العميل: يحمّل البيانات مرة واحدة ويعيد الرسم
function ckNeed() { if (IS_LIVE && LIVE.ready && APP.user && !CK.loaded && !CK.loading && !CK.err) ckLoad().then(render); }
async function ckReload() { CK.loaded = false; CK.err = ''; await ckLoad(); render(); }
function ckErr(e) {
  const m = String((e && e.message) || e || '');
  const M = { price_changed: L('السعر اتغيّر – راجع السعر الجديد وأكّد تاني', 'The price has changed – review the new price and confirm again'), too_many: L('عندك طلبات كتير مستنية الدفع. ادفع أو الغي واحد منهم الأول', 'You have several unpaid orders. Pay or cancel one first'), unknown_plan: L('الخدمة دي مش متاحة دلوقتي', 'This service is not available right now'), bad_phone: L('راجع رقم الجوال', 'Check the mobile number'), bad_name: L('راجع الاسم', 'Check the name'), not_signed_in: L('سجّل دخول الأول، واتأكد إنك أكّدت بريدك', 'Sign in first, and make sure your email is confirmed'), bad_status: L('حالة الطلب اتغيّرت – حدّث الصفحة', 'The order status has changed – refresh the page') };
  const k = Object.keys(M).find(x => m.includes(x)); return k ? M[k] : L('حصلت مشكلة – جرّب تاني أو كلمنا على واتساب', 'Something went wrong – try again or message us on WhatsApp');
}

/* ---------------- صفحة الخدمة ---------------- */
const CK_COUNTRIES = [['SA', 'السعودية', 'Saudi Arabia'], ['AE', 'الإمارات', 'UAE'], ['KW', 'الكويت', 'Kuwait'], ['QA', 'قطر', 'Qatar'], ['BH', 'البحرين', 'Bahrain'], ['OM', 'عُمان', 'Oman'], ['EG', 'مصر', 'Egypt'], ['other', 'دولة أخرى', 'Other']];
const ckCountry = k => { const c = CK_COUNTRIES.find(x => x[0] === k); return c ? L(c[1], c[2]) : k; };
const ckPlan = () => plansOn().find(p => p.id === CF.plan) || plansOn()[0];
function checkPage() {
  if (!ckOn()) return siteHeader() + `<main class="wrap pg"><div class="empty">${icon('search', 28)}<div>${L('الخدمة مش متاحة دلوقتي', 'This service is not available right now')}</div><button class="btn" onclick="goHome()">${L('الرئيسية', 'Home')}</button></div></main>` + siteFooter();
  ckNeed(); const c = D.check, ps = plansOn(), p = ckPlan();
  return siteHeader() + `<main class="ck">
    <section class="wrap ck-hero"><div><h1>${rich(tx(c.title))}</h1><p class="lead">${esc(tx(c.sub))}</p>
      <div class="row ck-buy"><button class="btn lg" onclick="ckGo()">${L('اطلب الفحص', 'Order your check')} ${icon('arrow', 18, 'flip')}</button><div class="ck-price"><small>${L('دفعة واحدة', 'One payment')}</small><b>${esc(money(p.amount))}</b></div></div>
      <p class="small muted ck-del">${icon('clock', 16)} ${esc(tx(c.delivery))}</p></div>${ckArt()}</section>
    <section class="band alt"><div class="wrap"><div class="sh"><h2>${L('بنفحص إيه؟', 'What we check')}</h2></div><div class="ck-areas">${c.areas.map((a, i) => `<article>${ckPic(a, CK_ICONS[i % 10])}<div><h3>${esc(tx(a.t))}</h3><p>${esc(tx(a.d))}</p></div></article>`).join('')}</div></div></section>
    <section class="band"><div class="wrap"><div class="sh"><h2>${L('إزاي بتتم الخدمة', 'How it works')}</h2></div><ol class="ck-steps">${c.steps.map((a, i) => `<li>${ckPic(a, 'spark')}<span class="num">${i + 1}</span><h3>${esc(tx(a.t))}</h3><p>${esc(tx(a.d))}</p></li>`).join('')}</ol></div></section>
    <section class="band alt" id="ck-order"><div class="wrap"><div class="sh"><h2>${L('اطلب الفحص', 'Order your check')}</h2></div>${ckForm(ps, p)}</div></section>
    <section class="band"><div class="wrap narrow"><div class="sh"><h2>${L('أسئلة عن الخدمة', 'Questions about the service')}</h2></div>${c.faq.map(f => { const [q, a] = ck2(f); return `<details class="faq"><summary>${esc(q)}${icon('plus', 18)}</summary><p>${esc(a)}</p></details>`; }).join('')}</div></section></main>` + siteFooter();
}
function ckGo() { const e = $('#ck-order'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function ckForm(ps, p) {
  const c = D.check, inp = (k, label, o = {}) => `<div class="field"><label for="k_${k}" class="${o.req ? 'req' : ''}">${label}</label><input class="input ${o.ltr ? 'ltr' : ''}" id="k_${k}" value="${esc(CF[k])}" oninput="cf('${k}',this.value)" maxlength="${o.max || 160}" ${o.a || ''}></div>`;
  return `<form class="ck-form" onsubmit="ckSubmit(event)" novalidate><div class="ck-f">
    ${ps.length > 1 ? `<fieldset class="card"><legend>${L('الخدمة', 'Service')}</legend><div class="pm">${ps.map(x => `<label class="pm-o"><input type="radio" name="k_plan" ${x.id === p.id ? 'checked' : ''} onchange="cf('plan','${esc(x.id)}');render()"><span class="ck-pl"><b>${esc(tx(x.t))}</b><small class="muted">${esc(tx(x.d))}</small></span><b class="nowrap">${esc(money(x.amount))}</b></label>`).join('')}</div></fieldset>` : ''}
    <fieldset class="card"><legend>${L('موقعك', 'Your website')}</legend>
      ${inp('url', L('رابط الموقع أو المتجر', 'Website or store link'), { req: 1, ltr: 1, max: 300, a: 'type="url" inputmode="url" autocomplete="url" placeholder="https://"' })}
      <div class="field"><label for="k_country">${L('السوق المستهدف', 'Target market')}</label><select class="input" id="k_country" onchange="cf('country',this.value)">${CK_COUNTRIES.map(x => `<option value="${x[0]}" ${CF.country === x[0] ? 'selected' : ''}>${L(x[1], x[2])}</option>`).join('')}</select></div>
      <div class="field" role="group" aria-label="${L('أكبر تحدي عندك', 'Your main challenge')}"><label class="req">${L('أكبر تحدي عندك', 'Your main challenge')}</label><div class="ck-chs">${c.challenges.map((x, i) => `<label class="pm-o"><input type="radio" name="k_ch" value="${i}" ${String(CF.ch) === String(i) ? 'checked' : ''} onchange="cf('ch',this.value)"><span>${esc(tx(x))}</span></label>`).join('')}</div></div>
      <div class="field"><label for="k_details">${L('حاجة تحب نعرفها؟ (اختياري)', 'Anything we should know? (optional)')}</label><textarea class="input" id="k_details" rows="3" maxlength="2000" oninput="cf('details',this.value)" placeholder="${L('مثلاً: أهم منتج، متوسط السعر، ميزانية الإعلانات', 'e.g. main product, average price, ad budget')}">${esc(CF.details)}</textarea></div></fieldset>
    ${APP.user ? `<fieldset class="card"><legend>${L('بياناتك', 'Your details')}</legend><div class="fg2">${inp('name', L('الاسم', 'Name'), { req: 1, a: 'autocomplete="name"' })}${inp('phone', L('رقم الجوال', 'Mobile number'), { req: 1, ltr: 1, max: 20, a: 'type="tel" autocomplete="tel" placeholder="05XXXXXXXX"' })}</div><p class="small muted">${L('التقرير والفاتورة هيبقوا في حسابك:', 'Your report and invoice will be in your account:')} <b class="ltr">${esc(APP.user.email)}</b></p></fieldset>` : ''}</div>
    <aside class="card ck-sum" id="ck_sum">${ckSum(p)}</aside></form>`;
}
function ckSum(p) {
  const h = toH(p.amount), use = APP.user && CF.wallet ? Math.min(CK.bal, h) : 0, due = h - use, pm = payOn();
  if (pm.length && !pm.some(m => m.id === CF.method)) CF.method = pm[0].id;
  return `<h3>${esc(tx(p.t))}</h3><ul class="learn">${(p.inc || []).map(i => `<li>${icon('check', 18)}<span>${esc(tx(i))}</span></li>`).join('')}</ul>
    <dl class="ck-tot"><dt>${L('السعر', 'Price')}</dt><dd>${esc(mh(h))}</dd>${use ? `<dt>${L('من رصيد المحفظة', 'Wallet credit')}</dt><dd class="ok">− ${esc(mh(use))}</dd>` : ''}<dt class="t">${L('المطلوب دفعه', 'To pay')}</dt><dd class="t" id="ck_due">${esc(mh(due))}</dd></dl>
    ${APP.user && CK.bal > 0 ? `<label class="swl"><span class="sw"><input type="checkbox" ${CF.wallet ? 'checked' : ''} onchange="cf('wallet',this.checked);ckSumPaint()"><span></span></span><span>${L('استخدم رصيدي', 'Use my credit')} (${esc(mh(CK.bal))})</span></label>` : ''}
    ${APP.user && due > 0 && pm.length > 1 ? `<div class="field"><label>${L('طريقة الدفع', 'Payment method')}</label><div class="pm">${pm.map(m => `<label class="pm-o"><input type="radio" name="k_pm" value="${esc(m.id)}" ${CF.method === m.id ? 'checked' : ''} onchange="cf('method',this.value)"><span>${esc(tx(m.t))}</span></label>`).join('')}</div></div>` : ''}
    <div class="err" id="k_err" role="alert">${esc(CK.err)}</div>
    <button class="btn block lg" type="submit" ${APP.user && !CK.loaded ? 'disabled' : ''}>${!APP.user ? L('كمّل بتسجيل الدخول', 'Continue to sign in') : due > 0 ? L('أكّد الطلب', 'Confirm order') : L('أكّد وادفع من الرصيد', 'Confirm and pay with credit')} ${icon('arrow', 18, 'flip')}</button>
    <p class="tiny muted">${esc(tx(D.check.refund))}</p>`;
}
function ckSumPaint() { const e = $('#ck_sum'); if (e) e.innerHTML = ckSum(ckPlan()); }
function ckUrl(v) { v = String(v || '').trim(); if (v && !/^https?:\/\//i.test(v)) v = 'https://' + v; try { const u = new URL(v); return /^https?:$/.test(u.protocol) && /[^.]\.[^.]{2,}$/.test(u.hostname) && u.href.length <= 300 ? u.href : ''; } catch (e) { return ''; } }
async function ckSubmit(e) {
  e.preventDefault(); const p = ckPlan(), err = $('#k_err'), url = ckUrl(CF.url), bad = [];
  if (!url) bad.push(L('رابط الموقع', 'Website link')); if (CF.ch === '' || !D.check.challenges[+CF.ch]) bad.push(L('التحدي', 'Main challenge'));
  if (APP.user) { if (CF.name.trim().length < 2) bad.push(L('الاسم', 'Name')); if (!phoneOk(CF.phone)) bad.push(L('رقم الجوال', 'Mobile number')); }
  if (bad.length) { err.textContent = L('راجع: ', 'Please check: ') + bad.join(L('، ', ', ')); return; }
  if (!IS_LIVE) { err.textContent = L('الطلب متاح في النسخة الحقيقية بس', 'Ordering is only available on the live version'); return; }
  if (!APP.user) { cf('going', true); location.hash = '#account'; return; }
  const btn = e.target.querySelector('button[type=submit]'); btn.disabled = true; err.textContent = '';
  const due = toH(p.amount) - (CF.wallet ? Math.min(CK.bal, toH(p.amount)) : 0);
  const { data, error } = await sbc().rpc('place_service_order', { p_plan: p.id, p_price_h: toH(p.amount), p_url: url, p_country: CF.country, p_challenge: tx(D.check.challenges[+CF.ch]).slice(0, 200), p_details: CF.details.trim(), p_name: CF.name.trim(), p_phone: CF.phone.trim(), p_method: due > 0 ? CF.method : 'wallet', p_use_wallet: !!CF.wallet, p_key: CF.key });
  if (error) {
    console.error(error); const msg = ckErr(error);
    if (/price_changed|unknown_plan/.test(error.message || '') && !SVB.dirty) { try { await liveLoadSite(); } catch (x) {} render(); const n = $('#k_err'); if (n) n.textContent = msg; else toast(msg, 'bad'); return; }
    err.textContent = msg; btn.disabled = false; return;
  }
  const o = Array.isArray(data) ? data[0] : data;
  CF = ckNew(); try { localStorage.removeItem(CK_DRAFT); } catch (x) {}
  CK.loaded = false; location.hash = '#order-' + o.id; toast(L('تم تسجيل طلبك ✓', 'Your order is registered ✓'), 'ok');
}

/* ---------------- الطلب ---------------- */
const SO_ST = [['pending', 'مستني الدفع', 'Awaiting payment'], ['paid', 'تم الدفع', 'Paid'], ['in_progress', 'جاري الفحص', 'Check in progress'], ['delivered', 'التقرير جاهز', 'Report ready'], ['completed', 'مكتمل', 'Completed'], ['cancelled', 'ملغي', 'Cancelled'], ['refunded', 'مسترد', 'Refunded']];
const soSt = s => { const x = SO_ST.find(a => a[0] === s); return x ? L(x[1], x[2]) : s; };
const soPill = s => `<span class="pill so-${esc(s)}">${soSt(s)}</span>`;
const soTitle = o => tx((o.plan || {}).t);
const ckHost = u => { try { return new URL(u).hostname; } catch (e) { return u; } };
const ckBack = () => `<a class="btn sm ghost" href="#account">${icon('back', 16, 'flip')} ${L('حسابي', 'My account')}</a>`;
const ckWait = () => siteHeader() + `<main class="wrap pg narrow"><div class="empty">${CK.err ? `<div>${esc(CK.err)}</div><button class="btn" onclick="ckReload()">${L('جرّب تاني', 'Try again')}</button>` : L('جاري التحميل…', 'Loading…')}</div></main>` + siteFooter();
function orderPage(id) {
  if (!APP.user) return accountPage(); ckNeed(); if (!CK.loaded) return ckWait();
  const o = CK.orders.find(x => x.id === id);
  if (!o) return siteHeader() + `<main class="wrap pg narrow">${ckBack()}<div class="empty">${L('الطلب ده مش موجود', 'Order not found')}</div></main>` + siteFooter();
  const flow = ['pending', 'paid', 'in_progress', 'delivered', 'completed'], at = flow.indexOf(o.status), ev = CK.events.filter(x => x.order_id === o.id), when = s => { const x = ev.filter(y => y.status === s).pop(); return x ? fmtDate(x.created_at) : ''; };
  const pmx = (D.payMethods || []).find(x => x.id === o.method), m = pmx && (/\d/.test(tx(pmx.details)) || safeUrl(pmx.link)) ? pmx : null, inv = CK.invoices.filter(x => x.order_id === o.id), ready = ['delivered', 'completed'].includes(o.status) && (o.report_url || o.report_file || o.report_text);
  const wa = L('مرحباً NEXORA 360، بخصوص طلب فحص رقم ', 'Hi NEXORA 360, about website check order ') + '#' + o.no + (o.status === 'pending' && m ? '\n' + L('مرفق إيصال الدفع.', 'Payment receipt attached.') : '');
  return siteHeader() + `<main class="wrap pg narrow">${ckBack()}<div class="row between ck-oh"><div><h1>${L('طلب رقم', 'Order')} <span class="num">#${o.no}</span></h1><p class="muted">${esc(soTitle(o))} · <span class="ltr">${esc(ckHost(o.site_url))}</span></p></div>${soPill(o.status)}</div>
    ${at >= 0 ? `<ol class="ck-flow">${flow.map((s, i) => `<li class="${i < at ? 'done' : i === at ? 'now' : ''}"><i>${i < at || o.status === 'completed' ? icon('check', 14) : ''}</i><div><b>${soSt(s)}</b><small class="muted">${i <= at ? when(s) : ''}</small></div></li>`).join('')}</ol>` : `<div class="note bad">${soSt(o.status)} · ${when(o.status)}${o.credit_h ? ' · ' + L('رصيد المحفظة رجعلك', 'Your wallet credit was returned') : ''}</div>`}
    ${o.status === 'pending' ? `<section class="card ac"><h3>${L('كمّل الدفع', 'Complete your payment')}: ${esc(mh(o.due_h))}</h3>${m ? `<div class="pay-box"><b>${esc(tx(m.t))}</b><div>${esc(tx(m.details)).replace(/\n/g, '<br>')}</div>${safeUrl(m.link) ? `<a class="btn" href="${esc(safeUrl(m.link))}" target="_blank" rel="noopener">${L('ادفع الآن', 'Pay now')} ${icon('ext', 16)}</a>` : ''}</div>` : `<p class="muted">${L('هنتواصل معاك على رقم جوالك عشان نتفق على طريقة الدفع.', 'We will contact you on your mobile to arrange payment.')}</p>`}
      <div class="row">${waOk() ? `<a class="btn" href="${waLink(wa)}" target="_blank" rel="noopener">${bicon('whatsapp', 18)} ${m ? L('ابعت إيصال الدفع', 'Send the receipt') : L('كلمنا لتأكيد الدفع', 'Message us to arrange payment')}</a>` : ''}<button class="btn ghost bad" onclick="ckCancel('${esc(o.id)}')">${L('إلغاء الطلب', 'Cancel order')}</button></div>
      <p class="small muted">${L('الفحص بيبدأ بعد ما نأكد وصول المبلغ.', 'The check starts once we confirm your payment.')}</p></section>` : ''}
    ${['paid', 'in_progress'].includes(o.status) ? `<div class="note">${L('موعد التسليم:', 'Delivery:')} ${esc(tx(D.check.delivery))}</div>` : ''}
    ${ready ? `<section class="card ac"><h3>${icon('page', 20)} ${L('تقريرك', 'Your report')}</h3>${o.report_text ? `<div class="ck-rep" dir="auto">${esc(o.report_text)}</div>` : ''}<div class="row">${o.report_file ? `<button class="btn" onclick="ckPdf('${esc(o.report_file)}')">${icon('page', 18)} ${L('افتح التقرير PDF', 'Open the PDF report')}</button>` : ''}${safeUrl(o.report_url) ? `<a class="btn ${o.report_file ? 'ghost' : ''}" href="${esc(safeUrl(o.report_url))}" target="_blank" rel="noopener">${L('افتح رابط التقرير', 'Open the report link')} ${icon('ext', 16)}</a>` : ''}</div></section>` : ''}
    <section class="card ac"><h3>${L('تفاصيل الطلب', 'Order details')}</h3><dl class="dl"><dt>${L('الموقع', 'Website')}</dt><dd><span class="ltr ck-w">${esc(o.site_url)}</span></dd><dt>${L('السوق', 'Market')}</dt><dd>${esc(ckCountry(o.country))}</dd><dt>${L('التحدي', 'Challenge')}</dt><dd>${esc(o.challenge)}</dd>${o.details ? `<dt>${L('ملاحظاتك', 'Your notes')}</dt><dd>${esc(o.details)}</dd>` : ''}<dt>${L('السعر', 'Price')}</dt><dd>${esc(mh(o.amount_h))}</dd>${o.credit_h ? `<dt>${L('من المحفظة', 'Wallet credit')}</dt><dd>${esc(mh(o.credit_h))}</dd>` : ''}<dt>${L('المبلغ المطلوب', 'Amount to pay')}</dt><dd>${esc(mh(o.due_h))}</dd></dl>
      <div class="row">${inv.map(x => `<a class="btn sm ghost" href="#invoice-${esc(x.id)}">${icon('receipt', 16)} ${invName(x)} <span class="ltr">${esc(x.no)}</span></a>`).join('')}${o.status !== 'pending' && waOk() ? `<a class="btn sm ghost" href="${waLink(wa)}" target="_blank" rel="noopener">${bicon('whatsapp', 16)} ${L('اسأل عن الطلب', 'Ask about this order')}</a>` : ''}</div></section></main>` + siteFooter();
}
function ckCancel(id) { confirmBox(L('إلغاء الطلب؟ لو استخدمت رصيد من محفظتك هيرجعلك.', 'Cancel this order? Any wallet credit you used will be returned.'), async () => { const { error } = await sbc().rpc('cancel_service_order', { p_id: id }); if (error) toast(ckErr(error), 'bad'); await ckReload(); }, L('إلغاء الطلب', 'Cancel order')); }
async function ckPdf(path) {
  const w = window.open('', '_blank');
  const { data, error } = await sbc().storage.from('reports').createSignedUrl(path, 300);
  if (error || !data) { if (w) w.close(); return toast(L('مقدرناش نفتح الملف – جرّب تاني', 'Could not open the file – try again'), 'bad'); }
  if (w) { w.opener = null; w.location = data.signedUrl; } else location.href = data.signedUrl;
}

/* ---------------- الفاتورة ---------------- */
const invName = x => x.kind === 'credit_note' ? L('إشعار دائن', 'Credit note') : L('فاتورة', 'Invoice');
const invState = x => x.kind === 'credit_note' ? 'note' : x.voided ? 'void' : x.paid_h >= x.data.total_h ? 'paid' : x.paid_h > 0 ? 'part' : 'open';
const INV_ST = { paid: ['مدفوعة', 'Paid'], part: ['مدفوعة جزئياً', 'Partly paid'], open: ['مستنية الدفع', 'Unpaid'], void: ['ملغاة', 'Cancelled'], note: ['إشعار دائن', 'Credit note'] };
const invSt = s => L(...INV_ST[s]);
const invPill = x => `<span class="pill iv-${invState(x)}">${invSt(invState(x))}</span>`;
const invTitle = x => { const i = x.data.items || []; return tx((i[0] || {}).t) + (i.length > 1 ? ` + ${i.length - 1}` : ''); };
const INV_PM = { wallet: ['المحفظة', 'Wallet credit'], cash: ['نقدي', 'Cash'], card: ['بطاقة', 'Card'] };
const invPm = id => INV_PM[id] ? L(...INV_PM[id]) : (() => { const m = (D.payMethods || []).find(x => x.id === id); return m ? tx(m.t) : L('دفعة', 'Payment'); })();
function invoicePage(id) {
  if (!APP.user) return accountPage();
  const x = CK.inv && CK.inv.id === id ? CK.inv : null;
  if (!x) {
    if (IS_LIVE && LIVE.ready && CK.invReq !== id) { CK.invReq = id; sbc().rpc('invoice_list', { p_scope: 'one', p_id: id }).then(r => { CK.inv = (r.data || [])[0] || { id, none: 1 }; CK.invReq = ''; render(); }); }
    return siteHeader() + `<main class="wrap pg narrow"><div class="empty">${L('جاري التحميل…', 'Loading…')}</div></main>` + siteFooter();
  }
  if (x.none) return siteHeader() + `<main class="wrap pg narrow">${ckBack()}<div class="empty">${L('الفاتورة دي مش موجودة', 'Invoice not found')}</div></main>` + siteFooter();
  const d = x.data, s = d.seller || {}, cn = x.kind === 'credit_note', st = invState(x), wal = x.payments.filter(p => p.method === 'wallet').reduce((a, p) => a + p.amount_h, 0), S = D.settings;
  const day = p => fmtDate(p + 'T12:00:00'), row = (t, v, k = '') => `<div class="${k}"><span>${t}</span><b>${esc(mh(v))}</b></div>`;
  return siteHeader() + `<main class="wrap pg narrow"><div class="row between no-p">${APP.admin ? `<a class="btn sm ghost" href="#admin">${icon('back', 16, 'flip')} ${L('لوحة الإدارة', 'Admin')}</a>` : ckBack()}<button class="btn sm" onclick="window.print()">${icon('page', 16)} ${L('طباعة أو حفظ PDF', 'Print or save as PDF')}</button></div>
    <article class="inv"><header><div class="inv-br"><img src="${LOGO_MARK}" alt="" width="84" height="77"><div><b>${esc(s.name || 'NEXORA 360')}</b><small>${esc(tx(s.address))}${s.cr ? `<br>${L('سجل تجاري', 'CR')}: <span class="ltr">${esc(s.cr)}</span>` : ''}</small></div></div>
        <div class="inv-no"><h1>${invName(x)}</h1><b class="ltr">${esc(x.no)}</b><small>${fmtDate(x.created_at)}</small>${cn ? (x.ref_no ? `<small>${L('عن فاتورة', 'For invoice')} <span class="ltr">${esc(x.ref_no)}</span></small>` : '') : `<b class="iv-t ${st}">${invSt(st)}</b>`}</div></header>
      <div class="inv-to"><div><small>${L('العميل', 'Customer')}</small><b>${esc(d.name)}</b></div><div>${d.phone ? `<small>${L('الجوال', 'Mobile')}</small><b class="ltr">${esc(d.phone)}</b>` : ''}</div><div>${d.email ? `<small>${L('البريد', 'Email')}</small><b class="ltr ck-w">${esc(d.email)}</b>` : ''}</div></div>
      <table><thead><tr><th>${L('البيان', 'Description')}</th><th>${L('الكمية', 'Qty')}</th><th>${L('السعر', 'Price')}</th><th>${L('المبلغ', 'Amount')}</th></tr></thead><tbody>${(d.items || []).map(i => `<tr><td>${esc(tx(i.t))}${i.sub ? `<br><small class="ltr">${esc(ckHost(i.sub))}</small>` : ''}</td><td>${esc(i.qty)}</td><td>${esc(mh(i.price_h))}</td><td><b>${esc(mh(i.qty * i.price_h))}</b></td></tr>`).join('')}</tbody></table>
      <div class="inv-sum">${row(L('الإجمالي', 'Total'), d.total_h, 't')}${cn ? (d.wallet_h ? row(L('رجع لرصيد المحفظة', 'Returned to wallet'), d.wallet_h) : '') + row(L('المبلغ المسترد', 'Amount refunded'), d.cash_h || 0, 't') : (wal ? row(L('من رصيد المحفظة', 'From wallet credit'), wal) : '') + row(L('المدفوع بطرق الدفع', 'Paid by other methods'), x.paid_h - wal) + (x.voided ? '' : row(L('المتبقي', 'Balance due'), d.total_h - x.paid_h, 't'))}</div>
      ${x.payments.length ? `<h3>${L('حركات الدفع', 'Payments')}</h3><table class="inv-pay"><tbody>${x.payments.map(p => `<tr><td>${day(p.paid_on)}</td><td>${esc(invPm(p.method))}</td><td><b>${esc(mh(p.amount_h))}</b></td></tr>`).join('')}</tbody></table>` : ''}
      ${d.note ? `<p class="inv-note">${esc(d.note)}</p>` : ''}
      <footer>${[s.name || 'NEXORA 360', S.email, waOk() ? '+' + waNum() : ''].filter(Boolean).map(t => `<span class="ltr">${esc(t)}</span>`).join(' · ')}</footer></article></main>` + siteFooter();
}

/* ---------------- حساب العميل ---------------- */
function accountPage() {
  if (CK.mode === 'recover' && APP.user) return ckAuth(`<h1>${L('كلمة مرور جديدة', 'New password')}</h1>${pwForm('ckRecSet')}`);
  if (!APP.user) return ckLogin();
  ckNeed(); if (!CK.loaded) return ckWait();
  if (CF.going) { cf('going', false); setTimeout(() => { location.hash = '#check'; setTimeout(ckGo, 80); }, 0); }
  const tab = ['wallet', 'invoices', 'profile'].includes(APP.param) ? APP.param : 'orders', open = CK.orders.filter(o => !['completed', 'cancelled', 'refunded'].includes(o.status)).length;
  const T = { orders: ckOrders, wallet: ckWallet, invoices: ckInvoices, profile: ckProfile };
  return siteHeader() + `<main class="wrap pg"><div class="row between ck-oh"><div><h1>${L('أهلاً', 'Hello')}${CK.me.name ? L('، ', ', ') + esc(CK.me.name.split(' ')[0]) : ''}</h1><p class="muted ltr">${esc(CK.me.email)}</p></div>
      <a class="ck-bal" href="#account-wallet">${icon('wallet', 24)}<span><small>${L('رصيد المحفظة', 'Wallet credit')}</small><b>${esc(mh(CK.bal))}</b></span></a></div>
    <nav class="ck-tabs" aria-label="${L('حسابي', 'My account')}">${[['orders', 'inbox', L('طلباتي', 'Orders')], ['wallet', 'wallet', L('المحفظة', 'Wallet')], ['invoices', 'receipt', L('الفواتير', 'Invoices')], ['profile', 'user', L('بياناتي', 'Profile')]].map(([k, i, t]) => `<a href="#account${k === 'orders' ? '' : '-' + k}" ${k === tab ? 'aria-current="page"' : ''}>${icon(i, 18)}<span>${t}</span>${k === 'orders' && open ? `<em class="num">${open}</em>` : ''}</a>`).join('')}</nav>${T[tab]()}</main>` + siteFooter();
}
const ckEmpty = (i, t) => `<div class="card empty">${icon(i, 28)}<div>${t}</div>${ckOn() ? `<a class="btn" href="#check">${L('اطلب فحص موقعك', 'Order a website check')}</a>` : ''}</div>`;
function ckOrders() {
  if (!CK.orders.length) return ckEmpty('search', L('لسه ماطلبتش أي فحص', 'You have no orders yet'));
  return `<div class="ck-list">${CK.orders.map(o => `<a class="card" href="#order-${esc(o.id)}"><span class="num muted">#${o.no}</span><div><b>${esc(soTitle(o))}</b><small class="muted"><span class="ltr">${esc(ckHost(o.site_url))}</span> · ${fmtDate(o.created_at)}</small></div><b class="nowrap">${esc(mh(o.amount_h))}</b>${soPill(o.status)}</a>`).join('')}</div>${ckOn() ? `<p><a class="btn ghost" href="#check">${icon('plus', 16)} ${L('طلب فحص جديد', 'New check')}</a></p>` : ''}`;
}
function ckEntry(e, orders) {
  const o = orders.find(x => x.id === e.order_id), n = o ? ` <span class="num">#${o.no}</span>` : '';
  const K = { gift: [L('رصيد هدية', 'Gift credit'), 'gift'], loyalty: [L('مكافأة ولاء عن طلب', 'Loyalty reward for order') + n, 'gift'], use: [(e.invoice_id ? L('مدفوع في فاتورة', 'Used on invoice') : o && o.status === 'pending' ? L('محجوز لطلب', 'Reserved for order') : L('مدفوع في طلب', 'Used on order')) + n, 'cart'], return: [(e.invoice_id ? L('رجع من فاتورة', 'Returned from invoice') : L('رجع من طلب', 'Returned from order')) + n, 'back'], expire: [L('انتهت مدته', 'Expired'), 'clock'], remove: [L('خصم من الإدارة', 'Removed by the team') + n, 'x'] }[e.kind] || [e.kind, 'wallet'];
  return `<li>${icon(K[1], 18)}<div><b>${K[0]}</b><small class="muted">${e.reason ? esc(e.reason) + ' · ' : ''}${fmtDT(e.created_at)}</small></div><b class="nowrap ${e.amount_h > 0 ? 'ok' : ''}">${e.amount_h > 0 ? '+' : '−'}${esc(mh(Math.abs(e.amount_h)))}</b></li>`;
}
function ckWallet() {
  const pct = +D.check.loyaltyPct || 0;
  return `<div class="ck-w2"><section class="ck-card"><small>${L('الرصيد المتاح', 'Available credit')}</small><b>${esc(mh(CK.bal))}</b>${CK.soon ? `<span>${esc(mh(CK.soon.h))} ${L('هينتهي يوم', 'expires on')} ${fmtDate(new Date(new Date(CK.soon.at) - 1000).toISOString())}</span>` : ''}</section>
    <section class="card ac"><h3>${L('إزاي تستخدمه؟', 'How to use it')}</h3><p class="muted">${L('الرصيد بيتخصم تلقائي من سعر الخدمة عند الطلب، وتدفع الباقي بس. الرصيد ترويجي، ومابيتحوّلش لفلوس.', 'Credit is taken off the price when you order, and you pay only the rest. It is promotional and cannot be exchanged for cash.')}</p>${pct > 0 ? `<div class="note ok">${icon('gift', 16)} ${L('بترجعلك', 'You get back')} <b class="num">${pct}%</b> ${L('من المبلغ اللي بتدفعه، كرصيد، لما كل طلب يكتمل.', 'of what you pay, as credit, when each order is completed.')}</div>` : ''}</section></div>
    <section class="card ac"><h3>${L('حركات المحفظة', 'Wallet history')}</h3>${CK.entries.length ? `<ul class="ck-ent">${CK.entries.map(e => ckEntry(e, CK.orders)).join('')}</ul>` : `<div class="empty">${L('لسه مفيش حركات', 'No activity yet')}</div>`}</section>`;
}
function ckInvoices() {
  if (!CK.invoices.length) return `<div class="card empty">${icon('receipt', 28)}<div>${L('فواتيرك هتظهر هنا أول ما تصدر', 'Your invoices appear here once issued')}</div></div>`;
  return `<div class="ck-list">${CK.invoices.map(x => `<a class="card" href="#invoice-${esc(x.id)}">${icon('receipt', 20)}<div><b>${invName(x)} <span class="ltr">${esc(x.no)}</span></b><small class="muted">${esc(invTitle(x))} · ${fmtDate(x.created_at)}</small></div><b class="nowrap">${esc(mh(x.data.total_h))}</b>${invPill(x)}</a>`).join('')}</div>`;
}
function ckProfile() {
  return `<section class="card ac"><form onsubmit="ckSaveMe(event)"><div class="fg2"><div class="field"><label for="m_name" class="req">${L('الاسم', 'Name')}</label><input class="input" id="m_name" value="${esc(CK.me.name)}" maxlength="160" autocomplete="name"></div><div class="field"><label for="m_phone">${L('رقم الجوال', 'Mobile number')}</label><input class="input ltr" id="m_phone" type="tel" value="${esc(CK.me.phone)}" maxlength="20" autocomplete="tel"></div></div><div class="err" id="m_err" role="alert"></div><button class="btn" type="submit">${L('حفظ', 'Save')}</button></form></section>
    <div class="row"><button class="btn ghost" onclick="CK.mode='recover';render()">${icon('lock', 16)} ${L('تغيير كلمة المرور', 'Change password')}</button><button class="btn ghost" onclick="ckOut()">${icon('logout', 16)} ${L('تسجيل الخروج', 'Sign out')}</button></div>`;
}
async function ckSaveMe(e) {
  e.preventDefault(); const n = val('m_name'), p = val('m_phone'); if (n.length < 2) { $('#m_err').textContent = L('اكتب الاسم', 'Enter your name'); return; } if (p && !phoneOk(p)) { $('#m_err').textContent = L('راجع رقم الجوال', 'Check the mobile number'); return; }
  const { data, error } = await sbc().rpc('ensure_customer', { p_name: n, p_phone: p }); if (error) { $('#m_err').textContent = ckErr(error); return; }
  CK.me = Array.isArray(data) ? data[0] : data; toast(L('اتحفظ ✓', 'Saved ✓'), 'ok'); render();
}
async function ckOut() { if (SVB.dirty && !confirm(L('فيه تعديلات لسه ما اتحفظتش – تخرج برضه؟', 'You have unsaved changes – sign out anyway?'))) return; SVB.dirty = false; await liveSignOut(); APP.admin = null; APP.user = null; ckClear(); CK.mode = 'login'; goHome(); }

/* ---------------- دخول العميل ---------------- */
function ckAuth(inner) { return siteHeader() + `<main class="wrap pg ck-auth"><div class="card">${inner}</div></main>` + siteFooter(); }
function ckLogin() {
  if (!ckDb() || !IS_LIVE) return ckAuth(`<h1>${L('حسابي', 'My account')}</h1><p class="muted">${L('حسابات العملاء هتتفتح قريب.', 'Customer accounts are opening soon.')}</p>`);
  const em = `<div class="field"><label for="c_email" class="req">${L('البريد الإلكتروني', 'Email')}</label><input class="input ltr" id="c_email" type="email" autocomplete="username" maxlength="160" required></div>`, er = `<div class="err" id="a_err" role="alert"></div>`;
  const msg = CK.msg ? `<div class="note ok">${esc(CK.msg)}</div>` : '', go = CF.going ? `<div class="note">${L('بيانات طلبك محفوظة. ادخل على حسابك وهترجع تكمّل من مكانك.', 'Your order details are saved. Sign in and continue where you left off.')}</div>` : '', to = (m, t) => `<button type="button" class="btn link" onclick="CK.mode='${m}';CK.msg='';render()">${t}</button>`;
  if (CK.mode === 'signup') return ckAuth(`<h1>${L('حساب جديد', 'Create an account')}</h1>${go}${msg || `<form onsubmit="ckSignup(event)"><div class="field"><label for="c_name" class="req">${L('الاسم', 'Name')}</label><input class="input" id="c_name" autocomplete="name" maxlength="160" required></div>${em}${pwFields()}${er}<button class="btn block lg" type="submit">${L('إنشاء الحساب', 'Create account')}</button><p class="tiny muted">${L('بإنشاء الحساب انت موافق على', 'By creating an account you agree to our')} <a href="#page-terms">${L('الشروط', 'terms')}</a> ${L('و', 'and')} <a href="#page-privacy">${L('سياسة الخصوصية', 'privacy policy')}</a>.</p></form>`}<p>${L('عندك حساب؟', 'Already have an account?')} ${to('login', L('سجّل دخول', 'Sign in'))}</p>`);
  if (CK.mode === 'forgot') return ckAuth(`<h1>${L('نسيت كلمة المرور', 'Forgot password')}</h1>${msg || `<form onsubmit="ckForgot(event)"><p class="muted">${L('هنبعتلك رابط تختار بيه كلمة مرور جديدة.', 'We will email you a link to choose a new password.')}</p>${em}${er}<button class="btn block lg" type="submit">${L('ابعت الرابط', 'Send the link')}</button></form>`}<p>${to('login', L('رجوع لتسجيل الدخول', 'Back to sign in'))}</p>`);
  return ckAuth(`<h1>${L('تسجيل الدخول', 'Sign in')}</h1>${go}${msg}<form onsubmit="ckSignin(event)">${em}<div class="field"><label for="c_pass" class="req">${L('كلمة المرور', 'Password')}</label><input class="input ltr" id="c_pass" type="password" autocomplete="current-password" required></div>${er}<button class="btn block lg" type="submit">${L('دخول', 'Sign in')}</button></form><div class="row between">${to('signup', L('إنشاء حساب جديد', 'Create an account'))}${to('forgot', L('نسيت كلمة المرور؟', 'Forgot password?'))}</div>`);
}
async function ckSignin(e) {
  e.preventDefault(); const b = e.target.querySelector('button[type=submit]'), er = $('#a_err'); b.disabled = true; er.textContent = '';
  const { data, error } = await sbc().auth.signInWithPassword({ email: val('c_email').toLowerCase(), password: $('#c_pass').value });
  if (error) { b.disabled = false; er.textContent = /confirm/i.test(error.message) ? L('أكّد بريدك الأول من الرسالة اللي وصلتك', 'Confirm your email first from the message we sent') : L('البريد أو كلمة المرور غلط', 'Wrong email or password'); return; }
  APP.user = data.user; CK.msg = ''; ckClear(); await ckLoad(); render();
}
async function ckSignup(e) {
  e.preventDefault(); const er = $('#a_err'), n = val('c_name'), pw = n.length < 2 ? '' : pwCheck(); if (n.length < 2) { er.textContent = L('اكتب الاسم', 'Enter your name'); return; } if (!pw) return;
  const b = e.target.querySelector('button[type=submit]'); b.disabled = true;
  const { data, error } = await sbc().auth.signUp({ email: val('c_email').toLowerCase(), password: pw, options: { emailRedirectTo: backTo() + '?go=account', data: { name: n, pw_set: true } } });
  if (error) { console.error(error); b.disabled = false; er.textContent = /registered/i.test(error.message) ? L('البريد ده عنده حساب – سجّل دخول', 'This email already has an account – sign in') : /rate|limit|authorized|sending/i.test(error.message) ? L('مقدرناش نبعت رسالة التأكيد – جرّب بعد شوية أو كلمنا على واتساب', 'We could not send the confirmation email – try later or message us on WhatsApp') : L('مقدرناش ننشئ الحساب – راجع البيانات وجرّب تاني', 'Could not create the account – check your details and try again'); return; }
  if (data.session) { APP.user = data.user; ckClear(); await ckLoad(); render(); return; }
  CK.msg = L('قرّبنا نخلص: افتح بريدك واضغط رابط التأكيد. لو عندك حساب بالبريد ده قبل كده، سجّل دخول عادي.', 'Almost done: open your email and click the confirmation link. If you already had an account with this email, just sign in.'); render();
}
async function ckForgot(e) {
  e.preventDefault(); const { error } = await sbc().auth.resetPasswordForEmail(val('c_email').toLowerCase(), { redirectTo: backTo() + '?go=account' });
  if (error) { console.error(error); $('#a_err').textContent = L('مقدرناش نبعت الرابط – جرّب بعد شوية', 'Could not send the link – try again later'); return; }
  CK.msg = L('لو البريد ده عنده حساب، هيوصله رابط خلال دقايق ✓', 'If that email has an account, a link will arrive within minutes ✓'); render();
}
async function ckRecSet(e) { e.preventDefault(); const pw = pwCheck(); if (!pw) return; const er = await liveUpdatePassword(pw); if (er) { $('#a_err').textContent = er; return; } CK.mode = 'login'; toast(L('تم تغيير كلمة المرور ✓', 'Password changed ✓'), 'ok'); render(); }
// رابط التأكيد أو الاستعادة بيرجع على ‎/?go=account
let CK_LINK = /[?&]go=account\b/.test(location.search);
function ckLinkDone() { if (!CK_LINK) return; const h = location.hash; if (/error/.test(h)) { CK.mode = 'login'; toast(L('الرابط ده انتهى أو اتستخدم قبل كده', 'This link has expired or was already used'), 'bad'); } CK_LINK = false; history.replaceState('', '', location.pathname + '#account'); APP.route = 'account'; APP.param = ''; }
