# المساعد الذكي (Nexora Assistant) – تشغيل مجاني

المساعد بيرد على زوار الموقع بالعربي أو الإنجليزي، وبيفهم احتياجهم، وبيسجّل بياناتهم في **لوحة الإدارة ← طلبات التواصل** (بعلامة **AI** ومعاها المحادثة كاملة).

## مجاني إزاي؟
- **العقل الأساسي:** Gemini من Google – المستوى المجاني من Google AI Studio، من غير بطاقة دفع.
- **بديل مجاني تلقائي:** Groq – لو Gemini وصل لحده اليومي، المساعد بيتحول لـ Groq لوحده.
- لو المستويين وصلوا للحد، الزائر بيشوف رسالة لطيفة ومعاها واتساب والإيميل. **مفيش أي فلوس بتتخصم** – الحد المجاني بيوقف وخلاص.
- الموقع كمان عامل حد: 80 رسالة لكل زائر و1500 للموقع كله في اليوم.

> ⚠️ ملحوظة خصوصية: في المستوى المجاني من Gemini، Google ممكن تستخدم المحادثات لتحسين منتجاتها. لو حابب تمنع ده بعدين، فعّل الدفع في Google AI Studio (المستوى المدفوع مش بيستخدم البيانات).

## 1) مفتاح Gemini المجاني (أساسي)
1. ادخل https://aistudio.google.com/apikey بحساب Gmail بتاعك.
2. **Create API key** ← اختار أو اعمل مشروع ← انسخ المفتاح (بيبدأ بـ `AIza`).
3. **متدخلش أي بيانات دفع** عشان يفضل مجاني.

## 2) مفتاح Groq المجاني (احتياطي – اختياري بس مُفضّل)
1. ادخل https://console.groq.com/keys وسجّل (من غير بطاقة).
2. **Create API Key** ← انسخه (بيبدأ بـ `gsk_`).

## 3) حفظ المفاتيح كأسرار في Supabase
https://supabase.com/dashboard/project/wvubqihzwsecynnkoqlk/functions/secrets
- **Name:** `GEMINI_API_KEY` ← **Value:** مفتاح Gemini ← **Save**
- **Name:** `GROQ_API_KEY` ← **Value:** مفتاح Groq ← **Save**

> المفاتيح دي بتتحفظ على السيرفر بس، ومش بتظهر في الموقع ولا في GitHub. **متبعتهاش لحد.**

## 4) تحديث قاعدة البيانات (مرة واحدة)
1. انسخ الملف بزرار **Copy raw file**: https://github.com/engaasal-code/nexora-360/blob/main/supabase/agent.sql
2. الصقه وشغّله: https://supabase.com/dashboard/project/wvubqihzwsecynnkoqlk/sql/new ← لازم يطلع **Success**.
   (لو اتلزق كلام زيادة في الآخر من إضافة Merlin، امسحه قبل Run.)

## 5) نشر المساعد (Edge Function)
1. افتح: https://supabase.com/dashboard/project/wvubqihzwsecynnkoqlk/functions
2. **Deploy a new function ← Via Editor**
3. اسم الـ Function: `nexora-agent` (بالظبط كده)
4. امسح الكود الموجود، وانسخ الكود بزرار **Copy raw file** من:
   https://github.com/engaasal-code/nexora-360/blob/main/supabase/functions/nexora-agent/index.ts
5. **Deploy function**
6. بعد النشر: افتح الـ Function ← **Details / Settings** ← **Verify JWT** = **OFF** ← **Save**.
   (الـ Function نفسها بتتأكد إن الطلب جاي من دومين الموقع وبتطبّق حدود الرسائل.)

## 6) شغّله من لوحة الإدارة
**الإدارة ← المساعد الذكي ← تشغيل المساعد الذكي في الموقع** ← **حفظ التغييرات**.
هيظهر زرار **Ask Nexora** في الموقع فوق زرار واتساب.

## تطوير المساعد بعدين
- **البرومبت (شخصية المساعد وقواعده):** دالة `buildPrompt` في `supabase/functions/nexora-agent/index.ts`.
- **معلومات إضافية من غير برمجة:** الإدارة ← المساعد الذكي ← معلومات إضافية.
- **تغيير الموديل:** سرّ `GEMINI_MODEL` (الافتراضي `gemini-flash-latest`) أو `GROQ_MODEL` (الافتراضي `llama-3.3-70b-versatile`).
- **مدفوع لاحقاً (اختياري):** ضيف سرّ `ANTHROPIC_API_KEY` وهيتستخدم كبديل أخير.
- **دومين جديد:** ضيفه في `ALLOWED_ORIGINS` أول الكود وانشر تاني.

## لو المساعد بيقول "مش متاح"
- اسم الـ Function لازم يكون `nexora-agent`.
- اسم السر `GEMINI_API_KEY` أو `GROQ_API_KEY` بالظبط.
- **Verify JWT** لازم يكون OFF.
- افتح الـ Function ← **Logs** وشوف آخر رسالة خطأ وابعتها.
