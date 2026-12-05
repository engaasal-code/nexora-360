# المساعد الذكي (Nexora Assistant) – خطوات التشغيل

المساعد بيرد على زوار الموقع بالعربي أو الإنجليزي، وبيفهم احتياجهم، وبيسجّل بياناتهم في **لوحة الإدارة ← طلبات التواصل** (بعلامة **AI** ومعاها المحادثة كاملة).

- **العقل:** Claude من Anthropic (موديل `claude-haiku-5-5` – سريع واقتصادي).
- **الأمان:** مفتاح Claude محفوظ في أسرار Supabase، ومش موجود في أي ملف من ملفات الموقع.
- **التكلفة:** بتدفع لـ Anthropic حسب الاستخدام (المحادثة العادية تكلفتها قليلة جداً). فيه حد أقصى 80 رسالة لكل زائر في اليوم و3000 للموقع كله عشان التكلفة متزيدش.
- **البرومبت:** في `supabase/functions/nexora-agent/index.ts`. الخدمات والدورات والإيميل ومدة الرد بيتقروا تلقائياً من محتوى الموقع، والمعلومات الإضافية بتتكتب من **الإدارة ← المساعد الذكي**.

## 1) مفتاح Claude
1. ادخل https://console.anthropic.com وسجّل بإيميلك.
2. **Billing**: ضيف وسيلة دفع ورصيد (مثلاً 5–10 دولار للبداية).
3. **API Keys ← Create Key** ← سمّيه `nexora-agent` ← انسخه (بيبدأ بـ `sk-ant-`). **احتفظ بيه ومتبعتهوش لحد.**

## 2) حفظ المفتاح كسرّ في Supabase
https://supabase.com/dashboard/project/wvubqihzwsecynnkoqlk/functions/secrets
- **Name:** `ANTHROPIC_API_KEY`
- **Value:** المفتاح اللي نسخته ← **Save**

## 3) تحديث قاعدة البيانات (مرة واحدة)
1. انسخ الملف بزرار **Copy raw file**: https://github.com/engaasal-code/nexora-360/blob/main/supabase/agent.sql
2. الصقه وشغّله: https://supabase.com/dashboard/project/wvubqihzwsecynnkoqlk/sql/new
3. لازم يطلع **Success**.

## 4) نشر المساعد (Edge Function)
1. افتح: https://supabase.com/dashboard/project/wvubqihzwsecynnkoqlk/functions
2. **Deploy a new function ← Via Editor**
3. **اسم الـ Function:** `nexora-agent` (بالظبط كده)
4. امسح الكود الموجود، وانسخ الكود من (زرار **Copy raw file**):
   https://github.com/engaasal-code/nexora-360/blob/main/supabase/functions/nexora-agent/index.ts
5. **Deploy function**
6. بعد النشر: افتح الـ Function ← **Details** (أو Settings) ← **Verify JWT with legacy secret** = **OFF** ← **Save**.
   (الموقع بيستخدم المفتاح العام الجديد، والـ Function نفسها بتتحقق إن الطلب جاي من دومين الموقع وبتطبّق حدود الرسائل.)

## 5) شغّله من لوحة الإدارة
**الإدارة ← المساعد الذكي ← تشغيل المساعد الذكي في الموقع** ← **حفظ التغييرات**.
هيظهر زرار **"Ask Nexora"** في الموقع فوق زرار واتساب.

## لو المساعد بيقول "مش متاح"
- اتأكد إن اسم الـ Function `nexora-agent` بالظبط.
- اتأكد إن السر اسمه `ANTHROPIC_API_KEY` وإن فيه رصيد في حساب Anthropic.
- افتح الـ Function ← **Logs** وشوف آخر رسالة خطأ.
- لو غيّرت الدومين، ضيفه في `ALLOWED_ORIGINS` أول الكود وانشره تاني.
