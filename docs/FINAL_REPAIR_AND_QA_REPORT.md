# گزارش نهایی ممیزی مجدد، اصلاح ریشه‌ای و تضمین کیفیت — پژوهش‌نگار (Phase 2)

- **پروژه:** سامانه مطالعه، خلاصه‌نویسی و ارزیابی مقالات علمی «پژوهش‌نگار» (`PajouheshNegar`)
- **دانشجو:** عرشیا سیل‌سپور (`402103203`)
- **فناوری‌های قفل‌شده:** `HTML5`, `CSS3`, `Vanilla JS (ES6+)`, `Fetch API`, `11 Locked JSON Tables`
- **خروجی خام قابل بازتولید:** `tests/last_qa_results.json` (تولیدشده با `python3 tests/run_qa_suite.py`)

---

## ۱. جدول تغییرات انجام‌شده در ممیزی نهایی و تست تأییدکننده

| فایل تغییریافته | ایراد کشف‌شده در ممیزی مجدد | اصلاح اعمال‌شده | تست تأییدکننده |
|---|---|---|---|
| `assets/css/components.css` | نسبت کنتراست `3.54:1` تا `3.84:1` (< `4.5:1`) در `.btn-primary` (تاریک)، `.btn-accent`، `.tab-btn.active` (تاریک) و `.badge-accent` (تاریک و روشن) | اصلاح دقیق توقف‌های گرادیان (`#1A4971 -> #246878` و `#1E6B7B -> #175260`) و رنگ متن نشان‌ها (`#145664` در روشن و `#9CE8F5` در تاریک) برای دستیابی به نسبت `>= 5.9:1` | `wcag_contrast_audit` (`980/980 PASS`, `0` خطا) |
| `index.html` | کنتراست `3.71:1` و `4.47:1` در دو نشان درون کارت سه‌بعدی هیرو | تیره‌تر کردن پس‌زمینه نیمه‌شفاف نشان‌های کارت هیرو برای دستیابی به کنتراست `> 8.5:1` | `wcag_contrast_audit` (`0` خطا) |
| `assets/js/core/store.js` | نبود اعتبارسنجی `BR-09` (فرمت `.pdf` / MIME / سقف ۱۰MB) در لایه Store و نبود متد گزارش منبع بارگذاری داده | افزودن اعتبارسنجی کامل `BR-09` به `validateArticlePayload` + افزودن `PN_STORE.getDataSource()` (`fetch_json` / `seed_fallback` / `localStorage`) | `br09_pdf_size_and_mime_validation` (`PASS`) |
| `assets/js/core/spatial-fx.js` | ادامه اجرای حلقه `requestAnimationFrame` هنگام خروج بوم Canvas 2D از دید و نبود محافظت لمسی کامل برای tilt | بازنویسی با `IntersectionObserver` (توقف خودکار خارج از دید)، `visibilitychange`، `ResizeObserver`، Pointer Events لمسی و `PN_SPATIAL.getPerfState()` | `perf_canvas_pauses_offscreen_and_uses_resize_observer` (`PASS`) |
| `articles/create.html` و `articles/edit.html` | پرش سطح سرتیتر از `<h1>` به `<h3>` | اصلاح سلسله‌مراتب سرتیتر به `<h2>` برای انطباق کامل با WCAG 2.2 | `static_and_json_contract` (`PASS`) |
| `tests/run_qa_suite.py`, `tests/requirements.txt`, `tests/README.md` | استفاده قبلی از `file://` و `time.sleep` و ماتریس محدود ۳ عرض | ارتقا به سرور محلی `http://127.0.0.1`، `WebDriverWait`، ماتریس کامل **۱۰ عرض × ۲ تم = ۳۸۰ رندر**، ممیزی واقعی کنتراست **۹۸۰ عنصر**، تست واقعی `Tab`/`Shift+Tab` Focus Trap و **۲۹ سناریوی** E2E/امنیت/عملکرد | `all_executed_passed: true` |
| `docs/BR_TEST_TRACEABILITY_MATRIX.md`, `docs/QA_REPORT.md`, `README.md` | تناقض عددی بین اسناد (۳ عرض / ۸ عرض / ۱۰ عرض) و نبود ماتریس ردیابی تست `BR-01..BR-34` | همگام‌سازی کامل تمام اسناد و ایجاد ماتریس ردیابی `BR-01..BR-34`، `SC-01..SC-11` و `R-01..R-04` | بررسی متقابل مستندات (`0` تناقض) |

---

## ۲. خلاصه عددی نتایج آخرین اجرای واقعی (`tests/last_qa_results.json`)

| بخش آزمون | تعداد بررسی | موفق (`PASS`) | ناموفق (`FAIL`) | اجرا نشده (`NOT RUN`) |
|---|---:|---:|---:|---:|
| قرارداد داده ۱۱ جدول JSON، `schema-manifest.json`، تطابق `seed-fallback.js` و لینک‌های ۱۹ صفحه | ۱۱۵ FK + ۱۹ صفحه | همه | ۰ | ۰ |
| ماتریس رندر زنده واکنش‌گرایی (**۱۹ صفحه × ۱۰ عرض × ۲ تم**) | ۳۸۰ رندر | **۳۸۰** | ۰ | ۰ |
| ممیزی واقعی کنتراست رنگی WCAG 2.2 AA (Dark & Light) | ۹۸۰ عنصر | **۹۸۰** | ۰ | ۰ |
| تست‌های عملکردی، قوانین `BR`، امنیت، Focus Trap و عملکرد Canvas 2D | ۲۹ سناریو | **۲۹** | ۰ | ۰ |
| سرو زنده ۱۱ فایل JSON از `http://127.0.0.1` (`urllib`) | ۱۱ فایل | **۱۱** | ۰ | ۰ |
| تست Same-Origin `Fetch API` مرورگر روی `http://127.0.0.1` | ۱ سناریو | ۰ | ۰ | **۱** (`NOT_RUN_SANDBOX_POLICY`) |

---

## ۳. شفافیت درباره مورد `NOT_RUN_SANDBOX_POLICY` و محدودیت‌های فاز دوم
1. **سیاست شبکه کانتینر (`URLBlocklist`):** در محیط کانتینر ایزوله، مرورگر کرومیوم دسترسی به `http://127.0.0.1` را مسدود می‌کند؛ بنابراین تست Same-Origin مرورگر با عنوان دقیق `NOT_RUN_SANDBOX_POLICY` ثبت شده است. روی دستگاه شخصی دانشجو یا استاد، با اجرای `python3 tests/run_qa_suite.py` تمام تست‌ها به‌صورت خودکار از طریق سرور محلی `http://127.0.0.1` بدون `--disable-web-security` اجرا می‌شوند.
2. **ماهیت گرافیک سه‌بعدی:** انیمیشن پس‌زمینه با **Canvas 2D** و پرسپکتیو ریاضی سه‌بعدی پیاده‌سازی شده است (نه WebGL) و برای کارایی بهینه هنگام خروج از کادر دید یا مخفی شدن تب متوقف می‌شود.
3. **امنیت سمت کلاینت در فاز دوم:** `demo_client_only_v1$` و `localStorage` صرفاً جهت نمایش و جلوگیری از ذخیره رمز خام در دموی فرانت‌اند است و امنیت واقعی (هش `PBKDF2`/`Argon2`، نشست امن، `CSRF` و `RBAC` سرور) مربوط به فاز سوم (Django + PostgreSQL) خواهد بود.
