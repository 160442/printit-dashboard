# ربط داشبورد Print It مع الـ API الحقيقي

## الإعداد الحالي

- `VITE_USE_MOCKS=false`
- `VITE_API_URL=/api/v1`
- بروكسي Vite يحوّل `/api` و `/media` إلى `https://print-it-g3bv.onrender.com`
  (نفس الأصل `localhost:3001`، لذلك يبقى كوكي الجلسة `sid` مع `SameSite=Strict` يعمل).

السبب: استدعاء Render مباشرة من المتصفح (cross-origin) يجعل المتصفح يرفض إرسال كوكي
الجلسة، لأن الـ Backend يضبطه بـ `SameSite=Strict`.

## التشغيل

```bash
cd "C:\Users\Rama\Documents\Default Project\printit-dashboard"
npm install
npm run dev
```

يفتح على: http://localhost:3001

في الكونسول يظهر:

```
[PrintIt API] REAL backend → /api/v1
```

## تم التحقق منه فعلياً عبر البروكسي

| الخطوة | النتيجة |
|--------|---------|
| `GET /api/v1/auth/csrf-token` | 200 |
| `POST /api/v1/auth/login` بالحساب المقدم | 200 + كوكي جلسة |
| `GET /api/v1/auth/me` | 200 (`role: "CUSTOMER"`) |
| `GET /api/v1/admin/users` | **403 FORBIDDEN** |
| تسجيل الدخول من واجهة الموقع | تظهر رسالة أن الحساب `CUSTOMER` وليس `ADMIN` |

## المشكلة الحالية (مهم)

الحساب `demo.admin@example.com` مسجّل على السيرفر بدور **CUSTOMER**، وليس **ADMIN**.
لذلك كل مسارات `/admin/*` ترجع `403`. الواجهة ترفض الدخول لأنها مخصصة للأدمن فقط.

الحل: من مالك الـ Backend، غيّر دور هذا الحساب إلى `ADMIN` في قاعدة البيانات،
أو أنشئ حساب أدمن جديداً وزوّدنا ببياناته. لا توجد نقطة API عامة لترقية الحساب.

## ملاحظات توافق الـ API

- الأسعار في الـ API نصوص عشرية مثل `"150.00"`، وقد تم توحيدها في طبقة `src/api`.
- `GET /admin/users` يرجع مصفوفة مباشرة وليس `{ data }`، وتم تطبيعها في `src/api/users.ts`.
- ترقيم `GET /admin/products` يأتي `total` كنص عشري، وتم تحويله إلى رقم.
- `GET /admin/orders` غير موجود في الـ Backend الحالي. الصفحات تعرض تنبيهاً واضحاً
  بدل الانهيار، والـ Endpoint الوحيد للطلبات هو `/orders` الخاص بالزبون.
- صور المنتجات تُخدم من `/media/{key}` وتمر عبر نفس البروكسي.

## البناء

```bash
npm run build
```

البناء ينجح حالياً بدون أخطاء TypeScript.
