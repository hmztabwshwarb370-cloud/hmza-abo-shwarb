# مدونة حمزة أبو شوارب - نسخة Google Sheets

هذه النسخة تدعم إدارة المشاريع والمقالات من `admin.html` وربطها مع Google Sheets عبر Apps Script.

## التشغيل المحلي
افتح `index.html` مباشرة.

## لوحة التحكم
افتح:
`admin.html`

كلمة المرور الافتراضية:
`1234`

تغيير كلمة المرور من:
`js/main.js`

```js
const ADMIN_PASSWORD = "1234";
```

## تفعيل Google Sheets

1. أنشئ Google Sheet جديد.
2. من Google Sheet افتح:
   Extensions > Apps Script
3. احذف أي كود موجود.
4. انسخ محتوى الملف:
   `apps-script/Code.gs`
5. الصق الكود داخل Apps Script.
6. اضغط Save.
7. من Apps Script اضغط Run للدالة:
   `setupSheets`
   ووافق على الصلاحيات.
8. اضغط:
   Deploy > New deployment
9. اختر النوع:
   Web app
10. الإعدادات:
   Execute as: Me
   Who has access: Anyone
11. اضغط Deploy.
12. انسخ رابط Web App الذي ينتهي بـ `/exec`.
13. افتح الملف:
   `js/main.js`
14. ضع الرابط هنا:

```js
const GOOGLE_APPS_SCRIPT_URL = "ضع_رابط_exec_هنا";
```

15. تأكد أن رمز الحماية في `main.js` يطابق `Code.gs`:

```js
const ADMIN_API_TOKEN = "hamza-blog-secret";
```

وفي Code.gs:

```js
const API_TOKEN = 'hamza-blog-secret';
```

16. ارفع الملفات المعدلة على GitHub.

## ملاحظات مهمة
- إذا رفعت صورة كبيرة من الجهاز قد يرفضها النظام لأن Google Sheets غير مناسب للصور الكبيرة.
- الأفضل استخدام رابط صورة للمشروع من خدمة استضافة صور أو من داخل GitHub نفسه.
- إذا تركت رابط الصورة فارغاً لن يظهر أي فراغ في كرت المشروع.
- إذا تركت رابط المشروع فارغاً يظهر زر "طلب مشروع مشابه".
