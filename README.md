# CEVO – موقع ويب

الموقع المباشر: https://luffy-7-sudo25.github.io/cevo/

HTML + Tailwind CSS + JavaScript، بدون أي مكتبات إضافية وقت التشغيل.

## التشغيل
**ويندوز:** دبل كليك على `start-windows.bat` (يحتاج Node.js من nodejs.org) وبفتح الموقع على `http://localhost:3000`.

**أي نظام:** `node server.js` ثم افتح `http://localhost:3000`.

الموقع بفتح كمان من `index.html` مباشرة، لكن الدخول الحقيقي بجوجل وفيسبوك وآبل لا يعمل من ملف، لازم عنوان ويب. وأحيانًا المتصفح ما بحفظ السلة والدخول بعد تحديث الصفحة لما يكون الموقع مفتوح كملف.

لعرض كل الشاشات بصفحة واحدة: أضف `#/screens` لآخر الرابط.

## الدخول بجوجل وفيسبوك وآبل
الكود جاهز في `js/auth.js`. كل زر يعمل كتجربة إلى أن تضع المعرّف الخاص به في `js/config.js`:

| الزر | من أين | ماذا تضع |
|---|---|---|
| Google | console.cloud.google.com ← Credentials ← OAuth client ID ← Web application. أضف `http://localhost:3000` و `http://localhost` (وعنوان موقعك بعد النشر) في Authorized JavaScript origins | `googleClientId` |
| Facebook | developers.facebook.com ← Create app ← Facebook Login ← Web. على localhost يعمل فقط والتطبيق في وضع Development | `facebookAppId` |
| Apple | developer.apple.com ← Services ID مع Sign in with Apple. يحتاج حساب مطوّر وموقع https منشور، ولا يعمل على localhost | `appleServicesId` و `appleRedirectUri` |

لا تضع أي Client Secret في ملفات الموقع. لو صار الموقع منتجًا حقيقيًا، لازم سيرفر يتحقق من تسجيل الدخول.

## الملفات
| الملف | الوظيفة |
|---|---|
| `index.html` | هيكل الصفحة |
| `css/style.css` | ملف Tailwind الجاهز (لا تعدّله يدويًا) |
| `src/input.css` | ألوان المشروع والوضع الداكن ومكونات Tailwind |
| `tailwind.config.js` | إعدادات Tailwind |
| `js/config.js` | معرّفات الدخول بجوجل وفيسبوك وآبل |
| `js/auth.js` | كود الدخول الاجتماعي |
| `js/brand-icons.js` | أيقونات الشركات (simple-icons، رخصة CC0) |
| `server.js` | سيرفر محلي صغير |
| `js/data.js` | البيانات: المحلات والمنتجات والأطباء والكورسات |
| `js/app.js` | الصفحات والتنقل والسلة والحجز والنوافذ |
| `assets/` | الصور المحلية وخط Inter |

## تعديل التصميم
تعديل البيانات في `js/data.js` يظهر مباشرة. إذا أضفت أصناف Tailwind جديدة:

```bash
npm install
npm run build
```

## الصور
الصور عالية الجودة تُحمّل من Unsplash وتحتاج إنترنت. بدون إنترنت تظهر النسخ المحلية الأصغر من `assets/images`.
لاستخدام المحلية دائمًا: غيّر `USE_ONLINE_PHOTOS` إلى `false` في أول `js/app.js`.

## ملاحظات
- نسخة عرض بدون خادم أو قاعدة بيانات: الدخول بالإيميل والدفع والاتصال تجريبية.
- السلة والطلبات والمفضلة تُحفظ في متصفحك فقط. كلمات المرور وبيانات الدفع لا تُحفظ ولا تُرسل.
- الأسماء والأسعار والتقييمات بيانات تجريبية.


## الحقوق
© 2026 Mohammad Yazan Hassanein. جميع الحقوق محفوظة. التفاصيل في `LICENSE.txt`.
في النسخة المنشورة تظهر فقط أزرار الدخول التي وُضع لها معرّف.
