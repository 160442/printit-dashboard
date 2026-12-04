ملفات الربط مع الـ API الحقيقي فقط
ضع هذه الملفات فوق مشروعك (استبدال).

مهم لتفعيل الباك الحقيقي:
1) تأكد أن ملف .env في جذر المشروع (جنب package.json) يحتوي:
   VITE_USE_MOCKS=false
   VITE_API_URL=https://print-it-g3bv.onrender.com/api/v1

2) أوقف السيرفر (Ctrl+C) ثم:
   npm run dev

3) افتح الكونسول في المتصفح:
   لازم تشوف: [PrintIt API] REAL backend → https://print-it-g3bv.onrender.com/api/v1
   إذا شفت MOCK mode → الـ .env مو مقروء أو VITE_USE_MOCKS مو false

4) CORS: الباك لازم يسمح بأصل الفرونت (مثلاً http://localhost:5173)
   مع Access-Control-Allow-Credentials: true
   وإلا تسجيل الدخول يفشل حتى لو الباك شغال.

5) استخدم حساب ADMIN حقيقي على السيرفر.
