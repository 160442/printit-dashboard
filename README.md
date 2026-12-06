# PrintIt Dashboard

لوحة تحكم مسؤولي منصة **Print It** (طباعة قطع ثلاثية الأبعاد): إدارة المنتجات والتصنيفات والطلبات وطلبات الطباعة المخصصة وعرض المستخدمين.

> المتجر (واجهة الزبائن) في مستودع منفصل: <https://github.com/160442/printit-project>

## المزايا

- تسجيل دخول للأدمن فقط (يُرفض أي حساب دوره غير `ADMIN`).
- لوحة رئيسية برسوم بيانية (مبيعات، حالات الطلبات، أكثر المنتجات طلباً).
- إدارة المنتجات مع المتغيرات (variants) والصور.
- إدارة التصنيفات (إضافة وتعديل وتعطيل).
- متابعة الطلبات وتحديث حالتها.
- مراجعة طلبات الطباعة المخصصة وإرسال عروض الأسعار (quotes).
- عرض المستخدمين.
- واجهة عربية/إنجليزية مع RTL/LTR، ووضع فاتح/داكن.

## التقنيات

| المجال | الأدوات |
|---|---|
| الإطار | React 19 + TypeScript + Vite 8 |
| التوجيه | React Router 8 (صفحات lazy-loaded) |
| الستايل | Tailwind CSS 4 + shadcn/ui (`base-nova`) |
| البيانات | TanStack Query + axios |
| الحالة | Zustand (حالة المصادقة) |
| النماذج والتحقق | React Hook Form + Zod |
| الرسوم البيانية | Recharts |
| الاختبارات | Vitest |

## المتطلبات

- Node.js **22.22 أو أحدث** (متطلب `react-router` 8؛ الـ CI يستخدم Node 22)
- حساب بدور `ADMIN` على الـ API ([Swagger](https://print-it-g3bv.onrender.com/api/docs))

## التشغيل

```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:3001
```

- المنفذ `3001` ثابت (`strictPort`)؛ إذا كان مشغولاً سيفشل التشغيل بدل تغيير المنفذ.
- خادم Vite يمرّر `/api` و`/media` إلى الـ backend حتى يبقى كوكي الجلسة (`SameSite=Strict`) على نفس الأصل.
- خدمة Render المجانية قد تحتاج حتى 90 ثانية لتستيقظ في أول طلب (مهلة الطلبات مضبوطة على 90 ثانية).

## متغيرات البيئة

| المتغير | القيمة الافتراضية | الوصف |
|---|---|---|
| `VITE_API_URL` | `/api/v1` | قاعدة الـ API. اتركها نسبية ليعمل البروكسي |
| `VITE_BACKEND_HOST` | `print-it-g3bv.onrender.com` | هدف البروكسي، ولإعادة كتابة روابط الوسائط المطلقة إلى مسارات نسبية |

> **تنبيه:** لا تضع `VITE_API_URL` رابطاً مطلقاً إلى Render؛ وإلا سيمنع `SameSite=Strict` إرسال كوكي الجلسة.
>
> ملف `.env` غير مرفوع إلى git. الملف المرجعي هو `.env.example`.

## الأوامر

| الأمر | الوظيفة |
|---|---|
| `npm run dev` | تشغيل خادم التطوير |
| `npm run build` | فحص الأنواع ثم بناء الإنتاج (`tsc -b && vite build`) |
| `npm run preview` | معاينة نسخة البناء محلياً |
| `npm run lint` | ESLint |
| `npm run typecheck` | فحص الأنواع (`tsc -b`) |
| `npm test` | تشغيل الاختبارات مرة واحدة (Vitest) |
| `npm run test:watch` | الاختبارات في وضع المراقبة |

يشغّل GitHub Action في `.github/workflows/ci.yml` الأوامر `lint` و`test` و`build` على كل Pull Request وعلى كل push إلى `main`.

## النشر

بروكسي Vite مخصّص للتطوير والمعاينة المحلية فقط. عند نشر نسخة `dist/` في الإنتاج يجب أن يمرّر خادم الويب (Nginx مثلاً) المسارين `/api` و`/media` إلى الـ backend على نفس الأصل، وإلا لن يصل كوكي الجلسة.

## البنية

```
src/
  api/          عميل axios (CSRF + الجلسة)، وحدات الـ endpoints، queryKeys.ts
  assets/       الخطوط (Ruaq Arabic)، الشعار، النقشة
  components/   التخطيط (Sidebar, Header) و components/ui (shadcn)
  features/     مكوّنات كل ميزة (product, request)
  hooks/        useProduct, useOrder, useCustomRequest ... (react-query)
  i18n/         عربي/إنجليزي مع RTL/LTR
  lib/          format, schemas (zod), placeholder
  pages/        صفحات اللوحة (lazy-loaded من App.tsx)
  stores/       auth-store (zustand)
  types/        أنواع استجابات الـ API
```

الاختبارات بجانب الملفات التي تختبرها (`*.test.ts`)، والمسار `@/` يشير إلى `src/`.

## الصفحات

| المسار | الصفحة |
|---|---|
| `/login` | تسجيل الدخول |
| `/` | اللوحة الرئيسية |
| `/products`، `/products/:id` | المنتجات وتفاصيل المنتج |
| `/categories` | التصنيفات |
| `/orders`، `/orders/:id` | الطلبات وتفاصيل الطلب |
| `/requests`، `/requests/:id` | طلبات الطباعة المخصصة وتفاصيلها |
| `/users` | المستخدمون |

كل المسارات ما عدا `/login` محمية؛ أي مسار غير معروف يُحوَّل إلى `/`.

## مسارات الـ API (Admin)

| المجال | المسارات |
|---|---|
| Auth | `GET /auth/csrf-token`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` |
| Users | `GET /admin/users` |
| Categories | `GET/POST /admin/categories`, `PATCH /admin/categories/{id}` (التعطيل عبر `isActive`، لا يوجد DELETE) |
| Products | `GET/POST /admin/products`, `GET/PATCH /admin/products/{id}` |
| Variants | `POST /admin/products/{id}/variants`, `PATCH/DELETE /admin/variants/{id}` |
| Images | `POST /admin/products/{id}/images`, `DELETE /admin/products/{id}/images/{imageId}` |
| Orders | `GET /admin/orders`, `GET/PATCH /admin/orders/{id}` |
| Custom requests | `GET /admin/custom-requests`, `GET/PATCH /admin/custom-requests/{id}`, `POST /admin/custom-requests/{id}/quotes` |

## ملاحظات تقنية

- **الجلسة:** الجلسة في cookie فقط (`sid`)، ولا يُخزَّن أي token في `localStorage`. المخزَّن محلياً تفضيلا اللغة (`printit-language`) والثيم (`printit-theme`) فقط.
- **CSRF:** قبل أي `POST/PATCH/PUT/DELETE` يُجلب رمز CSRF ويُرسل في `X-CSRF-Token`، ويُصفَّر عند 401 وبعد تسجيل الدخول (لأن الجلسة تتجدّد).
- **الصلاحيات:** بعد تسجيل الدخول يُتحقق من أن دور المستخدم `ADMIN`، وإلا يُسجَّل خروجه فوراً وتظهر رسالة توضيحية.
- **الرابط كمصدر للحالة:** الفلاتر والترقيم محفوظة في الرابط (`?page=2&status=QUOTED`).
- **الكاش:** مفاتيح react-query كلها من `src/api/queryKeys.ts`؛ استخدموا مفاتيح `*All` للإبطال الشامل.
- **إحصاءات اللوحة الرئيسية:** تُحسب في المتصفح من آخر 100 سجل لكل نوع (منتجات، طلبات، طلبات مخصصة) وتظهر رسالة تنبيه بذلك، إلى أن يوفّر الـ API endpoint للإحصاءات.
- **المستخدمون:** الـ API يرجع مصفوفة كاملة بلا ترقيم أو فلترة، فالترقيم والفلترة حسب الدور يتمّان في الواجهة.
- **الأسعار:** تُخزَّن وتُعالَج بأصغر وحدة نقدية (`*Minor`) وتُعرض بالليرة السورية (ل.س / SYP).
- **الوسائط:** روابط صور المنتجات المطلقة المشيرة إلى الـ backend تُحوَّل إلى مسارات نسبية (`/media/...`)، وروابط مرفقات الطلبات المخصصة تُبقى على نفس الأصل لتُرسل معها كوكي الجلسة.
- **الترجمة:** النص العربي هو المفتاح؛ عند اللغة العربية يُعرض كما هو، وعند الإنجليزية يُبحث عن ترجمته في `src/i18n/LanguageProvider.tsx` (إن لم توجد يظهر النص العربي). أضيفوا أي نص جديد هناك.
