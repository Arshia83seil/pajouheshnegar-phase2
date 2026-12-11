# سامانه «پژوهش‌نگار» (PajouheshNegar) — فاز دوم: رابط کاربری (Frontend) و قرارداد داده‌های JSON

- **دانشجو:** عرشیا سیل‌سپور (Arshia Silsipour) — شماره دانشجویی: `402103203`
- **مخزن رسمی GitHub:** [https://github.com/Arshia83seil/pajouheshnegar-phase2](https://github.com/Arshia83seil/pajouheshnegar-phase2) (شاخه `main`)
- **ساختار واقعی پروژه روی دیسک:** `19` صفحه HTML5، `5` لایه CSS3، `8` ماژول Core (`assets/js/core/*.js`)، `15` کنترلر صفحه (`assets/js/pages/*.js`)، `2` اسکریپت اعتبارسنجی (`scripts/*.mjs`)، `11` جدول قفل‌شده JSON (`75` رکورد) + `schema-manifest.json` و `24` تصویر واقعی Dark/Light در `tests/screenshots/`.
- **فناوری‌های قفل‌شده فاز اول:** HTML5، CSS3 (RTL فارسی، Flexbox، CSS Grid، تم تاریک/روشن)، Vanilla JavaScript ES6+، Fetch API، SVG و Canvas 2D (بدون React، Vue، Angular، Bootstrap یا Next.js).

## ۱. اجرای پروژه
- **VS Code Live Server:** پوشه پروژه را باز کرده و روی `index.html` گزینه **Open with Live Server** را بزنید.
- **سرور داخلی Python:** `python -m http.server 8000` و سپس باز کردن `http://localhost:8000/index.html`.
- **حساب‌های دمو (رمز عبور: `Pass1234`):** پژوهشگران `arshia_s`، `sara_m`، `reza_k`، `niloofar_h`، کاربر غیرفعال `mahdi_r` و مدیران `admin_pn` و `admin_kazemi`.

## ۲. نتایج واقعی آخرین اجرای آزمون‌ها (`tests/last_qa_results.json`)
- **زمان اجرای ثبت‌شده:** `2026-12-11` (روی Windows + Google Chrome 158، فقط `http://127.0.0.1`)
- **وضعیت کلی:** **`PASS` — `52/52` (`100.0%`)**
- **`PASS_CONTRACT`:** `37` (اعتبارسنجی ۱۱ جدول JSON با ۷۵ رکورد، ۶۲۲ فیلد، ۱۱۵ FK، ۷۹ قید یکتایی و ۱۹ صفحه HTML + ۳۶ سناریوی قوانین `BR-01..34` و گزارش‌های `R-01..04`)
- **`PASS_STATIC`:** `5` (بررسی نحو `25` فایل JS/MJS، پالت ۷ رنگ فاز اول، نبود فریم‌ورک غیرمجاز، Canvas 2D و Modal A11y)
- **`PASS_E2E`:** `10` (۱۰ گروه آزمون واقعی مرورگر: HTTP 200 هر ۱۱ فایل JSON، ممیزی WCAG 2.2 AA روی `2147` عنصر در `38` رندر با `0` خطا، `380/380` رندر واکنش‌گرا در عرض‌های `360px` تا `1920px` با `0` سرریز، `18/18` معیار A11y، ۵ سناریوی کامل UI/XSS/RBAC و عملکرد Canvas 2D)
- **`FAIL`:** `0` | **`NOT_RUN`:** `0`

## ۳. شفافیت محدودیت‌های فاز دوم (`PHASE3_BACKEND`)
امنیت واقعی سمت سرور (`FR-27`: احراز هویت سرور Django، هش PBKDF2/Argon2، کوکی `HttpOnly`، توکن CSRF، قفل ردیفی PostgreSQL) و ذخیره‌سازی امن فایل (`FR-28`: `PRIVATE_MEDIA_ROOT` و `FileResponse`) خارج از محدوده فرانت‌اند فاز دوم بوده و متعلق به فاز سوم هستند.
