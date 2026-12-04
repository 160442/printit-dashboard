# برنت إت — لوحة الأدمن (src)

## ما تم تضمينه

```
src/
├── api/           ← ربط Backend (Admin فقط)
│   ├── client.ts  ← axios + CSRF + withCredentials
│   ├── auth.ts
│   ├── requests.ts
│   ├── orders.ts
│   ├── catalog.ts
│   ├── users.ts
│   └── index.ts
├── stores/
│   └── auth-store.ts   ← zustand (جلسة الأدمن)
├── types/
│   └── api.ts
├── lib/
│   ├── utils.ts
│   └── format.ts       ← أسعار SYP + تواريخ عربية
├── pages/
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── RequestsPage.tsx
│   ├── RequestDetailPage.tsx
│   ├── OrdersPage.tsx
│   ├── OrderDetailPage.tsx
│   ├── ProductsPage.tsx
│   ├── ProductDetailPage.tsx
│   ├── CategoriesPage.tsx
│   └── UsersPage.tsx
├── components/         ← UI + Sidebar عربي
├── hooks/
├── App.tsx             ← Router + React Query
└── main.tsx
```

## تفعيل الـ Backend الحقيقي

1. في **جذر مشروع Vite** (حيث يوجد `package.json` و `vite.config`) أنشئ ملف `.env`:

```env
VITE_API_URL=http://localhost:3000/api/v1
VITE_USE_MOCKS=false
```

> غيّر `VITE_API_URL` إذا الـ Backend يعمل على بورت أو دومين مختلف  
> (مثال: `https://api.printit.example/api/v1`).

2. تأكد أن الـ Backend:
   - يعمل على العنوان أعلاه
   - يدعم **CORS** مع `credentials: true` (Session Cookie)
   - يرسل `Access-Control-Allow-Origin` لنطاق الفرونت (مثلاً `http://localhost:5173`) وليس `*`
   - يفعّل `Access-Control-Allow-Credentials: true`

3. أعد تشغيل فرونت Vite بعد أي تعديل على `.env`:

```bash
npm run dev
```

4. في كونسول المتصفح يجب أن ترى:

```
[PrintIt API] REAL backend → http://localhost:3000/api/v1
```

إذا ظهر `MOCK mode` فهذا يعني أن `VITE_USE_MOCKS` لم يُضبط على `false` أو أن السيرفر لم يُعد تشغيله.

### الرجوع للـ Mock (بدون Backend)

```env
VITE_USE_MOCKS=true
```

ثم أعد تشغيل `npm run dev`.

### ملاحظات مهمة للـ Backend الحقيقي

| الموضوع | التفاصيل |
|--------|----------|
| Session | كل الطلبات تستخدم `withCredentials: true` |
| CSRF | قبل أي `POST/PATCH/PUT/DELETE` يُجلب `/auth/csrf-token` ويُرسل في `X-CSRF-Token` |
| بعد Login | تُمسح CSRF القديمة وتُجلب واحدة جديدة لأن الجلسة تتجدد |
| صلاحية الدخول | الواجهة تقبل فقط `role === "ADMIN"` |
| حساب تجريبي | استخدم حساب أدمن موجود في الـ Backend |

## المسارات المربوطة

| الصفحة | API |
|--------|-----|
| Login | POST /auth/login, GET /auth/me, POST /auth/logout |
| Dashboard | إحصائيات من /admin/custom-requests و /admin/orders |
| الطلبات المخصصة | GET/PATCH /admin/custom-requests + quotes |
| الطلبات | GET/PATCH /admin/orders |
| المنتجات | GET/POST/PATCH /admin/products + variants + images |
| التصنيفات | GET/POST/PATCH/DELETE /admin/categories |
| المتغيرات | PATCH/DELETE /admin/variants/{id} |
| المستخدمون | GET /admin/users |

لا يوجد أي ربط لـ API الزبون (سلة، دفع، تقييمات...).
