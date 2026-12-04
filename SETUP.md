# تشغيل النسخة الحقيقية (Supabase)

النسخة الحقيقية بتخلّي المحتوى واحد لكل الزوار، وطلبات التواصل توصلك في لوحة الإدارة من أي جهاز. التكلفة: **ببلاش** في البداية (خطة Supabase المجانية).

## 1) اعمل مشروع Supabase
1. ادخل على supabase.com ← **New project** ← اختار اسم وكلمة مرور قاعدة البيانات، والمنطقة الأقرب (مثلاً Frankfurt أو Mumbai).
2. استنى دقيقتين لحد ما المشروع يجهز.

## 2) قاعدة البيانات
1. **SQL Editor ← New query**.
2. افتح `supabase/schema.sql`، انسخ كل محتواه، الصقه، واضغط **Run**.

## 3) حساب المدير
1. **Authentication ← Users ← Add user ← Create new user**: بريدك وكلمة مرور قوية، وعلّم **Auto Confirm User**.
2. ارجع لـ **SQL Editor** وشغّل (بعد ما تغيّر البريد):
   ```sql
   insert into public.admins (user_id, email) select id, email from auth.users where email = 'eng.a.asal@gmail.com';
   ```
3. لإضافة مدير تاني كرر الخطوتين دول ببريده.

## 4) اربط الموقع
1. **Project Settings ← API**: انسخ **Project URL** و **anon / publishable key**.
2. افتح `js/config.js` والصقهم:
   ```js
   const SUPABASE_URL = 'https://xxxx.supabase.co';
   const SUPABASE_ANON_KEY = 'sb_publishable_...';
   ```
3. ارفع التعديل على GitHub. خلاص 🎉

## 5) أول دخول
- افتح `https://nexora-360.com/admin` وادخل ببريدك وكلمة المرور.
- الموقع هيبدأ بالمحتوى الافتراضي. عدّل اللي انت عايزه واضغط **حفظ التغييرات**، وأول حفظ بيسجّل المحتوى كله في قاعدة البيانات.
- البريد في الموقع حالياً `eng.a.asal@gmail.com` (مؤقت) – غيّره لـ `info@nexora-360.com` من "التواصل والسوشيال" بعد ما إيميل الدومين يشتغل.
- اضبط **رقم الواتساب** من "التواصل والسوشيال" قبل أي حاجة.

## 6) إعدادات مهمة في Supabase
- **Authentication ← URL Configuration**: خلّي Site URL = `https://nexora-360.com`.
- **Authentication ← Providers ← Email**: اقفل **Allow new users to sign up** عشان محدش يعمل حساب لنفسه (المديرين بتضيفهم انت من Users).

## الأمان باختصار
- المفتاح العام (anon) آمن إنه يكون في الموقع؛ الحماية الحقيقية في قواعد RLS في `schema.sql`.
- أي زائر يقدر **يبعت** طلب تواصل بس، ومايقدرش يشوف طلبات حد تاني.
- المحتوى بيتعدل من حسابات موجودة في جدول `admins` بس.
- عدّاد الزيارات بيحفظ رقم لكل يوم، من غير أي بيانات شخصية.

## حاجات تقدر تضيفها بعدين
- إشعار بالإيميل مع كل طلب جديد (Supabase Database Webhook + Resend).
- رفع صور الدورات على Supabase Storage بدل حفظها جوه المحتوى (الصور حالياً بتتصغّر لـ WebP قبل الحفظ).
