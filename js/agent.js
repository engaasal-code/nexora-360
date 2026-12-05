/* =====================================================================
   المساعد الذكي على الموقع (Nexora Assistant) – نافذة المحادثة
   ---------------------------------------------------------------------
   - بيظهر بس في النسخة الحقيقية ولما يكون مفعّل من: الإدارة ← المساعد الذكي.
   - الرسائل بتتبعت لـ Supabase Edge Function اسمها nexora-agent (شوف AGENT.md)،
     ومفتاح الذكاء الاصطناعي محفوظ على السيرفر بس.
   - المحادثة محفوظة في نفس التاب (sessionStorage) وبتتمسح لما الزائر يقفل المتصفح.
   ===================================================================== */
const AG = { open: false, busy: false, chatId: '', msgs: [], err: '' };
const AG_KEY = 'nexora_chat_v1';
const AG_MENU = 'مرحبًا بك في NEXORA 360 👋 | Welcome to NEXORA 360 👋\nالرجاء اختيار اللغة | Please choose your language:\n1️⃣ العربية\n2️⃣ English';
function agentOn() { return IS_LIVE && D && D.settings && D.settings.agentOn === true; }
function agLoad() { try { const s = JSON.parse(sessionStorage.getItem(AG_KEY) || 'null'); if (s && s.chatId) { AG.chatId = s.chatId; AG.msgs = s.msgs || []; } } catch (e) {} if (!AG.chatId) { AG.chatId = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); AG.msgs = [{ role: 'assistant', content: AG_MENU }]; } }
function agSave() { try { sessionStorage.setItem(AG_KEY, JSON.stringify({ chatId: AG.chatId, msgs: AG.msgs.slice(-40) })); } catch (e) {} }
// نص آمن: بنهرب كل حاجة وبعدين بنحوّل الإيميلات والروابط اللي بتبدأ بـ https لروابط
function agText(t) {
  return esc(t).split('\n').map(line => `<div dir="auto">${line || '&nbsp;'}</div>`).join('')
    .replace(/(https:\/\/[^\s<]+[^\s<.,!?؟)])/g, '<a href="$1" target="_blank" rel="noopener nofollow">$1</a>')
    .replace(/([\w.+-]+@[\w-]+\.[\w.-]+)/g, '<a href="mailto:$1">$1</a>');
}
function agentHTML() {
  if (!agentOn()) return '';
  return `<button class="ag-fab ${AG.open ? 'hide' : ''}" onclick="agToggle(true)" aria-label="${L('تكلم مع المساعد الذكي', 'Chat with our AI assistant')}">${icon('spark', 24)}<span>${L('اسأل Nexora', 'Ask Nexora')}</span></button>
  <section class="ag ${AG.open ? 'open' : ''}" role="dialog" aria-label="Nexora Assistant" aria-modal="false">
    <header class="ag-h"><img src="${LOGO_MARK}" alt="" width="38" height="35"><div><b>Nexora Assistant</b><small><i></i>${L('متصل الآن', 'Online now')}</small></div><span class="sp"></span>
      <button class="iconbtn sm" onclick="agReset()" title="${L('محادثة جديدة', 'New chat')}" aria-label="${L('محادثة جديدة', 'New chat')}">${icon('plus', 18)}</button><button class="iconbtn sm" onclick="agToggle(false)" aria-label="${L('إغلاق', 'Close')}">${icon('x', 18)}</button></header>
    <div class="ag-b" id="ag_b" aria-live="polite"></div>
    <form class="ag-f" onsubmit="agSend(event)"><input id="ag_in" class="input" maxlength="1500" autocomplete="off" placeholder="${L('اكتب رسالتك…', 'Type your message…')}" aria-label="${L('رسالتك', 'Your message')}"><button class="btn" type="submit" aria-label="${L('إرسال', 'Send')}">${icon('arrow', 18, LANG === 'ar' ? 'flip' : '')}</button></form>
    <p class="ag-n">${L('مساعد ذكي – ممكن يغلط، وفريقنا بيراجع كل طلب.', 'AI assistant – it can make mistakes; our team reviews every request.')}</p>
  </section>`;
}
function agPaint() {
  const b = $('#ag_b'); if (!b) return;
  const quick = AG.msgs.length === 1 ? `<div class="ag-q"><button onclick="agQuick('1')">1️⃣ العربية</button><button onclick="agQuick('2')">2️⃣ English</button></div>` : '';
  b.innerHTML = AG.msgs.map(m => `<div class="ag-m ${m.role === 'user' ? 'me' : 'bot'}">${agText(m.content)}</div>`).join('') + quick
    + (AG.busy ? `<div class="ag-m bot typing"><i></i><i></i><i></i></div>` : '')
    + (AG.err ? `<div class="ag-e">${AG.err}</div>` : '');
  b.scrollTop = b.scrollHeight;
}
function agToggle(open) {
  if (!agentOn()) return;
  if (!AG.chatId) agLoad();
  AG.open = open; $('.ag').classList.toggle('open', open); $('.ag-fab').classList.toggle('hide', open);
  if (open) { agPaint(); setTimeout(() => { const i = $('#ag_in'); if (i && matchMedia('(min-width: 700px)').matches) i.focus(); }, 60); }
}
function agReset() { try { sessionStorage.removeItem(AG_KEY); } catch (e) {} AG.chatId = ''; AG.err = ''; agLoad(); agSave(); agPaint(); }
function agQuick(t) { const i = $('#ag_in'); i.value = t; agSend(); }
async function agSend(e) {
  if (e) e.preventDefault();
  const i = $('#ag_in'), t = (i.value || '').trim(); if (!t || AG.busy) return;
  if (AG.msgs.length >= 39) { AG.err = L('المحادثة طويلة – ابدأ محادثة جديدة أو كلمنا مباشرة.', 'This chat is long – start a new one or contact us directly.') + agContact(); agPaint(); return; }
  i.value = ''; AG.err = ''; AG.msgs.push({ role: 'user', content: t.slice(0, 1500) }); AG.busy = true; agSave(); agPaint();
  try {
    const { data, error } = await sbc().functions.invoke('nexora-agent', { body: { chatId: AG.chatId, messages: AG.msgs } });
    if (error || !data || !data.reply) throw error || new Error('empty');
    AG.msgs.push({ role: 'assistant', content: String(data.reply).slice(0, 3000) });
  } catch (err) {
    let code = ''; try { const ctx = err && err.context; if (ctx && ctx.json) code = (await ctx.json()).error; } catch (x) {}
    AG.err = (code === 'limit' ? L('وصلت للحد المسموح من الرسائل النهارده.', 'You have reached today’s message limit.') : L('المساعد مش متاح دلوقتي.', 'The assistant is not available right now.')) + agContact();
  }
  AG.busy = false; agSave(); agPaint();
}
function agContact() {
  const s = D.settings, w = waOk() ? ` <a href="${waLink()}" target="_blank" rel="noopener">WhatsApp</a>` : '';
  return ` ${L('تواصل معنا:', 'Reach us:')}${w}${s.email ? ` · <a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ''}`;
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && AG.open) agToggle(false); });
