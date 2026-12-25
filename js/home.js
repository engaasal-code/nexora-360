/* =====================================================================
   واجهة الموقع للزوار (nexora-360.com)
   كل النصوص بتتعدل من: لوحة الإدارة ← واجهة الموقع
   البيانات في D.home (ولو فيه حاجة ناقصة بتتكمّل من homeDefaults)
   ===================================================================== */
const HOME_SECTIONS = [
  ['hero', 'البانر الرئيسي', 'Hero'], ['hub', 'الوحدات الست (الخدمات)', 'The six units (services)'], ['check', 'فحص المواقع والمتاجر', 'Website check'], ['method', 'منهجية ⁦360°⁩', '⁦360°⁩ method'],
  ['why', 'ليه NEXORA 360', 'Why NEXORA 360'], ['clients', 'عملاؤنا', 'Our clients'], ['academy', 'الأكاديمية (الدورات)', 'Academy (courses)'], ['markets', 'القطاعات اللي بنخدمها', 'Sectors we serve'],
  ['faq', 'الأسئلة الشائعة', 'FAQ'], ['cta', 'دعوة للتواصل', 'Call to action'], ['contact', 'نموذج التواصل', 'Contact form'],
];
function homeDefaults() {
  return {
    order: HOME_SECTIONS.map(s => s[0]), off: [],
    hero: {
      badge: T2('تسويق • ميديا • حلول ذكاء اصطناعي', 'Marketing • Media • AI Solutions'),
      title: T2('نحوّل البيانات إلى <em>نمو</em> تقدر تقيسه', 'We turn data into <em>growth</em> you can measure'),
      text: T2('من أبحاث السوق للاستراتيجية والإبداع والحملات والتدريب – رؤية ⁦360°⁩ كاملة لعلامتك في السعودية والخليج.', 'From market research to strategy, creative, campaigns and training – a full ⁦360°⁩ view of your brand in Saudi Arabia and the Gulf.'),
      btn: T2('ابدأ مشروعك', 'Start your project'), btn2: T2('استكشف الخدمات', 'Explore services'),
      pills: [T2('استراتيجية', 'Strategy'), T2('إبداع', 'Creativity'), T2('نمو', 'Growth')],
      visual: 'photos', // photos = صور متغيّرة | globe = الكرة المتحركة
      globeSlide: true,
      slides: [{ anim: true, img: '' }, { img: U('1451187580459-43490279c0fa', 1400) }, { img: U('1552664730-d307ca884978', 1400) }, { img: U('1551288049-bebda4e38f71', 1400) }, { img: U('1556761175-b413da4baf72', 1400) }],
    },
    hub: { title: T2('منظومة واحدة… <em>ست وحدات</em> متخصصة', 'One hub, <em>six</em> specialist units'), sub: T2('كل اللي علامتك محتاجاه من أول سؤال لحد آخر نتيجة، تحت سقف واحد.', 'Everything your brand needs, from the first question to the last result, under one roof.') },
    check: { title: T2('افحص موقعك <em>قبل ما تصرف على إعلان</em>', 'Check your website <em>before you spend on ads</em>'), sub: T2('خدمة بدفعة واحدة: فريقنا يفحص موقعك أو متجرك ويسلّمك المشاكل والإصلاحات وخطة العمل.', 'A one-time service: our team checks your website or store and gives you the problems, the fixes and an action plan.'), btn: T2('اطلب الفحص', 'Order a check') },
    method: { title: T2('منهجية <em>⁦360°⁩</em>', 'The <em>⁦360°⁩</em> method'), sub: T2('11 مرحلة بنمشي فيها مع كل عميل، من أبحاث السوق لحد خطة التنفيذ.', '11 stages we walk through with every client, from market research to the action plan.') },
    why: {
      title: T2('ليه <em>NEXORA 360</em>؟', 'Why <em>NEXORA 360</em>?'), sub: T2('السوق مقسوم بين وكالات إبداع وشركات أبحاث – إحنا بنجمع الاتنين.', 'The market is split between creative agencies and research firms – we bring both together.'),
      items: [
        { ic: 'data', img: U('1526628953301-3e589a6a8b74', 800), t: T2('البيانات قبل الإبداع', 'Data before creativity'), d: T2('كل فكرة بتبدأ من بحث وأرقام، مش من تخمين.', 'Every idea starts from research and numbers, not guesswork.') },
        { ic: 'spark', img: U('1677442136019-21780ecad995', 800), t: T2('ذكاء اصطناعي في كل مرحلة', 'AI at every stage'), d: T2('أدوات AI في البحث والمحتوى والتحليل عشان نوصل أسرع وبتكلفة أقل.', 'AI tools in research, content and analysis to move faster for less.') },
        { ic: 'globe', img: U('1584291527935-456e8e2dd734', 800), t: T2('فهم عميق للسوق الخليجي', 'Deep Gulf-market insight'), d: T2('رسائل وقنوات ومواسم مبنية على ثقافة جمهورك في السعودية والخليج.', 'Messages, channels and seasons built on your Saudi and Gulf audience’s culture.') },
        { ic: 'layers', img: U('1557804506-669a67965ba0', 800), t: T2('من الخطة للتنفيذ', 'From plan to execution'), d: T2('نفس الفريق اللي عمل الاستراتيجية هو اللي بينفذها ويقيسها.', 'The team that writes the strategy runs and measures it.') },
      ],
    },
    academy: { title: T2('NEXORA <em>Academy</em>', 'NEXORA <em>Academy</em>'), sub: T2('دورات وورش وأدلة عملية في التسويق والأبحاث والذكاء الاصطناعي.', 'Practical courses, workshops and guides in marketing, research and AI.') },
    markets: {
      title: T2('قطاعات <em>بنخدمها</em>', 'Sectors <em>we serve</em>'), sub: T2('في المملكة العربية السعودية ودول الخليج', 'Across Saudi Arabia and the Gulf'),
      items: [
        { t: T2('التجزئة والتجارة الإلكترونية', 'Retail & e-commerce'), img: U('1441986300917-64674bd600d8', 700) },
        { t: T2('العقارات', 'Real estate'), img: U('1560518883-ce09059eeffa', 700) },
        { t: T2('الصحة والتجميل', 'Health & beauty'), img: U('1576091160550-2173dba999ef', 700) },
        { t: T2('التعليم والتدريب', 'Education & training'), img: U('1524178232363-1fb2b075b655', 700) },
        { t: T2('السياحة والضيافة', 'Tourism & hospitality'), img: U('1566073771259-6a8506099945', 700) },
        { t: T2('الأغذية والمطاعم', 'Food & restaurants'), img: U('1414235077428-338989a2e8c0', 700) },
        { t: T2('التقنية والتطبيقات', 'Tech & apps'), img: U('1518770660439-4636190af475', 700) },
        { t: T2('الرياضة واللياقة', 'Sports & fitness'), img: U('1534438327276-14e5300c3a48', 700) },
        { t: T2('الخدمات المالية', 'Financial services'), img: U('1554224155-6726b3ff858f', 700) },
        { t: T2('الجهات الحكومية وغير الربحية', 'Government & non-profit'), img: U('1486406146926-c627a92ad1ab', 700) }],
    },
    faq: {
      title: T2('الأسئلة <em>الشائعة</em>', 'Frequently asked <em>questions</em>'),
      items: [
        { q: T2('بتشتغلوا مع شركات في أي مرحلة؟', 'Do you work with companies at any stage?'), a: T2('أيوه، من المشاريع الناشئة اللي محتاجة دراسة سوق قبل الإطلاق لحد الشركات الكبيرة اللي محتاجة إعادة تموضع أو حملات.', 'Yes – from start-ups that need market research before launch to large companies that need repositioning or campaigns.') },
        { q: T2('ممكن آخد خدمة واحدة بس؟', 'Can I take just one service?'), a: T2('طبعاً. تقدر تبدأ ببحث سوق أو حملة أو هوية، وتكمل باقي المنظومة وقت ما تحتاج.', 'Of course. Start with research, a campaign or an identity and add the rest when you need it.') },
        { q: T2('إزاي بتقيسوا النتائج؟', 'How do you measure results?'), a: T2('بنتفق على مؤشرات أداء واضحة من أول يوم، وبتوصلك تقارير دورية ولوحة متابعة.', 'We agree clear KPIs from day one, and you get regular reports and a tracking dashboard.') },
        { q: T2('الدورات أونلاين ولا حضوري؟', 'Are courses online or in person?'), a: T2('الاتنين: دورات مسجلة أونلاين، وورش مباشرة، وبرامج مخصصة للشركات.', 'Both: recorded online courses, live workshops and custom corporate programmes.') },
        { q: T2('إيه أول خطوة؟', 'What is the first step?'), a: T2('ابعتلنا من نموذج التواصل أو واتساب، ونرتب مكالمة مجانية نفهم فيها هدفك ونقترح الخطة المناسبة.', 'Message us via the form or WhatsApp and we will book a free call to understand your goal and suggest a plan.') },
      ],
    },
    cta: { title: T2('جاهز تشوف علامتك من <em>كل الزوايا</em>؟', 'Ready to see your brand from <em>every angle</em>?'), text: T2('مكالمة استشارية مجانية مع فريق NEXORA 360.', 'A free consultation call with the NEXORA 360 team.'), btn: T2('احجز مكالمتك', 'Book your call'), img: U('1553877522-43269d4ea984', 1600) },
    clients: { title: T2('عملاء <em>بنفتخر</em> بيهم', 'Clients <em>we’re proud of</em>'), sub: T2('شركات وثقت في NEXORA 360 لبناء نموها.', 'Companies that trusted NEXORA 360 to build their growth.') },
    contact: { title: T2('خلّينا <em>نتكلم</em>', 'Let’s <em>talk</em>'), sub: T2('قولنا عن مشروعك وهنرد عليك خلال يوم عمل.', 'Tell us about your project and we will reply within one business day.') },
  };
}
function homeMerge(saved) {
  const d = homeDefaults(); if (!saved || typeof saved !== 'object') return d;
  const out = Object.assign({}, d, saved);
  Object.keys(d).forEach(k => { if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k])) out[k] = Object.assign({}, d[k], saved[k] || {}); });
  const known = HOME_SECTIONS.map(s => s[0]);
  out.order = Array.isArray(saved.order) ? saved.order.filter(k => known.includes(k)) : [];
  // أي قسم جديد بيتحط بعد القسم اللي قبله في الترتيب الافتراضي (مش في آخر الصفحة)
  known.forEach((k, i) => { if (!out.order.includes(k)) out.order.splice(i ? out.order.indexOf(known[i - 1]) + 1 : 0, 0, k); });
  out.off = Array.isArray(saved.off) ? saved.off : [];
  // اللوجو المتحرك بقى أول صورة في البانر (بيتضاف مرة واحدة للمحتوى المحفوظ قبل كده)
  if (!out.hero.globeSlide) { out.hero.slides = [{ anim: true, img: '' }].concat((out.hero.slides || []).filter(x => !x.anim)); out.hero.globeSlide = true; }
  return out;
}
const H = () => D.home;
const secHead = (o, cls = '') => `<div class="sh ${cls}"><h2>${rich(tx(o.title))}</h2>${tx(o.sub) ? `<p>${esc(tx(o.sub))}</p>` : ''}</div>`;
// صورة بأمان: لو الرابط بايظ بيظهر خلفية متدرجة بدل مكان فاضي
const pic = (src, alt = '', cls = '', eager) => { const u = safeUrl(src); return u ? `<img class="${cls}" src="${esc(u)}" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onerror="this.classList.add('broken')">` : ''; };

/* ---------------- الهيدر والفوتر ---------------- */
function siteHeader() {
  const nav = [['hub', L('الخدمات', 'Services')], ['check', L('فحص المواقع', 'Website check')], ['method', L('المنهجية', 'Method')], ['academy', L('الأكاديمية', 'Academy')], ['clients', L('عملاؤنا', 'Clients')], ['why', L('ليه إحنا', 'Why us')], ['contact', L('تواصل', 'Contact')]]
    .filter(([k]) => !H().off.includes(k) && (k !== 'academy' || D.settings.academyOn) && (k !== 'clients' || clientsOn().length) && (k !== 'check' || ckOn()));
  return `<header class="hdr"><div class="hdr-in">${brandHTML()}
    <nav class="nav ${APP.menu ? 'open' : ''}" aria-label="${L('القائمة', 'Menu')}">${nav.map(([k, t]) => k === 'clients' || k === 'check' ? `<a href="#${k}">${t}</a>` : `<a href="javascript:void 0" onclick="goHome('${k}')">${t}</a>`).join('')}${ckDb() ? `<a class="show-s" href="#account">${L('حسابي', 'My account')}</a>` : ''}</nav>
    <div class="tools">${ckDb() ? `<a class="iconbtn hide-s" href="#account" aria-label="${L('حسابي', 'My account')}" title="${L('حسابي', 'My account')}">${icon('user')}</a>` : ''}${langBtn()}${themeBtn()}<button class="btn sm hide-s" onclick="goHome('contact')">${L('ابدأ مشروعك', 'Start a project')}</button>
    <button class="iconbtn menu-btn" onclick="APP.menu=!APP.menu;$('.nav').classList.toggle('open')" aria-label="${L('القائمة', 'Menu')}">${icon('menu')}</button></div></div></header>`;
}
// شريط التواصل والسوشيال في آخر الموقع
function footStrip() {
  const s = D.settings, pills = [];
  if (waOk()) pills.push(`<a class="fpill" href="${waLink()}" target="_blank" rel="noopener">${bicon('whatsapp', 18)}<span>WhatsApp</span><b class="ltr">+${esc(waNum())}</b></a>`);
  if (s.phone) pills.push(`<a class="fpill" href="tel:${esc(s.phone)}">${icon('phone', 18)}<b class="ltr">${esc(s.phone)}</b></a>`);
  if (s.email) pills.push(`<a class="fpill" href="mailto:${esc(s.email)}">${icon('mail', 18)}<b class="ltr">${esc(s.email)}</b></a>`);
  return `<div class="wrap fstrip">${pills.length ? `<div class="fpills">${pills.join('')}</div>` : ''}<div class="fsoc">${SOCIALS.map(([k, n]) => { const u = safeUrl(s.social[k]); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener" aria-label="${n}" title="${n}" class="s-${k}">${bicon(k, 20)}</a>` : `<span class="off s-${k}" title="${n} – ${L('قريباً', 'coming soon')}" aria-label="${n}">${bicon(k, 20)}</span>`; }).join('')}</div></div>`;
}
function siteFooter() {
  const s = D.settings, soc = SOCIALS.filter(([k]) => safeUrl(s.social[k]));
  const about = pageBy('about');
  return `<footer class="ftr"><div class="wrap ftr-g">
    <div><div class="ftr-brand"><img src="${LOGO_MARK}" alt="" width="56" height="51"><div><b>NEXORA <i>360</i></b><small>Strategy • Creativity • Growth</small></div></div>
      <p class="muted">${esc(tx(about ? about.body : '').split('\n')[0]).slice(0, 220)}</p>
</div>
    <div><h4>${L('الخدمات', 'Services')}</h4>${D.services.filter(x => x.on).map(x => `<a href="javascript:void 0" onclick="goHome('hub')">${esc(x.name)}</a>`).join('')}${ckOn() ? `<a href="#check">${L('فحص المواقع والمتاجر', 'Website check')}</a>` : ''}</div>
    <div><h4>${L('روابط', 'Links')}</h4>${D.pages.map(p => `<a href="#page-${esc(p.slug)}">${esc(tx(p.t))}</a>`).join('')}${clientsOn().length ? `<a href="#clients">${L('عملاؤنا', 'Our clients')}</a>` : ''}${D.settings.academyOn ? `<a href="javascript:void 0" onclick="goHome('academy')">${L('الأكاديمية', 'Academy')}</a>` : ''}</div>
    <div><h4>${L('تواصل معنا', 'Contact')}</h4>
      ${s.email ? `<a href="mailto:${esc(s.email)}">${icon('mail', 16)} <span class="ltr">${esc(s.email)}</span></a>` : ''}
      ${waOk() ? `<a href="${waLink()}" target="_blank" rel="noopener">${bicon('whatsapp', 16)} <span class="ltr">+${esc(waNum())}</span></a>` : ''}
      ${s.phone ? `<a href="tel:${esc(s.phone)}">${icon('phone', 16)} <span class="ltr">${esc(s.phone)}</span></a>` : ''}
      ${tx(s.address) ? `<span>${icon('pin', 16)} ${esc(tx(s.address))}</span>` : ''}
      ${tx(s.hours) ? `<span>${icon('clock', 16)} ${esc(tx(s.hours))}</span>` : ''}</div>
  </div>${footStrip()}<div class="wrap ftr-b"><span>© ${new Date().getFullYear()} NEXORA 360. ${L('جميع الحقوق محفوظة', 'All rights reserved')}.</span><span class="ltr">nexora-360.com</span></div></footer>
  ${D.settings.waOn !== false && waOk() ? `<a class="wa-fab" href="${waLink()}" target="_blank" rel="noopener" aria-label="${L('كلمنا على واتساب', 'Chat with us on WhatsApp')}" title="WhatsApp"><span class="wa-ring"></span>${bicon('whatsapp', 30)}</a>` : ''}${typeof agentHTML === 'function' ? agentHTML() : ''}`;
}

/* ---------------- الأقسام ---------------- */
const SEC = {
  hero() {
    const h = H().hero, slides = (h.slides || []).filter(x => x.anim || safeUrl(x.img)), photos = h.visual !== 'globe' && slides.length;
    let gl = 0;
    const art = photos
      ? `<div class="hero-art photos"><div class="hero-frame">${slides.map((x, i) => x.anim ? `<div class="hs globe-s ${i === 0 ? 'on' : ''}">${gl++ ? '' : '<canvas id="globe"></canvas>'}<img src="${LOGO_MARK}" alt="NEXORA 360" class="hero-logo"></div>` : `<div class="hs ${i === 0 ? 'on' : ''}">${pic(x.img, '', '', i === 0)}</div>`).join('')}<div class="hero-shade"></div></div>
         <div class="hero-badge"><img src="${LOGO_MARK}" alt="" width="54" height="49"><div><b>360°</b><span>${L('رؤية كاملة لعلامتك', 'A full view of your brand')}</span></div></div>
         ${slides.length > 1 ? `<div class="hero-dots">${slides.map((x, i) => `<button class="${i === 0 ? 'on' : ''}" onclick="heroGo(${i},1)" aria-label="${i + 1}"></button>`).join('')}</div>` : ''}</div>`
      : `<div class="hero-art" aria-hidden="true"><canvas id="globe"></canvas><img src="${LOGO_MARK}" alt="" class="hero-logo"></div>`;
    return `<section class="hero" id="s-hero"><div class="wrap hero-g">
      <div class="hero-tx"><span class="badge">${esc(tx(h.badge))}</span><h1>${rich(tx(h.title))}</h1><p class="lead">${esc(tx(h.text))}</p>
        <div class="row"><button class="btn lg" onclick="goHome('contact')">${esc(tx(h.btn))} ${icon('arrow', 18, 'flip')}</button><button class="btn lg ghost" onclick="goHome('hub')">${esc(tx(h.btn2))}</button></div>
        <div class="pills">${(h.pills || []).map(p => `<span>${esc(tx(p))}</span>`).join('<i></i>')}</div></div>${art}
    </div></section>`;
  },
  hub() {
    return `<section class="band" id="s-hub"><div class="wrap">${secHead(H().hub)}
      <div class="hub-top"><span class="hub-core">NEXORA <b>HUB</b></span><span class="muted">Strategy • Creativity • Growth</span></div>
      <div class="hub-g">${D.services.filter(s => s.on).map(s => `<article class="svc">${safeUrl(s.img) ? `<div class="svc-img ph">${pic(s.img, tx(s.t))}</div>` : ''}<div class="svc-in"><div class="svc-h"><span class="svc-ic">${icon(s.ic, 22)}</span><div><h3>${esc(s.name)}</h3><span class="muted">${esc(tx(s.t))}</span></div></div>
        <p>${esc(tx(s.d))}</p><ul>${(s.items || []).map(i => `<li>${icon('check', 16)}<span>${esc(tx(i))}</span></li>`).join('')}</ul>
        <button class="btn sm ghost" onclick="pickService('${esc(s.id)}')">${L('اطلب الخدمة', 'Request this service')}</button></div></article>`).join('')}</div></div></section>`;
  },
  method() {
    return `<section class="band alt" id="s-method"><div class="wrap">${secHead(H().method)}
      <div class="mth"><div class="ring-box" onmouseenter="MT.hover=1" onmouseleave="MT.hover=0"><svg id="ring" viewBox="0 0 400 400" role="img" aria-label="${L('دائرة مراحل المنهجية', 'Method stages ring')}"></svg><div class="ring-c" id="ringc"></div></div>
      <div class="mth-side"><ol class="steps" id="steps"></ol><div class="step-card" id="stepcard" aria-live="polite"></div></div></div></div></section>`;
  },
  why() {
    const w = H().why;
    return `<section class="band" id="s-why"><div class="wrap">${secHead(w)}<div class="why-g">${(w.items || []).map(i => `<div class="why">${safeUrl(i.img) ? `<div class="why-img ph">${pic(i.img, tx(i.t))}<span class="why-ic">${icon(i.ic || 'spark', 22)}</span></div>` : `<span class="why-ic solo">${icon(i.ic || 'spark', 26)}</span>`}<div class="why-in"><h3>${esc(tx(i.t))}</h3><p>${esc(tx(i.d))}</p></div></div>`).join('')}</div></div></section>`;
  },
  clients() {
    const cs = clientsOn(); if (!cs.length) return '';
    return `<section class="band alt" id="s-clients"><div class="wrap">${secHead(H().clients)}<div class="logos">${cs.slice(0, 12).map(c => `<div class="logo-c" title="${esc(c.name)}">${safeUrl(c.logo) ? pic(c.logo, c.name) : `<b>${esc(c.name)}</b>`}</div>`).join('')}</div>
      <div class="center"><a class="btn ghost" href="#clients">${L('كل العملاء ومشاريعهم', 'All clients & projects')} ${icon('arrow', 16, 'flip')}</a></div></div></section>`;
  },
  academy() {
    if (!D.settings.academyOn) return '';
    return `<section class="band alt" id="s-academy"><div class="wrap">${secHead(H().academy)}
      <div class="ac-bar"><label class="ac-search">${icon('search')}<input id="acq" type="search" placeholder="${L('ابحث عن دورة…', 'Search courses…')}" value="${esc(AC.q)}" oninput="AC.q=this.value;acPaint()"></label>
        <div class="chips">${[['all', L('الكل', 'All')]].concat(COURSE_TYPES.map(c => [c[0], L(c[1], c[2])])).map(([k, t]) => `<button class="chip ${AC.type === k ? 'on' : ''}" data-k="${k}" onclick="AC.type='${k}';acPaint()">${t}</button>`).join('')}</div>
        <label class="ac-sort"><span>${L('ترتيب:', 'Sort:')}</span><select id="acs" onchange="AC.sort=this.value;acPaint()">${[['rec', L('الموصى به', 'Recommended')], ['new', L('الأحدث', 'Newest')], ['az', L('أبجدي', 'A–Z')]].map(([k, t]) => `<option value="${k}" ${AC.sort === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <div class="ac-g" id="acg"></div></div></section>`;
  },
  markets() {
    const m = H().markets;
    return `<section class="band" id="s-markets"><div class="wrap">${secHead(m)}<div class="mk-g">${(m.items || []).map(i => { const it = typeof i === 'object' && i.t ? i : { t: i, img: '' }; return `<figure class="mk-c">${safeUrl(it.img) ? `<div class="mk-img ph">${pic(it.img, tx(it.t))}</div>` : `<div class="mk-img ph"></div>`}<figcaption>${esc(tx(it.t))}</figcaption></figure>`; }).join('')}</div></div></section>`;
  },
  faq() {
    const f = H().faq;
    return `<section class="band alt" id="s-faq"><div class="wrap narrow">${secHead(f)}${(f.items || []).map(i => `<details class="faq"><summary>${esc(tx(i.q))}${icon('plus', 18)}</summary><p>${esc(tx(i.a))}</p></details>`).join('')}</div></section>`;
  },
  cta() {
    const c = H().cta;
    return `<section class="band cta-band" id="s-cta"><div class="wrap"><div class="cta">${safeUrl(c.img) ? `<div class="cta-bg">${pic(c.img)}</div>` : ''}<div class="cta-in"><div><span class="badge">NEXORA 360</span><h2>${rich(tx(c.title))}</h2><p>${esc(tx(c.text))}</p></div>
      <div class="cta-act"><button class="btn lg" onclick="goHome('contact')">${esc(tx(c.btn))} ${icon('arrow', 18, 'flip')}</button>${waOk() ? `<a class="btn lg ghost on-dark" href="${waLink()}" target="_blank" rel="noopener">${bicon('whatsapp', 18)} ${L('واتساب', 'WhatsApp')}</a>` : ''}</div></div></div></div></section>`;
  },
  contact() {
    const s = D.settings;
    return `<section class="band" id="s-contact"><div class="wrap ct-g"><div>${secHead(H().contact, 'start')}
      <div class="ct-info">${s.email ? `<div>${icon('mail')}<div><small>${L('البريد', 'Email')}</small><b class="ltr">${esc(s.email)}</b></div></div>` : ''}
      ${waOk() ? `<a href="${waLink()}" target="_blank" rel="noopener">${bicon('whatsapp', 20)}<div><small>${L('واتساب', 'WhatsApp')}</small><b class="ltr">+${esc(waNum())}</b></div></a>` : ''}
      ${tx(s.address) ? `<div>${icon('pin')}<div><small>${L('الموقع', 'Location')}</small><b>${esc(tx(s.address))}</b></div></div>` : ''}
      ${tx(s.hours) ? `<div>${icon('clock')}<div><small>${L('مواعيد العمل', 'Working hours')}</small><b>${esc(tx(s.hours))}</b></div></div>` : ''}</div></div>
      <form class="card ct-form" id="ctf" onsubmit="submitLead(event)" novalidate data-t="${Date.now()}">
        <div class="fg2"><div class="field"><label for="f_name" class="req">${L('الاسم', 'Name')}</label><input class="input" id="f_name" autocomplete="name" maxlength="160" required></div>
        <div class="field"><label for="f_company">${L('الشركة', 'Company')}</label><input class="input" id="f_company" autocomplete="organization" maxlength="160"></div>
        <div class="field"><label for="f_email" class="req">${L('البريد الإلكتروني', 'Email')}</label><input class="input ltr" id="f_email" type="email" autocomplete="email" maxlength="160" required></div>
        <div class="field"><label for="f_phone" class="req">${L('رقم الجوال', 'Mobile number')}</label><input class="input ltr" id="f_phone" type="tel" autocomplete="tel" inputmode="tel" maxlength="20" placeholder="05XXXXXXXX" required></div>
        <div class="field"><label for="f_service">${L('الخدمة', 'Service')}</label><select class="input" id="f_service"><option value="">${L('اختار…', 'Choose…')}</option>${D.services.filter(x => x.on).map(x => `<option value="${esc(x.id)}">${esc(x.name)} – ${esc(tx(x.t))}</option>`).join('')}<option value="other">${L('أخرى', 'Other')}</option></select></div>
        <div class="field"><label for="f_budget">${L('الميزانية التقريبية', 'Approx. budget')}</label><select class="input" id="f_budget">${BUDGETS.map(b => `<option value="${b[0]}">${L(b[1], b[2])}</option>`).join('')}</select></div></div>
        <div class="field"><label for="f_msg" class="req">${L('عن مشروعك', 'About your project')}</label><textarea class="input" id="f_msg" rows="4" maxlength="2000" required></textarea></div>
        <div class="hp" aria-hidden="true"><label for="f_web">Website</label><input id="f_web" tabindex="-1" autocomplete="off"></div>
        <div id="f_err" class="err" role="alert"></div>
        <button class="btn block lg" type="submit">${L('إرسال', 'Send')} ${icon('arrow', 18, 'flip')}</button>
        <p class="tiny muted">${L('بإرسالك النموذج انت موافق على', 'By sending you agree to our')} <a href="#page-privacy">${L('سياسة الخصوصية', 'privacy policy')}</a>.</p></form></div></section>`;
  },
};
const BUDGETS = [['', 'غير محدد', 'Not sure'], ['<20', 'أقل من 20 ألف ر.س', 'Under SAR 20k'], ['20-50', '20 – 50 ألف ر.س', 'SAR 20k – 50k'], ['50+', 'أكتر من 50 ألف ر.س', 'Over SAR 50k'], ['course', 'دورة / تدريب', 'Course / training']];
const budgetName = k => { const b = BUDGETS.find(x => x[0] === k); return b ? L(b[1], b[2]) : k; };

function landingHTML() {
  return siteHeader() + `<main>${H().order.filter(k => !H().off.includes(k) && SEC[k]).map(k => SEC[k]()).join('')}</main>` + siteFooter();
}

/* ---------------- صفحة العملاء ---------------- */
function clientsPage() {
  const cs = clientsOn();
  return siteHeader() + `<main class="wrap pg"><button class="btn sm ghost" onclick="goHome()">${icon('back', 16, 'flip')} ${L('الرئيسية', 'Home')}</button>
    <div class="sh start" style="margin-top:20px">${secHead(H().clients, 'start').replace(/^<div class="sh start">|<\/div>$/g, '')}</div>
    ${cs.length ? `<div class="cl-g">${cs.map(c => `<article class="cl"><div class="cl-logo">${safeUrl(c.logo) ? pic(c.logo, c.name) : `<b>${esc(c.name)}</b>`}</div><div class="cl-b"><h3>${esc(c.name)}</h3>${tx(c.sector) ? `<span class="tag">${esc(tx(c.sector))}</span>` : ''}${tx(c.d) ? `<p>${esc(tx(c.d))}</p>` : ''}${safeUrl(c.url) ? `<a class="small" href="${esc(safeUrl(c.url))}" target="_blank" rel="noopener">${L('زيارة الموقع', 'Visit website')} ${icon('ext', 14)}</a>` : ''}</div></article>`).join('')}</div>`
      : `<div class="empty">${icon('users', 28)}<div>${L('قريباً – بنجهّز قائمة عملائنا', 'Coming soon – we’re preparing our client list')}</div></div>`}
    <div class="center" style="margin-top:28px"><button class="btn lg" onclick="goHome('contact')">${L('انضم لعملائنا', 'Become a client')} ${icon('arrow', 18, 'flip')}</button></div></main>` + siteFooter();
}

/* ---------------- الأكاديمية ---------------- */
const AC = { q: '', type: 'all', sort: 'rec' };
function courseCover(c, big) {
  const h = +c.hue || 210, gid = 'g' + esc(c.id) + (big ? 'b' : '');
  const fallback = `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${h} 85% 52%)"/><stop offset="1" stop-color="hsl(${h + 50} 70% 28%)"/></linearGradient></defs>
    <rect width="320" height="180" fill="url(#${gid})"/>${coverNet(c.id)}<circle cx="250" cy="40" r="70" fill="#fff" opacity=".07"/></svg>`;
  const im = safeUrl(c.img);
  return `<div class="cv ${im ? 'has-img' : ''}" style="--h:${h}">${fallback}${im ? pic(im, tx(c.t)) : `<span class="cv-ic">${icon(c.ic || 'book', big ? 96 : 64)}</span>`}<span class="cv-badge">${icon(c.ic || 'book', 16)}</span><span class="cv-tag">NEXORA Academy</span></div>`;
}
function coverNet(seedStr) {
  let s = 0; for (const ch of String(seedStr)) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const p = Array.from({ length: 14 }, () => [rnd() * 320, rnd() * 180]); let g = '';
  p.forEach((a, i) => p.slice(i + 1).forEach(b => { if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 90) g += `<line x1="${a[0] | 0}" y1="${a[1] | 0}" x2="${b[0] | 0}" y2="${b[1] | 0}"/>`; }));
  return `<g stroke="#fff" stroke-opacity=".18" stroke-width="1">${g}</g><g fill="#fff" fill-opacity=".5">${p.map(a => `<circle cx="${a[0] | 0}" cy="${a[1] | 0}" r="2.2"/>`).join('')}</g>`;
}
function acList() {
  const q = AC.q.trim().toLowerCase();
  let list = D.courses.filter(c => c.on && (AC.type === 'all' || c.type === AC.type) && (!q || (c.t.ar + ' ' + c.t.en + ' ' + c.d.ar + ' ' + c.d.en).toLowerCase().includes(q)));
  if (AC.sort === 'new') list.sort((a, b) => (b.created || '').localeCompare(a.created || ''));
  else if (AC.sort === 'az') list.sort((a, b) => tx(a.t).localeCompare(tx(b.t), LANG));
  else list.sort((a, b) => (a.rank || 0) - (b.rank || 0));
  return list;
}
function acPaint() {
  const g = $('#acg'); if (!g) return; $$('.ac-bar .chip').forEach(b => b.classList.toggle('on', b.dataset.k === AC.type));
  const list = acList();
  g.innerHTML = list.length ? list.map(c => `<article class="crs"><a href="#course-${esc(c.id)}" aria-label="${esc(tx(c.t))}">${courseCover(c)}</a>
    <div class="crs-b"><div class="crs-m"><span class="tag t-${esc(c.type)}">${typeName(c.type)}</span>${tx(c.dur) ? `<span class="muted small">${icon('clock', 14)} ${esc(tx(c.dur))}</span>` : ''}</div>
    <h3>${esc(tx(c.t))}</h3><p>${esc(tx(c.d))}</p>
    <div class="crs-f"><span class="small muted">${L('بواسطة', 'By')} NEXORA Academy</span>${priceOf(c) ? `<b class="price">${esc(priceOf(c))}</b>` : ''}</div>
    <a class="btn sm ghost block" href="#course-${esc(c.id)}">${L('اعرف المزيد', 'Learn more')}</a></div></article>`).join('')
    : `<div class="empty">${icon('search', 28)}<div>${L('مفيش نتائج – جرّب كلمة تانية', 'No results – try another word')}</div></div>`;
}
function coursePage(id) {
  const c = D.courses.find(x => x.id === id && x.on);
  if (!c) return siteHeader() + `<main class="wrap pg"><div class="empty">${icon('book', 28)}<div>${L('الدورة دي مش موجودة', 'Course not found')}</div><button class="btn" onclick="goHome('academy')">${L('كل الدورات', 'All courses')}</button></div></main>` + siteFooter();
  const msg = L('مرحباً NEXORA 360، عايز أعرف تفاصيل: ', 'Hi NEXORA 360, I’d like details about: ') + tx(c.t);
  return siteHeader() + `<main class="wrap pg"><button class="btn sm ghost" onclick="goHome('academy')">${icon('back', 16, 'flip')} ${L('كل الدورات', 'All courses')}</button>
    <div class="cp"><div class="cp-cv">${courseCover(c, true)}</div><div class="cp-tx"><span class="tag t-${esc(c.type)}">${typeName(c.type)}</span><h1>${esc(tx(c.t))}</h1><p class="lead">${esc(tx(c.d))}</p>
      <div class="cp-meta">${tx(c.level) ? `<div><small>${L('المستوى', 'Level')}</small><b>${esc(tx(c.level))}</b></div>` : ''}${tx(c.dur) ? `<div><small>${L('المدة', 'Duration')}</small><b>${esc(tx(c.dur))}</b></div>` : ''}<div><small>${L('السعر', 'Price')}</small><b>${esc(priceOf(c) || L('تواصل معنا', 'Contact us'))}</b></div></div>
      ${(c.learn || []).length ? `<h3>${L('هتتعلم إيه', 'What you’ll learn')}</h3><ul class="learn">${c.learn.map(i => `<li>${icon('check', 18)}<span>${esc(tx(i))}</span></li>`).join('')}</ul>` : ''}
      <div class="row">${safeUrl(c.link) ? `<a class="btn lg" href="${esc(safeUrl(c.link))}" target="_blank" rel="noopener">${L('سجّل الآن', 'Enrol now')} ${icon('ext', 16)}</a>` : canEnroll(c) ? `<button class="btn lg" onclick="enrollOpen('${esc(c.id)}')">${L('اشترك الآن', 'Enrol now')} ${icon('arrow', 18, 'flip')}</button>` : ''}
      ${waOk() ? `<a class="btn lg ${safeUrl(c.link) ? 'ghost' : ''}" href="${waLink(msg)}" target="_blank" rel="noopener">${bicon('whatsapp', 18)} ${L('اسأل على واتساب', 'Ask on WhatsApp')}</a>` : ''}
      <button class="btn lg ghost" onclick="APP.pendingCourse='${esc(c.id)}';goHome('contact')">${L('سجّل اهتمامك', 'Register interest')}</button></div></div></div></main>` + siteFooter();
}
/* ---------------- الاشتراك في دورة (طلب + تعليمات الدفع) ---------------- */
const payOn = () => (D.payMethods || []).filter(m => m.on);
const canEnroll = c => +c.amount > 0 && payOn().length > 0;
function enrollOpen(id) {
  const c = D.courses.find(x => x.id === id); if (!c) return;
  modal(L('الاشتراك في: ', 'Enrol in: ') + tx(c.t), `<form id="enf" onsubmit="enrollSubmit(event,'${esc(c.id)}')" novalidate data-t="${Date.now()}">
    <div class="sum"><span>${esc(tx(c.t))}</span><b>${esc(money(c.amount))}</b></div>
    <div class="fg2"><div class="field"><label for="e_name" class="req">${L('الاسم', 'Name')}</label><input class="input" id="e_name" autocomplete="name" maxlength="160"></div>
    <div class="field"><label for="e_phone" class="req">${L('رقم الجوال', 'Mobile number')}</label><input class="input ltr" id="e_phone" type="tel" autocomplete="tel" maxlength="20" placeholder="05XXXXXXXX"></div></div>
    <div class="field"><label for="e_email" class="req">${L('البريد الإلكتروني', 'Email')}</label><input class="input ltr" id="e_email" type="email" autocomplete="email" maxlength="160"></div>
    <div class="field"><label>${L('طريقة الدفع', 'Payment method')}</label><div class="pm">${payOn().map((m, i) => `<label class="pm-o"><input type="radio" name="e_pm" value="${esc(m.id)}" ${i === 0 ? 'checked' : ''}><span>${esc(tx(m.t))}</span></label>`).join('')}</div></div>
    <div class="hp" aria-hidden="true"><input id="e_web" tabindex="-1" autocomplete="off"></div>
    <div class="err" id="e_err" role="alert"></div><button class="btn block lg" type="submit">${L('تأكيد الطلب', 'Confirm order')}</button></form>`, '', { noFocus: false });
}
async function enrollSubmit(e, id) {
  e.preventDefault(); const c = D.courses.find(x => x.id === id), f = $('#enf');
  if (val('e_web') || Date.now() - (+f.dataset.t || 0) < 2500) return closeModal();
  const o = { name: val('e_name'), phone: val('e_phone'), email: val('e_email'), method: (f.querySelector('[name=e_pm]:checked') || {}).value || '' };
  const bad = []; if (o.name.length < 2) bad.push(L('الاسم', 'Name')); if (!phoneOk(o.phone)) bad.push(L('رقم الجوال', 'Mobile')); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(o.email)) bad.push(L('البريد', 'Email'));
  if (bad.length) { $('#e_err').textContent = L('راجع: ', 'Please check: ') + bad.join('، '); return; }
  const order = Object.assign({ id: uid('or'), at: new Date().toISOString(), courseId: c.id, course: tx(c.t), amount: +c.amount, status: 'pending', note: '' }, o);
  f.querySelector('button[type=submit]').disabled = true;
  const ok = await addOrder(order);
  if (!ok) { $('#e_err').textContent = L('حصلت مشكلة – جرّب تاني أو كلمنا على واتساب', 'Something went wrong – retry or WhatsApp us'); f.querySelector('button[type=submit]').disabled = false; return; }
  const m = (D.payMethods || []).find(x => x.id === o.method) || {};
  const wa = L('مرحباً، سجلت في دورة ', 'Hi, I enrolled in ') + tx(c.t) + ' – ' + money(c.amount) + '\n' + L('الاسم: ', 'Name: ') + o.name + '\n' + L('مرفق إيصال الدفع.', 'Payment receipt attached.');
  $('.mdl-b').innerHTML = `<div class="done">${icon('check', 40)}<h3>${L('تم تسجيل طلبك ✓', 'Your order is registered ✓')}</h3><p class="muted">${L('كمّل الدفع بالطريقة دي، وبعد التأكيد هنبعتلك تفاصيل الدورة على إيميلك.', 'Complete the payment below; once confirmed we will email you the course details.')}</p>
    <div class="pay-box"><b>${esc(tx(m.t))} · ${esc(money(c.amount))}</b><div>${esc(tx(m.details)).replace(/\n/g, '<br>')}</div>${safeUrl(m.link) ? `<a class="btn" href="${esc(safeUrl(m.link))}" target="_blank" rel="noopener">${L('ادفع الآن', 'Pay now')} ${icon('ext', 16)}</a>` : ''}</div>
    ${waOk() ? `<a class="btn ghost" href="${waLink(wa)}" target="_blank" rel="noopener">${bicon('whatsapp', 18)} ${L('ابعت إيصال الدفع على واتساب', 'Send the receipt on WhatsApp')}</a>` : ''}</div>`;
}
function publicPage(slug) {
  const p = pageBy(slug);
  return siteHeader() + `<main class="wrap pg narrow">${p ? `<h1>${esc(tx(p.t))}</h1><div class="prose">${esc(tx(p.body)).split(/\n{2,}/).map(par => `<p>${par.replace(/\n/g, '<br>')}</p>`).join('')}</div>` : `<div class="empty">${L('الصفحة مش موجودة', 'Page not found')}</div>`}
    <button class="btn ghost" onclick="goHome()">${icon('back', 16, 'flip')} ${L('الرئيسية', 'Home')}</button></main>` + siteFooter();
}

/* ---------------- نموذج التواصل (البريد والجوال إجباريين + حماية من السبام) ---------------- */
function pickService(id) { goHome('contact'); setTimeout(() => { const s = $('#f_service'); if (s) s.value = id; }, 350); }
const phoneOk = p => { const d = p.replace(/[\s\-()]/g, ''); return /^\+?\d{8,15}$/.test(d); };
async function submitLead(e) {
  e.preventDefault();
  const form = $('#ctf');
  // فخ للبرامج الآلية: خانة مخفية لو اتملت، أو إرسال أسرع من 3 ثواني من فتح الصفحة
  if (val('f_web') || Date.now() - (+form.dataset.t || 0) < 3000) { form.innerHTML = `<div class="done">${icon('check', 40)}<h3>${L('وصلتنا رسالتك ✓', 'Message received ✓')}</h3></div>`; return; }
  try { const last = +localStorage.getItem('nexora_lead_t') || 0; if (Date.now() - last < 60000) { $('#f_err').textContent = L('استنى دقيقة قبل ما تبعت رسالة تانية', 'Please wait a minute before sending another message'); return; } } catch (x) {}
  const f = { name: val('f_name'), company: val('f_company'), email: val('f_email'), phone: val('f_phone'), service: val('f_service'), budget: val('f_budget'), msg: val('f_msg') };
  const bad = [];
  if (f.name.length < 2) bad.push(['f_name', L('الاسم', 'Name')]);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) bad.push(['f_email', L('البريد الإلكتروني', 'Email')]);
  if (!phoneOk(f.phone)) bad.push(['f_phone', L('رقم الجوال', 'Mobile number')]);
  if (f.msg.length < 5) bad.push(['f_msg', L('الرسالة', 'Message')]);
  $$('#ctf .input').forEach(i => i.classList.remove('bad'));
  if (bad.length) { bad.forEach(([id]) => $('#' + id).classList.add('bad')); $('#f_err').textContent = L('راجع الخانات دي: ', 'Please check: ') + bad.map(b => b[1]).join('، '); $('#' + bad[0][0]).focus(); return; }
  Object.keys(f).forEach(k => f[k] = f[k].slice(0, k === 'msg' ? 2000 : 160));
  const btn = $('#ctf button[type=submit]'); btn.disabled = true;
  const lead = Object.assign({ id: uid('ld'), at: new Date().toISOString(), status: 'new', note: '', lang: LANG }, f);
  const ok = await addLead(lead);
  btn.disabled = false;
  if (!ok) { $('#f_err').textContent = L('حصلت مشكلة في الإرسال – جرّب تاني أو كلمنا على واتساب', 'Sending failed – try again or WhatsApp us'); return; }
  try { localStorage.setItem('nexora_lead_t', Date.now()); } catch (x) {}
  const sv = svcById(f.service);
  const wa = `${L('مرحباً NEXORA 360', 'Hi NEXORA 360')}\n${L('الاسم', 'Name')}: ${f.name}${f.company ? '\n' + L('الشركة', 'Company') + ': ' + f.company : ''}${sv ? '\n' + L('الخدمة', 'Service') + ': ' + sv.name : ''}\n${f.msg}`;
  form.innerHTML = `<div class="done">${icon('check', 40)}<h3>${L('وصلتنا رسالتك ✓', 'Message received ✓')}</h3><p class="muted">${L('شكراً يا ', 'Thank you, ')}${esc(f.name)}. ${L('فريقنا هيتواصل معاك خلال يوم عمل.', 'Our team will contact you within one business day.')}</p>
    ${waOk() ? `<a class="btn" href="${waLink(wa)}" target="_blank" rel="noopener">${bicon('whatsapp', 18)} ${L('كمّل على واتساب', 'Continue on WhatsApp')}</a>` : ''}</div>`;
}

/* ---------------- دائرة المنهجية ----------------
   بتلف لوحدها: كل مرحلة بتظهر لمدة (الإعدادات ← سرعة الدائرة، الافتراضي ثانية)،
   والضغط على أي مرحلة بيوقفها 8 ثواني وبعدين تكمّل. الوقوف بالماوس عليها بيوقفها برضو. */
const MT = { i: 0, timer: null, pause: 0, hover: 0 };
function mthPaint() {
  const svg = $('#ring'); if (!svg) return;
  const st = D.steps, n = st.length || 1, R = 160, c = 200, act = MT.i % n;
  const pos = k => { const a = (k / n) * Math.PI * 2 - Math.PI / 2; return [c + R * Math.cos(a), c + R * Math.sin(a)]; };
  const arcEnd = pos(act), large = act / n > 0.5 ? 1 : 0;
  const arc = act === 0 ? '' : `<path d="M ${c} ${c - R} A ${R} ${R} 0 ${large} 1 ${arcEnd[0].toFixed(1)} ${arcEnd[1].toFixed(1)}" fill="none" stroke="url(#rg)" stroke-width="6" stroke-linecap="round"/>`;
  svg.innerHTML = `<defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--c1)"/><stop offset="1" stop-color="var(--c2)"/></linearGradient></defs>
    <circle cx="${c}" cy="${c}" r="${R}" fill="none" stroke="var(--line)" stroke-width="6"/>${arc}
    <circle cx="${c}" cy="${c}" r="${R - 38}" fill="none" stroke="var(--line)" stroke-dasharray="2 7"/>
    ${st.map((s, k) => { const [x, y] = pos(k), on = k === act, past = k < act; return `<g class="rn ${on ? 'on' : ''}" tabindex="0" role="button" aria-label="${esc(tx(s.t))}" onclick="mthGo(${k},1)" onkeydown="if(event.key==='Enter')mthGo(${k},1)">
      <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${on ? 23 : 17}" fill="${on ? 'url(#rg)' : 'var(--card)'}" stroke="${on || past ? 'var(--c1)' : 'var(--line)'}" stroke-width="2.5"/>
      <text x="${x.toFixed(1)}" y="${(y + 5).toFixed(1)}" text-anchor="middle" font-size="${on ? 15 : 13}" font-weight="700" fill="${on ? '#fff' : past ? 'var(--c1t)' : 'var(--ink)'}">${k + 1}</text></g>`; }).join('')}`;
  const s = st[act]; if (!s) return;
  $('#ringc').innerHTML = `<b>360°</b><span class="ltr">${esc(s.en)}</span><small>${act + 1} / ${n}</small>`;
  $('#steps').innerHTML = st.map((x, k) => `<li class="${k === act ? 'on' : ''}"><button onclick="mthGo(${k},1)"><span class="n">${k + 1}</span><span>${esc(tx(x.t))}</span></button></li>`).join('');
  $('#stepcard').innerHTML = `<small class="ltr">${esc(s.en)}</small><h3>${esc(tx(s.t))}</h3><p>${esc(tx(s.d))}</p>${tx(s.out) ? `<div class="out">${icon('page', 16)} <b>${esc(tx(s.out))}</b></div>` : ''}`;
}
function mthGo(k, user) { MT.i = k; if (user) MT.pause = Date.now() + 8000; mthPaint(); }
function mthInit() {
  clearInterval(MT.timer); mthPaint();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ms = Math.max(0.5, Math.min(10, +D.settings.ringSec || 1)) * 1000;
  MT.timer = setInterval(() => { if (!$('#ring')) return clearInterval(MT.timer); if (document.hidden || MT.hover || Date.now() < MT.pause) return; mthGo((MT.i + 1) % (D.steps.length || 1)); }, ms);
}

/* ---------------- صور البانر المتغيّرة ---------------- */
const HS = { i: 0, timer: null, pause: 0 };
function heroGo(i, user) { const s = $$('.hs'), d = $$('.hero-dots button'); if (!s.length) return; HS.i = (i + s.length) % s.length; s.forEach((x, k) => x.classList.toggle('on', k === HS.i)); d.forEach((x, k) => x.classList.toggle('on', k === HS.i)); if (user) HS.pause = Date.now() + 10000; }
function heroInit() {
  clearInterval(HS.timer); HS.i = 0;
  if ($$('.hs').length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  HS.timer = setInterval(() => { if (!$('.hs')) return clearInterval(HS.timer); if (document.hidden || Date.now() < HS.pause) return; heroGo(HS.i + 1); }, 5000);
}

/* ---------------- الكرة الأرضية المتحركة (لو البانر على وضع globe) ---------------- */
let GLOBE = null;
function globeInit() {
  const cv = $('#globe'); if (!cv) return; if (GLOBE) cancelAnimationFrame(GLOBE.raf);
  const ctx = cv.getContext('2d'), N = 110, pts = [], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = Math.PI * (3 - Math.sqrt(5)) * i; pts.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
  const G = GLOBE = { raf: 0, a: 0.6 };
  function frame() {
    if (!cv.isConnected) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), W = cv.clientWidth, Hh = cv.clientHeight;
    if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = Hh * dpr; }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, Hh);
    const R = Math.min(W, Hh) * 0.355, cx = W / 2, cy = Hh / 2, ca = Math.cos(G.a), sa = Math.sin(G.a), tilt = 0.35, ct = Math.cos(tilt), st = Math.sin(tilt);
    const P = pts.map(([x, y, z]) => { const x1 = x * ca + z * sa, z1 = -x * sa + z * ca, y1 = y * ct - z1 * st, z2 = y * st + z1 * ct; return [cx + x1 * R, cy + y1 * R, z2]; });
    const dark = isDark();
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const a = pts[i], b = pts[j], d = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
      if (d < 0.09) { const z = (P[i][2] + P[j][2]) / 2, al = (z + 1.2) / 2.2 * (dark ? 0.5 : 0.42); ctx.strokeStyle = `rgba(${z > 0 ? '56,189,248' : '139,92,246'},${al.toFixed(3)})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.stroke(); }
    }
    P.forEach(([x, y, z]) => { const s = 1.2 + (z + 1) * 1.3; ctx.fillStyle = z > 0 ? `rgba(56,189,248,${(0.45 + z * 0.5).toFixed(2)})` : `rgba(139,92,246,${(0.25 + (z + 1) * 0.2).toFixed(2)})`; ctx.beginPath(); ctx.arc(x, y, s, 0, 7); ctx.fill(); });
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.18);
    const gr = ctx.createLinearGradient(-R * 1.25, 0, R * 1.25, 0); gr.addColorStop(0, '#38bdf8'); gr.addColorStop(1, '#8b5cf6');
    ctx.strokeStyle = gr; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.22, R * 0.3, 0, 0.15, Math.PI * 2 - 0.35); ctx.stroke();
    const ea = Math.PI * 2 - 0.35, ex = Math.cos(ea) * R * 1.22, ey = Math.sin(ea) * R * 0.3;
    ctx.fillStyle = '#8b5cf6'; ctx.beginPath(); ctx.moveTo(ex + 12, ey - 1); ctx.lineTo(ex - 6, ey - 10); ctx.lineTo(ex - 4, ey + 9); ctx.closePath(); ctx.fill(); ctx.restore();
    if (!still) { G.a += 0.0028; G.raf = requestAnimationFrame(frame); }
  }
  frame();
  if (still) window.addEventListener('resize', frame, { once: true });
}
function homeAfter() {
  bgInit();
  if (typeof AG !== 'undefined' && AG.open) agPaint();
  if (APP.route === 'home') { globeInit(); heroInit(); mthInit(); acPaint(); }
  if (APP.pendingCourse) { const c = D.courses.find(x => x.id === APP.pendingCourse); APP.pendingCourse = null; setTimeout(() => { const m = $('#f_msg'), b = $('#f_budget'); if (m && c) { m.value = L('مهتم بـ: ', 'Interested in: ') + tx(c.t); } if (b) b.value = 'course'; }, 60); }
}

/* ---------------- الخلفية المتحركة لكل الموقع ----------------
   شبكة نقط (سماوي + بنفسجي) بتتحرك ببطء وتتوصل بخطوط + إضاءات ناعمة متحركة،
   وبتتفاعل مع حركة الماوس. بتقف لوحدها لما التاب يبقى مش ظاهر،
   وبتبقى ثابتة لو الجهاز مفعّل "تقليل الحركة". تتقفل من الإدارة ← الإعدادات العامة. */
const BG = { cv: null, raf: 0, pts: [], mouse: null, t: 0 };
function bgOn() { return APP.route !== 'admin' && D && D.settings && D.settings.bgAnim !== false; }
function bgInit() {
  if (!bgOn()) { if (BG.cv) BG.cv.style.display = 'none'; document.documentElement.classList.remove('has-bg'); return; }
  document.documentElement.classList.add('has-bg');
  if (!BG.cv) {
    BG.cv = document.createElement('canvas'); BG.cv.id = 'bgfx'; BG.cv.setAttribute('aria-hidden', 'true'); document.body.prepend(BG.cv);
    window.addEventListener('resize', bgSize, { passive: true });
    window.addEventListener('pointermove', e => { BG.mouse = [e.clientX, e.clientY]; }, { passive: true });
    window.addEventListener('pointerleave', () => { BG.mouse = null; });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && bgOn()) bgLoop(); });
    bgSize();
  }
  BG.cv.style.display = '';
  if (!BG.raf) bgLoop();
}
function bgSize() {
  const cv = BG.cv; if (!cv) return;
  const dpr = Math.min(1.5, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  const n = Math.round(Math.min(110, Math.max(28, W * H / 15000)));
  const rnd = (a, b) => a + Math.random() * (b - a);
  BG.pts = Array.from({ length: n }, () => ({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-0.22, 0.22), vy: rnd(-0.22, 0.22), r: rnd(1, 2.4), c: Math.random() < 0.62 ? 0 : 1 }));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) bgFrame(true);
}
function bgFrame(still) {
  const cv = BG.cv, ctx = cv.getContext('2d'), W = innerWidth, H = innerHeight, dark = isDark();
  const C = dark ? [[56, 189, 248], [139, 92, 246]] : [[14, 165, 233], [124, 58, 237]], A = dark ? 1 : 0.7;
  ctx.clearRect(0, 0, W, H);
  // إضاءات ناعمة بتتحرك
  const t = BG.t;
  [[0.18 + 0.08 * Math.sin(t * 0.00021), 0.25 + 0.1 * Math.cos(t * 0.00017), 0.55, C[1], 0.16], [0.82 + 0.07 * Math.cos(t * 0.00019), 0.7 + 0.1 * Math.sin(t * 0.00023), 0.5, C[0], 0.13], [0.55 + 0.1 * Math.sin(t * 0.00013), 0.05 + 0.06 * Math.cos(t * 0.00029), 0.4, C[0], 0.08]].forEach(([fx, fy, fr, c, a]) => {
    const x = fx * W, y = fy * H, r = fr * Math.max(W, H), g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${c},${a * A})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  });
  const P = BG.pts, D2 = 140 * 140, M = BG.mouse;
  if (!still) P.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if (M) { const dx = M[0] - p.x, dy = M[1] - p.y, d = dx * dx + dy * dy; if (d < 180 * 180 && d > 1) { p.x += dx / Math.sqrt(d) * 0.18; p.y += dy / Math.sqrt(d) * 0.18; } }
    if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
    if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
  });
  ctx.lineWidth = 1;
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
    const a = P[i], b = P[j], dx = a.x - b.x, dy = a.y - b.y, d = dx * dx + dy * dy;
    if (d < D2) { const al = (1 - d / D2) * 0.32 * A; ctx.strokeStyle = `rgba(${C[a.c]},${al.toFixed(3)})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
  }
  if (M) P.forEach(p => { const dx = M[0] - p.x, dy = M[1] - p.y, d = dx * dx + dy * dy; if (d < 170 * 170) { ctx.strokeStyle = `rgba(${C[0]},${((1 - d / 28900) * 0.45 * A).toFixed(3)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(M[0], M[1]); ctx.stroke(); } });
  P.forEach(p => { ctx.fillStyle = `rgba(${C[p.c]},${(0.75 * A).toFixed(2)})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); });
}
function bgLoop() {
  cancelAnimationFrame(BG.raf); BG.raf = 0;
  if (!BG.cv || !bgOn()) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { bgFrame(true); return; }
  const step = ts => { if (document.hidden || !bgOn()) { BG.raf = 0; return; } BG.t = ts; bgFrame(false); BG.raf = requestAnimationFrame(step); };
  BG.raf = requestAnimationFrame(step);
}
