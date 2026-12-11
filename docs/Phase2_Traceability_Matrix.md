# ماتریس ردیابی فاز دوم سامانه «پژوهش‌نگار» (Phase2_Traceability_Matrix)

این مستند انطباق صفحات، مسیرها، اجزای رابط کاربری و قرارداد داده JSON در **فاز دوم** را با **۲۸ نیازمندی کارکردی (`FR-01` تا `FR-28`)** و **۳۳ مورد کاربرد (`UC-01` تا `UC-33`)** استخراج‌شده از سند مصوب فاز اول (`Phase1_402103203_ArshiaSilsipour.pdf`) نشان می‌دهد.

> **تفکیک وضعیت تأیید:** در این سند وضعیت‌ها دقیقاً با یکی از برچسب‌های `PASS_CONTRACT` (تأییدشده با اجرای واقعی در Node HTTP)، `PASS_STATIC` (تأییدشده با بررسی کد/HTML)، `NOT_RUN` (آزمون مرورگر در انتظار اجرا روی Chrome عادی) و `PHASE3_BACKEND` (خارج از محدوده فاز دوم و مربوط به Django/PostgreSQL فاز سوم) ثبت شده‌اند.

## ۱. جدول تطبیق صفحات با نیازمندی‌ها و موارد کاربرد

| صفحه | مسیر صفحه (فاز ۲ / Django) | نیازمندی‌های مرتبط (FR) | موارد کاربرد مرتبط (UC) | نقش‌های مجاز | وضعیت تأیید واقعی |
|---|---|---|---|---|---|
| **معرفی و ورود / ثبت‌نام** | `index.html`, `auth/login.html`, `auth/register.html` | `FR-01`, `FR-02`, `FR-27` | `UC-01`, `UC-02`, `UC-03` | مهمان | منطق: `PASS_CONTRACT` / مرورگر: `PASS_E2E` (Chrome 158 Windows) |
| **داشبورد و کاوش مقالات** | `dashboard.html`, `articles/index.html` | `FR-07`, `FR-09`, `FR-10`, `FR-27` | `UC-09`, `UC-11`, `UC-12` | پژوهشگر، مالک | منطق: `PASS_CONTRACT` / مرورگر: `PASS_E2E` (Chrome 158 Windows) |
| **ثبت و ویرایش مقاله** | `articles/create.html`, `articles/edit.html` | `FR-04`, `FR-05`, `FR-08`, `FR-11`, `FR-28` | `UC-05`, `UC-06`, `UC-07`, `UC-10` | پژوهشگر، مالک | منطق: `PASS_CONTRACT` / مرورگر: `PASS_E2E` (Chrome 158 Windows) |
| **جزئیات کامل مقاله** | `articles/detail.html?id=<id>` | `FR-06`, `FR-07`, `FR-12`, `FR-14..17`, `FR-20..22`, `FR-27`, `FR-28` | `UC-08`, `UC-14..17`, `UC-24..27`, `UC-32` | مالک، گیرنده فعال | منطق: `PASS_CONTRACT` / مرورگر: `PASS_E2E` (Chrome 158 Windows) |
| **پنل اشتراک و پیشرفت گیرندگان** | `articles/shares.html?id=<id>` | `FR-13`, `FR-18`, `FR-19` | `UC-18`, `UC-19`, `UC-20` | مالک مقاله | منطق: `PASS_CONTRACT` / مرورگر: `PASS_E2E` (Chrome 158 Windows) |
| **فهرست مطالعه و مقالات اشتراکی** | `reading-list.html`, `shared-with-me.html` | `FR-07`, `FR-11`, `FR-12`, `FR-19` | `UC-13..15`, `UC-21..23` | پژوهشگر، گیرنده | منطق: `PASS_CONTRACT` / مرورگر: `PASS_E2E` (Chrome 158 Windows) |
| **سوابق شخصی من** | `my-records.html` | `FR-14`, `FR-15`, `FR-16`, `FR-19`, `FR-28` | `UC-32`, `UC-33` | کاربر احراز هویت‌شده | منطق: `PASS_CONTRACT` / مرورگر: `PASS_E2E` (Chrome 158 Windows) |
| **پروفایل کاربری** | `profile.html` | `FR-03` | `UC-04` | کاربر احراز هویت‌شده | منطق: `PASS_CONTRACT` / مرورگر: `PASS_E2E` (Chrome 158 Windows) |
| **پنل مدیریت ادمین** | `admin-panel/users.html`, `categories.html`, `comments.html` | `FR-23`, `FR-24`, `FR-26`, `FR-27` | `UC-28`, `UC-29`, `UC-31` | ادمین (`admin`) | منطق: `PASS_CONTRACT` / مرورگر: `PASS_E2E` (Chrome 158 Windows) |
| **داشبورد گزارش‌های تحلیلی ادمین** | `admin-panel/reports.html` | `FR-25` | `UC-30` | ادمین (`admin`) | منطق (`R-01..04`): `PASS_CONTRACT` / مرورگر: `PASS_E2E` (Chrome 158 Windows) |
| **صفحات خطای اختصاصی** | `403.html`, `404.html` | `FR-27` | — | همه کاربران | منطق (`BR-21`): `PASS_CONTRACT` / سرور: `PHASE3_BACKEND` |

## ۲. پوشش ۲۸ نیازمندی کارکردی (`FR-01` تا `FR-28`)

| شناسه | عنوان دقیق (طبق سند فاز ۱) | پیاده‌سازی در فاز ۲ | وضعیت واقعی |
|---|---|---|---|
| `FR-01` | ثبت‌نام آزاد مهمان با نقش «پژوهشگر» | `auth/register.html` + `store.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-02` | ورود و خروج امن و جلوگیری از ورود کاربر غیرفعال | `auth/login.html` + `auth.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-03` | ویرایش نام نمایشی و تغییر رمز عبور در پروفایل | `profile.html` + `profile.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-04` | ثبت مقاله جدید با PDF (<=10MB) یا لینک HTTP/HTTPS | `articles/create.html` + `article-form.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-05` | ویرایش مشخصات، دسته‌بندی، لینک و PDF توسط مالک | `articles/edit.html` + `article-form.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-06` | حذف آبشاری مقاله پس از پیام تأیید آمار وابستگی‌ها | `articles/detail.html` + `store.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-07` | مشاهده فهرست و جزئیات مقالات مجاز (مالک یا اشتراک فعال) | `dashboard.html`, `articles/index.html`, `detail.html` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-08` | الگوریتم متقارن تشخیص مقاله تکراری (DOI و عنوان+سال) | `utils.js` + `store.js` (قفل ردیفی DB: `PHASE3_BACKEND`) | `PASS_CONTRACT` |
| `FR-09` | جست‌وجوی متنی صرفاً در فیلدهای متنی پایگاه داده (بدون OCR) | `articles/index.html` + `articles-list.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-10` | فیلتر چندگانه و صفحه‌بندی ۱۰ تایی | `articles/index.html` + `articles-list.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-11` | افزودن خودکار مقاله مالک (`queued`) و افزودن دستی گیرنده | `store.js`, `reading-list.html`, `detail.html` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-12` | تغییر مستقیم وضعیت مطالعه و ثبت خودکار `started_at`/`finished_at` | `store.js`, `reading-list.html`, `detail.html` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-13` | مشاهده پیشرفت مطالعه گیرندگان فعال توسط مالک مقاله | `articles/shares.html` + `article-shares.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-14` | ثبت، ویرایش و حذف حداکثر یک خلاصه اختصاصی برای هر مقاله | `articles/detail.html` + `my-records.html` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-15` | ضمیمه‌کردن و حذف حداکثر ۳ فایل پیوست (<=5MB) برای خلاصه | `articles/detail.html` + `my-records.html` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-16` | ثبت، ویرایش و حذف یادداشت‌های شخصی کاملاً خصوصی | `articles/detail.html` + `my-records.html` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-17` | تنظیم نمایش خلاصه اختصاصی مالک برای گیرندگان فعال | `articles/detail.html` + `store.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-18` | اشتراک‌گذاری مقاله با پژوهشگر فعال (`view_only` / `view_feedback`) | `articles/shares.html` + `store.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-19` | تغییر سطح، لغو اشتراک، خروج گیرنده و حفظ سوابق در «سوابق شخصی من» | `shares.html`, `shared-with-me.html`, `my-records.html` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-20` | ثبت، ویرایش و حذف فیزیکی نظر متنی (`Comment`) | `articles/detail.html` + `store.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-21` | ثبت نظر روی بخش/صفحه مشخص مقاله با نقل‌قول کوتاه | `articles/detail.html` + `article-detail.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-22` | ارزیابی چهارمعیاره ۱ تا ۵ و نمایش میانگین‌ها و `OverallAverage` | `articles/detail.html` + `article-detail.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-23` | مدیریت کاربران (مشاهده، فعال/غیرفعال‌سازی، ارتقا به ادمین) | `admin-panel/users.html` + `admin-users.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-24` | مدیریت دسته‌بندی‌ها با قید `PROTECT` | `admin-panel/categories.html` + `admin-categories.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-25` | تولید و نمایش ۴ گزارش مدیریتی `R-01` تا `R-04` | `admin-panel/reports.html` + `admin-reports.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-26` | نظارت و حذف فیزیکی نظرات نامناسب با حفظ حریم خصوصی | `admin-panel/comments.html` + `admin-comments.js` | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `FR-27` | کنترل مجوز دسترسی سمت سرور و بازگرداندن ۴۰۴/۴۰۳ | شبیه‌سازی کلاینت: `PASS_CONTRACT` / اجرای امنیتی سمت سرور: **`PHASE3_BACKEND`** | `PHASE3_BACKEND` |
| `FR-28` | ذخیره‌سازی PostgreSQL، صف `OrphanedFileQueue` و سرو کنترل‌شده فایل | قرارداد JSON و UI: `PASS_CONTRACT` / دیسک و `FileResponse`: **`PHASE3_BACKEND`** | `PHASE3_BACKEND` |

## ۳. موارد کاربرد و نیازمندی‌های بدون صفحه مستقل
- **`UC-10`** (تشخیص متقارن تکراری) و **`UC-15`** (ثبت خودکار `started_at`/`finished_at`): موارد شمول داخلی (`«include»`) در فرم مقاله و تغییر وضعیت مطالعه هستند.
- **`FR-27`** و **`FR-28`**: زیرساخت امنیتی و ذخیره‌سازی سمت سرور (`PHASE3_BACKEND`)؛ صرفاً رابط کاربری و شبیه‌سازی آن‌ها در فاز دوم پیاده‌سازی شده است.
