<div dir="rtl">

# موقع هدايا Alphaa للسنة الجديدة 2027

الموظف يكتب اسمه وإيميله ودولته، فيفتح صندوق الهدايا ويظهر له كارت بهديته. الهدايا والنتائج في Google Sheet واحد.

## 1. تجهيز الشيت (مرة واحدة)

1. أنشئ Google Sheet جديد، وافتح **Extensions > Apps Script**.
2. من **Project Settings** فعّل **Show "appsscript.json" manifest file in editor**.
3. انسخ محتوى `google/Code.gs` و `google/appsscript.json` في الملفين بنفس الاسم، واحفظ.
4. من **Project Settings > Script Properties** أضف `SHARED_SECRET`، وقيمته نص عشوائي طويل (40 حرف أو أكثر).
5. شغّل الدالة `setup` ووافق على الصلاحيات. ستظهر صفحتان: `Gifts` و `Responses`.
6. اختر **Deploy > New deployment > Web app**، بإعداد **Execute as: Me** و **Who has access: Anyone**. انسخ الرابط الذي ينتهي بـ `/exec`.

لو اختيار **Anyone** غير موجود، فإدارة Google Workspace مانعة ذلك. استخدم حسابًا آخر أو اطلب منهم السماح.

## 2. الهدايا

في صفحة `Gifts` ثلاثة أعمدة: `Egypt` و `UAE` و `Other` (لكل الدول الأخرى). اكتب كل هدية في صف تحت عمود دولتها. أي تعديل يظهر فورًا بدون رفع الموقع من جديد. لا تغيّر أسماء الأعمدة.

- الاختيار عشوائي، ونفس الهدية ممكن تظهر لأكثر من شخص. لا يوجد حد للكمية.
- لتكرار ظهور هدية أكثر من غيرها، اكتبها في أكثر من صف.
- كل إيميل له هدية واحدة. لو دخل مرة ثانية يرى نفس الهدية.
- لإعادة المحاولة لإيميل معين، احذف صفه بالكامل من `Responses`.

## 3. الرفع على Vercel

ارفع المشروع، وأضف هاتين القيمتين في **Environment Variables**:

- `SHEET_WEBAPP_URL`: رابط `/exec`
- `SHEET_SHARED_SECRET`: نفس قيمة `SHARED_SECRET`

لو عدّلت `Code.gs` بعد ذلك: **Deploy > Manage deployments > Edit > New version**، حتى يبقى الرابط كما هو.

## التشغيل على جهازك

نفّذ `npm install`، ثم انسخ `.env.example` باسم `.env.local`. للتجربة بدون Google استخدم `http://127.0.0.1:3528/exec` و `local-mock-only`، وشغّل `npm run mock` ثم `npm run dev`. الموقع على `http://localhost:3527`، والعربي على `/ar`.

للاختبارات: `npm run build` ثم `npm test`.

## اللوجو

ملف اللوجو هو `public/art/logo-mark.svg`، وكلمة Alphaa مكتوبة في `src/components/gift-experience.tsx`. اللوجو الأبيض على الصندوق جزء من الصورة.

</div>
