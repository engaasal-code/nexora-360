/* =====================================================================
   NEXORA 360 – البيانات الأساسية والأدوات المشتركة
   ---------------------------------------------------------------------
   - كل محتوى الموقع (النصوص، الخدمات، المنهجية، الدورات، الصفحات، السوشيال)
     محفوظ في كائن واحد اسمه D، ويتعدّل من لوحة الإدارة (#admin).
   - النسخة التجريبية: D محفوظ في متصفح كل شخص (localStorage).
   - النسخة الحقيقية: D محفوظ في Supabase (جدول site_data) – شوف SETUP.md.
   - لو عدّلت القيم الافتراضية هنا وانت في النسخة التجريبية:
     افتح لوحة الإدارة ← الإعدادات ← "إعادة البيانات التجريبية".
   ===================================================================== */
const STORE_KEY = 'nexora_demo_v2';
let LANG = 'en';   // لغة الموقع الافتراضية: إنجليزي – الزائر يقدر يختار العربي من فوق
const L = (ar, en) => (LANG === 'ar' ? ar : en);
const T2 = (ar, en) => ({ ar, en });
const tx = o => (o && typeof o === 'object') ? (o[LANG] || o.ar || o.en || '') : (o || '');
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// نص فيه تنسيق بسيط مسموح بيه بس: <em> <b> <br>
const rich = s => esc(s).replace(/&lt;(\/?)(em|b)&gt;/g, '<$1$2>').replace(/&lt;br\s*\/?&gt;/g, '<br>');
const uid = p => p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);
const pad = n => String(n).padStart(2, '0');
const ymd = d => { d = new Date(d); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const fmtDate = iso => new Date(iso).toLocaleDateString(LANG === 'ar' ? 'ar-SA-u-nu-latn-ca-gregory' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtDT = iso => fmtDate(iso) + ' · ' + new Date(iso).toLocaleTimeString(LANG === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', { hour: 'numeric', minute: '2-digit' });
// صور Unsplash (مجانية للاستخدام التجاري) – أي صورة تقدر تبدّلها من لوحة الإدارة برفع صورة أو لصق رابط
const U = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?w=${w}&q=75&auto=format&fit=crop`;
const safeUrl = u => { u = String(u || '').trim(); return /^(https?:\/\/|mailto:|tel:|#|assets\/|data:image\/(png|jpe?g|webp|gif);)/i.test(u) ? u : ''; };

/* ---------------- الوحدات الست (NEXORA HUB) ---------------- */
const SERVICE_ICONS = ['megaphone', 'target', 'pen', 'search', 'briefcase', 'cap', 'chart', 'globe', 'spark', 'users'];
function seedServices() {
  return [
    { id: 'media', img: U('1611926653458-09294b3142bf', 900), ic: 'megaphone', name: 'NEXORA Media', on: true, t: T2('الإعلانات والحملات', 'Advertising & Campaigns'),
      d: T2('حملات مدفوعة مبنية على البيانات على كل المنصات، من التخطيط والشراء الإعلاني حتى التحسين اليومي والتقارير.', 'Data-driven paid campaigns across every platform – from planning and media buying to daily optimisation and reporting.'),
      items: [T2('ميديا باينج: ميتا، تيك توك، سناب، جوجل، X', 'Media buying: Meta, TikTok, Snap, Google, X'), T2('حملات إطلاق ومواسم (رمضان، اليوم الوطني، الجمعة البيضاء)', 'Launch & seasonal campaigns (Ramadan, National Day, White Friday)'), T2('اختبارات A/B وتحسين تكلفة الاكتساب', 'A/B testing & CAC optimisation'), T2('تقارير أداء أسبوعية', 'Weekly performance reports')] },
    { id: 'marketing', img: U('1533750349088-cd871a92f312', 900), ic: 'target', name: 'NEXORA Marketing', on: true, t: T2('الاستراتيجية التسويقية', 'Marketing Strategy'),
      d: T2('خطط تسويق متكاملة تربط أهداف عملك بالقنوات والميزانية ومؤشرات الأداء.', 'Integrated marketing plans that tie your business goals to channels, budget and KPIs.'),
      items: [T2('خطة تسويق سنوية وربع سنوية', 'Annual & quarterly marketing plans'), T2('استراتيجية القنوات وتوزيع الميزانية', 'Channel strategy & budget allocation'), T2('استراتيجيات النمو والاحتفاظ بالعملاء', 'Growth & retention strategy'), T2('خطط دخول السوق السعودي والخليجي', 'Saudi & Gulf go-to-market plans')] },
    { id: 'creative', img: U('1512428559087-560fa5ceab42', 900), ic: 'pen', name: 'NEXORA Creative', on: true, t: T2('الهوية والمحتوى', 'Branding & Content'),
      d: T2('هوية بصرية ورسائل ومحتوى يحكي قصة علامتك بلغة جمهورك.', 'Visual identity, messaging and content that tell your brand story in your audience’s language.'),
      items: [T2('تصميم الهوية البصرية ودليل العلامة', 'Visual identity & brand guidelines'), T2('كتابة المحتوى بالعربي والإنجليزي', 'Arabic & English copywriting'), T2('تصميم ومونتاج السوشيال ميديا والريلز', 'Social media design & reels'), T2('تصوير المنتجات والإعلانات', 'Product & ad production')] },
    { id: 'research', img: U('1504868584819-f8e8b4b6d7e3', 900), ic: 'search', name: 'NEXORA Research', on: true, t: T2('أبحاث السوق والرؤى', 'Market Research & Insights'),
      d: T2('أبحاث كمية ونوعية تكشف حجم السوق وسلوك المستهلك ومواقع المنافسين قبل ما تصرف ريال.', 'Quantitative and qualitative research that reveals market size, consumer behaviour and competitor positions before you spend a riyal.'),
      items: [T2('دراسات حجم السوق والجدوى التسويقية', 'Market sizing & marketing feasibility'), T2('تحليل المنافسين وتحليل SWOT', 'Competitor & SWOT analysis'), T2('استبيانات ومجموعات تركيز', 'Surveys & focus groups'), T2('رصد السوشيال ميديا وتحليل المشاعر بالذكاء الاصطناعي', 'AI social listening & sentiment analysis')] },
    { id: 'consulting', img: U('1600880292203-757bb62b4baf', 900), ic: 'briefcase', name: 'NEXORA Consulting', on: true, t: T2('نمو الأعمال', 'Business Growth'),
      d: T2('استشارات تساعد الإدارة تاخد قرارات تسعير وتموضع وتوسع مبنية على أرقام.', 'Advisory that helps leadership make pricing, positioning and expansion decisions backed by numbers.'),
      items: [T2('استراتيجية التسعير', 'Pricing strategy'), T2('تموضع العلامة والعرض القيمي', 'Brand positioning & value proposition'), T2('بناء فرق التسويق وأنظمة العمل', 'Building marketing teams & workflows'), T2('لوحات مؤشرات الأداء والتوقعات', 'KPI dashboards & forecasting')] },
    { id: 'academy', img: U('1522202176988-66273c2fd55f', 900), ic: 'cap', name: 'NEXORA Academy', on: true, t: T2('الدورات والتدريب', 'Courses & Training'),
      d: T2('دورات وورش عملية للأفراد والشركات في التسويق والأبحاث والذكاء الاصطناعي.', 'Practical courses and workshops for individuals and companies in marketing, research and AI.'),
      items: [T2('دورات أونلاين مسجلة', 'Recorded online courses'), T2('ورش حضورية ومباشرة', 'Live & in-person workshops'), T2('برامج تدريب مخصصة للشركات', 'Custom corporate training'), T2('أدلة وكتب PDF', 'PDF guides & books')] },
  ];
}

/* ---------------- منهجية الـ ⁦360°⁩ (11 مرحلة) ---------------- */
function seedSteps() {
  const S = (en, ar, dAr, dEn, oAr, oEn) => ({ id: uid('st'), en, t: T2(ar, en), d: T2(dAr, dEn), out: T2(oAr, oEn) });
  return [
    S('Market Research', 'أبحاث السوق', 'نقيس حجم السوق واتجاهاته والفرص الحقيقية فيه بالأرقام.', 'We size the market, map its trends and find the real opportunities in numbers.', 'تقرير حجم السوق والفرص', 'Market size & opportunity report'),
    S('Competitor Analysis', 'تحليل المنافسين', 'نفكك عروض المنافسين وأسعارهم ورسائلهم وقنواتهم.', 'We break down competitors’ offers, prices, messages and channels.', 'خريطة المنافسين ونقاط التميز', 'Competitor map & gaps'),
    S('Consumer Behavior', 'سلوك المستهلك', 'نفهم ليه وإزاي ومنين بيشتري عميلك.', 'We learn why, how and where your customer buys.', 'شخصيات العملاء ورحلة الشراء', 'Personas & customer journey'),
    S('SWOT Analysis', 'تحليل SWOT', 'نلخص نقاط القوة والضعف والفرص والتهديدات في صورة واحدة.', 'We sum up strengths, weaknesses, opportunities and threats in one picture.', 'مصفوفة SWOT وأولويات', 'SWOT matrix & priorities'),
    S('Segmentation & Targeting', 'التقسيم والاستهداف', 'نقسم السوق ونختار الشرائح الأعلى ربحية.', 'We segment the market and pick the most profitable segments.', 'الشرائح المستهدفة', 'Target segments'),
    S('Brand Positioning', 'تموضع العلامة', 'نحدد المكان اللي علامتك هتملكه في ذهن العميل.', 'We define the place your brand will own in the customer’s mind.', 'بيان التموضع والرسائل', 'Positioning statement & messaging'),
    S('Pricing Strategy', 'استراتيجية التسعير', 'نسعّر على أساس القيمة والمنافسة والهامش.', 'We price on value, competition and margin.', 'نموذج التسعير', 'Pricing model'),
    S('Marketing Channels', 'قنوات التسويق', 'نختار مزيج القنوات اللي يوصل لجمهورك بأقل تكلفة.', 'We choose the channel mix that reaches your audience at the lowest cost.', 'خطة القنوات', 'Channel plan'),
    S('Budget Allocation', 'توزيع الميزانية', 'نوزع كل ريال على القناة والمرحلة اللي ترجعه أكتر.', 'We put every riyal where it returns the most.', 'جدول الميزانية', 'Budget sheet'),
    S('KPIs & Forecasting', 'مؤشرات الأداء والتوقعات', 'نحدد الأرقام اللي هنتحاسب عليها ونتوقع النتائج.', 'We set the numbers we answer for and forecast results.', 'لوحة مؤشرات وتوقعات', 'KPI dashboard & forecast'),
    S('Action Plan', 'خطة التنفيذ', 'نحول كل ده لجدول تنفيذ بمسؤوليات ومواعيد.', 'We turn it all into a schedule with owners and dates.', 'خطة تنفيذ 90 يوم', '90-day action plan'),
  ];
}

/* ---------------- الأكاديمية: الدورات والمنتجات ----------------
   type: course = دورة | workshop = ورشة | book = كتاب / دليل PDF
   price: نص حر (مثلاً "499 ر.س") – لو فاضي يظهر "اعرف المزيد" بس */
const COURSE_TYPES = [['course', 'دورة', 'Course'], ['workshop', 'ورشة', 'Workshop'], ['book', 'دليل PDF', 'PDF guide']];
const typeName = t => { const x = COURSE_TYPES.find(c => c[0] === t); return x ? L(x[1], x[2]) : t; };
function seedCourses() {
  const now = Date.now(), day = 864e5;
  const CI = { 1: '1460925895917-afdab827c52f', 2: '1620712943543-bcc4688e7485', 3: '1543286386-713bdd548da4', 4: '1556155092-490a1ba16284', 5: '1590650153855-d9e808231d41', 6: '1586717791821-3f44a563fa4c', 7: '1579532537598-459ecdaf39cc', 8: '1551288049-bebda4e38f71', 9: '1454165804606-c3d57bc86b40' };
  const C = (i, type, ic, ar, en, dAr, dEn, lvAr, lvEn, durAr, durEn, learn, hue) => ({
    id: 'c' + i, type, ic, on: true, amount: '', rank: i, created: new Date(now - (20 - i * 2) * day).toISOString(), hue, img: CI[i] ? U(CI[i], 900) : '', price: '', link: '',
    t: T2(ar, en), d: T2(dAr, dEn), level: T2(lvAr, lvEn), dur: T2(durAr, durEn), learn: learn.map(x => T2(x[0], x[1])) });
  return [
    C(1, 'course', 'search', 'دليل أبحاث السوق العملي', 'Practical Market Research Guide', 'من صياغة سؤال البحث لحد تقرير جاهز للإدارة: استبيانات، مقابلات، وتحليل بيانات.', 'From the research question to a board-ready report: surveys, interviews and data analysis.', 'مبتدئ – متوسط', 'Beginner – Intermediate', '8 ساعات', '8 hours', [['تصميم استبيان يطلع بيانات نظيفة', 'Design a survey that yields clean data'], ['حساب حجم السوق TAM / SAM / SOM', 'Estimate TAM / SAM / SOM'], ['كتابة تقرير رؤى مقنع', 'Write a persuasive insights report']], 195),
    C(2, 'workshop', 'chart', 'ورشة تحليل المنافسين بالذكاء الاصطناعي', 'AI Competitor Analysis Workshop', 'ورشة تطبيقية: نحلل منافسين حقيقيين في السوق السعودي بأدوات الذكاء الاصطناعي.', 'Hands-on: analyse real Saudi-market competitors with AI tools.', 'متوسط', 'Intermediate', '3 ساعات مباشر', '3 live hours', [['بناء خريطة منافسين في ساعة', 'Build a competitor map in an hour'], ['استخراج رسائل المنافسين وأسعارهم', 'Extract competitor messages & prices'], ['تحويل التحليل لفرص', 'Turn the analysis into opportunities']], 265),
    C(3, 'course', 'target', 'خطة تسويقية متكاملة في 11 خطوة', 'A Complete Marketing Plan in 11 Steps', 'منهجية NEXORA 360 كاملة: من أبحاث السوق لحد خطة التنفيذ، مع قوالب جاهزة.', 'The full NEXORA 360 method – from market research to the action plan – with ready templates.', 'كل المستويات', 'All levels', '12 ساعة', '12 hours', [['كل مرحلة من المراحل الـ 11 بمثال', 'Each of the 11 stages with an example'], ['قوالب Excel وعروض جاهزة', 'Ready Excel & slide templates'], ['تقديم الخطة للإدارة', 'Present the plan to leadership']], 210),
    C(4, 'course', 'megaphone', 'الميديا باينج: ميتا وتيك توك وسناب', 'Media Buying: Meta, TikTok & Snap', 'إدارة الحملات المدفوعة من الإعداد للتحسين، بأمثلة من السوق الخليجي.', 'Run paid campaigns from setup to optimisation, with Gulf-market examples.', 'مبتدئ – متوسط', 'Beginner – Intermediate', '10 ساعات', '10 hours', [['هيكلة الحملات والجماهير', 'Campaign & audience structure'], ['قراءة الأرقام وتحسين التكلفة', 'Read the numbers & lower costs'], ['إعداد البيكسل والتتبع', 'Pixel & tracking setup']], 225),
    C(5, 'course', 'spark', 'صناعة المحتوى بالذكاء الاصطناعي', 'Content Creation with AI', 'خطة محتوى شهرية وكتابة ومونتاج أسرع بأدوات الذكاء الاصطناعي، بالعربي.', 'A monthly content plan, faster writing and editing with AI tools – in Arabic.', 'كل المستويات', 'All levels', '6 ساعات', '6 hours', [['تقويم محتوى في ساعة', 'A content calendar in an hour'], ['كتابة سكربتات ريلز', 'Write reel scripts'], ['تصاميم وفيديو بأدوات AI', 'Design & video with AI tools']], 280),
    C(6, 'course', 'pen', 'بناء الهوية والتموضع', 'Brand Identity & Positioning', 'إزاي تبني علامة تجارية واضحة ومختلفة: الاسم، الرسالة، الهوية البصرية.', 'Build a clear, distinct brand: name, message and visual identity.', 'متوسط', 'Intermediate', '7 ساعات', '7 hours', [['كتابة بيان التموضع', 'Write a positioning statement'], ['بناء دليل الهوية', 'Build brand guidelines'], ['اختبار الرسائل مع الجمهور', 'Test messages with your audience']], 250),
    C(7, 'book', 'book', 'قاموس مصطلحات التسويق والأعمال', 'Marketing & Business Glossary', 'أكتر من 300 مصطلح تسويقي وتجاري بالعربي والإنجليزي مع أمثلة.', '300+ marketing and business terms in Arabic and English with examples.', 'كل المستويات', 'All levels', 'PDF', 'PDF', [['مصطلحات الميديا والأداء', 'Media & performance terms'], ['مصطلحات الأبحاث', 'Research terms'], ['مصطلحات الإدارة والمالية', 'Management & finance terms']], 200),
    C(8, 'workshop', 'chart', 'ورشة لوحات KPIs وقياس الأداء', 'KPI Dashboards Workshop', 'نبني مع بعض لوحة مؤشرات تسويقية حية من بيانات حملاتك.', 'Build a live marketing KPI dashboard together from your campaign data.', 'متوسط – متقدم', 'Intermediate – Advanced', '4 ساعات مباشر', '4 live hours', [['اختيار المؤشرات الصح', 'Pick the right KPIs'], ['ربط مصادر البيانات', 'Connect data sources'], ['التوقعات الشهرية', 'Monthly forecasting']], 190),
    C(9, 'book', 'book', 'دليل التسعير للسوق الخليجي', 'Gulf Market Pricing Guide', 'نماذج تسعير عملية ومعادلات وأمثلة لمنتجات وخدمات في السعودية والخليج.', 'Practical pricing models, formulas and examples for Saudi and Gulf products and services.', 'متوسط', 'Intermediate', 'PDF', 'PDF', [['التسعير على أساس القيمة', 'Value-based pricing'], ['الباقات والخصومات', 'Bundles & discounts'], ['حساب هامش الربح', 'Margin maths']], 240),
  ];
}

/* ---------------- الصفحات التعريفية ---------------- */
function seedPages() {
  return [
    { slug: 'about', t: T2('من نحن', 'About us'), body: T2('NEXORA 360 مجموعة متكاملة للتسويق والميديا وحلول الذكاء الاصطناعي، بتجمع الأبحاث والاستراتيجية والإبداع والتنفيذ والتدريب تحت سقف واحد، وبتخدم الشركات في المملكة العربية السعودية والخليج.\n\nرؤيتنا: إن كل قرار تسويقي يكون مبني على بيانات.\nرسالتنا: نساعد الشركات تنمو بخطط واضحة ونتائج قابلة للقياس.', 'NEXORA 360 is an integrated marketing, media and AI solutions group that brings research, strategy, creativity, execution and training under one roof, serving companies in Saudi Arabia and the Gulf.\n\nVision: every marketing decision backed by data.\nMission: help companies grow with clear plans and measurable results.') },
    { slug: 'privacy', t: T2('سياسة الخصوصية', 'Privacy policy'), body: T2('نجمع البيانات اللي بتكتبها في نموذج التواصل (الاسم، الشركة، البريد، الجوال، الرسالة) عشان نرد عليك بس.\nمش بنبيع بياناتك ولا بنشاركها مع أي طرف تالت.\nتقدر تطلب حذف بياناتك في أي وقت من خلال البريد.', 'We collect the data you enter in the contact form (name, company, email, phone, message) only to reply to you.\nWe never sell or share your data with third parties.\nYou can ask us to delete your data at any time by email.') },
    { slug: 'terms', t: T2('الشروط والأحكام', 'Terms & conditions'), body: T2('استخدامك للموقع معناه موافقتك على الشروط دي.\nكل محتوى الموقع والدورات ملك NEXORA 360 وممنوع إعادة نشره بدون إذن.\nتفاصيل كل خدمة أو دورة (السعر، المدة، الاسترجاع) بتتحدد في عرض السعر أو صفحة الدورة.', 'By using this site you agree to these terms.\nAll site and course content belongs to NEXORA 360 and may not be republished without permission.\nThe details of each service or course (price, duration, refunds) are set in its quote or course page.') },
  ];
}

/* ---------------- البيانات كلها ---------------- */
function seed() {
  return {
    v: 1,
    settings: {
      email: 'eng.a.asal@gmail.com', whatsapp: '966565785946', phone: '',
      address: T2('المملكة العربية السعودية', 'Saudi Arabia'), hours: T2('الأحد – الخميس، 9 ص – 6 م', 'Sun – Thu, 9am – 6pm'),
      social: { instagram: '', x: '', linkedin: '', tiktok: '', youtube: '', snapchat: '', facebook: '' },
      waOn: true,         // زرار واتساب العائم
      agentOn: false,     // المساعد الذكي (يتفعّل من الإدارة بعد إعداده – AGENT.md)
      agentResponseTime: T2('24 ساعة', '24 hours'),
      agentExtra: T2('', ''),
      monthGoal: 30, revenueGoal: 0, academyOn: true, ringSec: 1, bgAnim: true,
      currency: { code: 'SAR', ar: 'ر.س', en: 'SAR' },
    },
    home: homeDefaults(),
    services: seedServices(),
    steps: seedSteps(),
    courses: seedCourses(),
    pages: seedPages(),
    clients: [],
    admins: [],
    payMethods: seedPayMethods(),
    orders: seedOrders(),
    log: [],
    leads: seedLeads(),
    visits: {},
    plans: seedPlans(),
    check: seedCheck(),
  };
}
/* ---------------- طرق الدفع (للدورات) ---------------- */
function seedPayMethods() {
  return [
    { id: 'bank', on: true, t: T2('تحويل بنكي', 'Bank transfer'), details: T2('اسم البنك:\nاسم الحساب: NEXORA 360\nرقم الآيبان (IBAN):', 'Bank:\nAccount name: NEXORA 360\nIBAN:'), link: '' },
    { id: 'stcpay', on: false, t: T2('STC Pay', 'STC Pay'), details: T2('رقم المحفظة:', 'Wallet number:'), link: '' },
    { id: 'link', on: false, t: T2('رابط دفع إلكتروني (مدى / فيزا / Apple Pay)', 'Online payment link (Mada / Visa / Apple Pay)'), details: T2('هتتحوّل لصفحة الدفع الآمنة.', 'You will be taken to the secure payment page.'), link: '' },
  ];
}
// طلبات الاشتراك في الدورات: pending = مستني الدفع | paid = تم الدفع | cancelled = ملغي | refunded = مسترد
function seedOrders() {
  if (typeof IS_LIVE !== 'undefined' && IS_LIVE) return [];
  const d = 864e5;
  return [
    { id: uid('or'), at: new Date(Date.now() - 2 * d).toISOString(), courseId: 'c3', course: 'خطة تسويقية متكاملة في 11 خطوة', amount: 899, name: 'طلب تجريبي', email: 'demo3@example.com', phone: '0500000001', method: 'bank', status: 'paid', note: '' },
    { id: uid('or'), at: new Date(Date.now() - 5 * 36e5).toISOString(), courseId: 'c4', course: 'الميديا باينج: ميتا وتيك توك وسناب', amount: 749, name: 'Demo order', email: 'demo4@example.com', phone: '0500000002', method: 'bank', status: 'pending', note: '' },
  ];
}
const curLabel = () => { const c = D.settings.currency || {}; return L(c.ar || 'ر.س', c.en || 'SAR'); };
const money = v => (+v || 0).toLocaleString(LANG === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US', { maximumFractionDigits: 2 }) + ' ' + curLabel();
const priceOf = c => (+c.amount > 0 ? money(c.amount) : (c.price || ''));

/* ---------------- الأدوار والصلاحيات ----------------
   الصلاحيات دي متطبقة في الواجهة وكمان في قاعدة البيانات (supabase/schema.sql) */
const ROLES = [
  { id: 'owner', ar: 'المالك', en: 'Owner', d: T2('كل حاجة + إضافة وحذف المديرين', 'Everything + add/remove admins') },
  { id: 'manager', ar: 'مدير', en: 'Manager', d: T2('كل حاجة ما عدا حسابات الإدارة', 'Everything except admin accounts') },
  { id: 'sales', ar: 'مبيعات', en: 'Sales', d: T2('طلبات التواصل وطلبات الدورات', 'Leads and course orders') },
  { id: 'editor', ar: 'محرر محتوى', en: 'Content editor', d: T2('محتوى الموقع والدورات والصفحات', 'Site content, courses and pages') },
];
const roleName = id => { const r = ROLES.find(x => x.id === id); return r ? L(r.ar, r.en) : id; };
const PERMS = {
  overview: ['owner', 'manager', 'sales', 'editor'], leads: ['owner', 'manager', 'sales'], orders: ['owner', 'manager', 'sales'], finance: ['owner', 'manager'],
  clients: ['owner', 'manager', 'editor'], content: ['owner', 'manager', 'editor'], settings: ['owner', 'manager'], staff: ['owner'], log: ['owner', 'manager'], security: ['owner', 'manager', 'sales', 'editor'],
};
const PERM_NAMES = { overview: ['نظرة عامة', 'Overview'], leads: ['طلبات التواصل', 'Leads'], orders: ['طلبات الدورات والمدفوعات', 'Course orders & payments'], finance: ['المالية', 'Finance'], clients: ['العملاء', 'Clients'], content: ['المحتوى (الدورات، الخدمات، الواجهة، الصفحات)', 'Content (courses, services, homepage, pages)'], settings: ['الإعدادات والدفع والتواصل', 'Settings, payments & contact'], staff: ['حسابات الإدارة', 'Admin accounts'], log: ['سجل النشاط', 'Activity log'], security: ['أمان حسابي', 'My security'] };

function seedLeads() {
  if (typeof IS_LIVE !== 'undefined' && IS_LIVE) return [];
  const h = 36e5;
  return [
    { id: uid('ld'), at: new Date(Date.now() - 3 * h).toISOString(), name: 'عميل تجريبي 1', company: 'شركة تجريبية', email: 'demo1@example.com', phone: '0500000000', service: 'research', budget: '20-50', msg: 'محتاجين دراسة سوق لمنتج جديد في الرياض.', status: 'new', note: '' },
    { id: uid('ld'), at: new Date(Date.now() - 30 * h).toISOString(), name: 'Demo client 2', company: 'Demo Co.', email: 'demo2@example.com', phone: '', service: 'media', budget: '50+', msg: 'Ramadan campaign on TikTok and Snap.', status: 'contacted', note: 'Call booked Sunday' },
  ];
}

let D;
function load() {
  try { const raw = localStorage.getItem(STORE_KEY); if (raw) { D = mergeDefaults(JSON.parse(raw)); return; } } catch (e) {}
  D = seed(); save();
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(D)); } catch (e) {} }
function resetDemo() { D = seed(); save(); }
// أي حاجة ناقصة في البيانات المحفوظة بتتكمّل من القيم الافتراضية
function mergeDefaults(x) {
  const s = seed();
  x = x || {};
  ['services', 'steps', 'courses', 'pages', 'leads', 'clients', 'admins', 'payMethods', 'orders', 'log'].forEach(k => { if (!Array.isArray(x[k])) x[k] = s[k]; });
  x.settings = Object.assign({}, s.settings, x.settings || {});
  x.settings.social = Object.assign({}, s.settings.social, (x.settings || {}).social || {});
  // الرقم الوهمي القديم بيتبدّل برقم الواتساب الحقيقي
  if (!x.settings.whatsapp || /X/i.test(x.settings.whatsapp)) x.settings.whatsapp = s.settings.whatsapp;
  x.home = homeMerge(x.home);
  x.visits = x.visits || {};
  ckMerge(x);
  return x;
}
/* ---------------- العملاء ----------------
   كل عميل: الاسم، اللوجو (صورة)، القطاع، وصف قصير للمشروع، رابط اختياري
   بيتضافوا من لوحة الإدارة ← العملاء. القسم بيظهر في الموقع لما يبقى فيه عميل واحد على الأقل */
const clientsOn = () => (D.clients || []).filter(c => c.on !== false);
const svcById = id => D.services.find(s => s.id === id);
const pageBy = slug => D.pages.find(p => p.slug === slug);
const waNum = () => { let d = String(D.settings.whatsapp || '').replace(/\D/g, ''); if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('05')) d = '966' + d.slice(1); return d; };
const waOk = () => waNum().length >= 9;
const waLink = text => 'https://wa.me/' + waNum() + (text ? '?text=' + encodeURIComponent(text) : '');
