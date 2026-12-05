# تمكين — Smart GPMS Career Platform

منصة تربط طلاب علوم الحاسوب وحديثي التخرج بالشركات، بوحدتين: التوظيف والتدريب،
والإرشاد الأكاديمي. مبنية بـ Vue.js 3 + Tailwind CSS (فرونت اند) و
Node.js + Express + MySQL (باك اند).

## التشغيل
1. `mysql -u root -p < backend/schema.sql`
2. `mysql -u root -p tamkeen_db < backend/seed.sql` (بيانات تجريبية، كلمة المرور لكل الحسابات: Password123)
3. `cd backend && cp .env.example .env` (عدّلي بيانات الاتصال) ثم `npm install && npm run dev`
4. `cd frontend && npm install && npm run dev`

## الهوية البصرية
الألوان الآن معرّفة في `frontend/tailwind.config.js` (teal = أخضر غامق/زمردي، amber = ذهبي، sand = كريمي دافئ)، فأي تحديث للهوية يتم من مكان واحد وينعكس على كل الشاشات تلقائيًا.

## تحديث (الميزات الجديدة)
**إن كانت قاعدة بياناتك موجودة بالفعل** شغّلي مرة واحدة: `mysql -u root -p < backend/migrations/001_update_existing_db.sql`
(يضيف أعمدة `isActive` و`resetTokenHash` و`resetTokenExpires` وجدول `notifications` دون حذف بياناتك). ثم `cd backend && npm install` (أُضيفت nodemailer).

### استعادة كلمة المرور
- تسجيل الدخول ← «نسيت كلمة المرور؟» ← إدخال البريد ← رابط `/reset-password/<token>` صالح ساعة ويُستخدم مرة واحدة.
- لإرسال البريد فعليًا ضعي في `backend/.env`: `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER=بريدك`, `SMTP_PASS=App Password` (من إعدادات حساب Google ← التحقق بخطوتين ← App passwords).
- بدون إعداد SMTP يُطبع الرابط في Terminal الخاص بالباك إند (مناسب للتجربة).

### أبرز التغييرات
- رسائل Toast لكل النجاح والأخطاء، ونافذة تأكيد قبل الحذف/التعطيل.
- إشعارات حقيقية (جرس في الأعلى): الطالب عند قبوله/رفضه، والشركة عند تقديم طالب.
- الملف الشخصي: نسبة المطابقة تُحسب من الخادم (0 قبل إضافة المهارات)، وإضافة مهارة جديدة غير موجودة بالقائمة.
- الشركة: صفحة ملف الشركة، وتعديل/حذف الفرص (للمالك فقط).
- الأدمن: قائمة المستخدمين مع تعطيل/تفعيل وحذف الحساب (المعطّل لا يستطيع الدخول فورًا).
