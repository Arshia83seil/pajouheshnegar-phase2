# سامانه «پژوهش‌نگار» (PajouheshNegar) — فاز دوم: رابط کاربری (Frontend) و قرارداد داده‌های JSON

- **دانشجو:** عرشیا سیل‌سپور (Arshia Silsipour)
- **شماره دانشجویی:** `402103203`
- **درس:** طراحی وب — پروژه پایانی (فاز دوم)
- **فناوری‌های قفل‌شده فرانت‌اند:** `HTML5`, `CSS3` (راست‌به‌چپ فارسی + واکنش‌گرا در ۱۰ عرض صفحه + حالت تاریک/روشن با کنتراست WCAG 2.2 AA), `Vanilla JavaScript (ES6+)`, `Fetch API` (بدون React، Vue، Angular، Bootstrap یا DRF)
- **گرافیک و حرکت:** بوم تعاملی **Canvas 2D با پرسپکتیو سه‌بعدی** (نه WebGL) مجهز به توقف خودکار خارج از کادر دید (`IntersectionObserver`)، `ResizeObserver` و پشتیبانی کامل از `prefers-reduced-motion`.

## ۱. نحوه اجرا روی سیستم شخصی (ویندوز و VS Code)

### روش اول (پیشنهادی): با VS Code و افزونه Live Server
1. فایل فشرده پروژه را استخراج کنید و پوشه `pajouheshnegar-phase2` را در **VS Code** باز کنید.
2. افزونه **Live Server** (از Ritwick Dey) را نصب کنید.
3. روی فایل `index.html` کلیک راست کرده و گزینه **Open with Live Server** را بزنید.
4. مرورگر به‌صورت خودکار روی آدرس `http://127.0.0.1:5500/index.html` باز می‌شود و ۱۱ جدول `data/*.json` از طریق `Fetch API` واقعی (`PN_STORE.getDataSource() === 'fetch_json'`) بارگذاری می‌گردند.

### روش دوم: با سرور داخلی Python (بدون نیاز به نصب ابزار اضافه)
در ترمینال VS Code داخل پوشه پروژه دستور زیر را اجرا کنید:
```bash
python -m http.server 8000
```
سپس در مرورگر آدرس `http://localhost:8000/index.html` را باز کنید.

> **نکته:** پروژه حتی با باز کردن مستقیم `index.html` (پروتکل `file://`) نیز به کمک `seed-fallback.js` (با تطابق ۱۰۰٪ با `data/*.json`) بدون خطا اجرا می‌شود، اما برای آزمایش بارگذاری واقعی `Fetch API` از Live Server یا `python -m http.server` استفاده کنید.

## ۲. حساب‌های کاربری آماده آزمایش (حالت دمو)

در نوار بالای تمام صفحات، منوی **«حالت دمو»** قرار دارد تا با یک کلیک بین نقش‌های **مهمان**، **پژوهشگر** و **مدیر سیستم (ادمین)** جابه‌جا شوید. همچنین می‌توانید از `auth/login.html` با رمز عبور **`Pass1234`** وارد حساب‌های زیر شوید:

| نام کاربری | نقش | وضعیت | کاربرد آزمایشی |
|---|---|---|---|
| `arshia_s` | پژوهشگر | فعال | مالک ۱۱ مقاله (آزمایش صفحه‌بندی ۱۰ تایی، ویرایش، حذف، اشتراک‌گذاری) |
| `sara_m` | پژوهشگر | فعال | مالک ۲ مقاله + گیرنده اشتراک فعال |
| `reza_k` | پژوهشگر | فعال | دارای سابقه اشتراک لغوشده روی مقاله ۲ (آزمایش قانون **BR-32** در `my-records.html`) |
| `niloofar_h` | پژوهشگر | فعال | گیرنده فعال بدون رکورد مطالعه (آزمایش نمایش «ثبت نشده» در **BR-24**) |
| `mahdi_r` | پژوهشگر | **غیرفعال** | آزمایش مسدودشدن ورود کاربر غیرفعال (**BR-04 / BR-05**) |
| `admin_pn` | مدیر سیستم | فعال | دسترسی به پنل مدیریت و گزارش‌های **R-01 تا R-04** + حفظ مالکیت مقاله ۱۴ (**BR-04**) |
| `admin_kazemi` | مدیر سیستم | فعال | ادمین دوم برای آزمایش قانون محافظت از آخرین ادمین فعال (**BR-05**) |

برای بازگرداندن تمام داده‌ها به حالت اولیه، در هر زمان دکمه **«بازنشانی داده»** را در نوار بالای صفحه بزنید.

## ۳. اجرای تست‌های خودکار قابل بازتولید (QA, WCAG & E2E)

1. **اعتبارسنجی سریع قرارداد ۱۱ جدول JSON و ۱۹ صفحه HTML (با Node.js):**
```bash
node scripts/validate_contract.mjs
```
2. **اجرای مجموعه کامل تست‌های مرورگر (Selenium + سرور محلی `http://127.0.0.1` + ۳۸۰ رندر واکنش‌گرا + ۹۸۰ بررسی کنتراست WCAG 2.2 AA + ۲۹ سناریوی E2E/امنیت/Focus Trap/عملکرد):**
```bash
pip install -r tests/requirements.txt
python3 tests/run_qa_suite.py
```
راهنمای کامل اجرا در `tests/README.md`، خروجی آخرین اجرای تأییدشده در `tests/last_qa_results.json` و ماتریس کامل ردیابی قوانین در `docs/BR_TEST_TRACEABILITY_MATRIX.md` موجود است.

## ۴. ساختار پوشه‌ها و فایل‌های پروژه

```text
pajouheshnegar-phase2/
├── index.html                  # صفحه معرفی مهمان
├── dashboard.html              # داشبورد پژوهشگر
├── reading-list.html           # فهرست مطالعه من
├── shared-with-me.html         # مقالات اشتراکی با من
├── my-records.html             # سوابق شخصی من (BR-32)
├── profile.html                # پروفایل و تغییر رمز عبور
├── 403.html / 404.html         # صفحات خطای اختصاصی (BR-21)
├── auth/                       # login.html, register.html
├── articles/                   # index.html, create.html, edit.html, detail.html, shares.html
├── admin-panel/                # users.html, categories.html, comments.html, reports.html
├── data/                       # ۱۱ جدول JSON قفل‌شده + schema-manifest.json
├── assets/
│   ├── css/                    # tokens.css, base.css, layout.css, components.css, pages.css
│   └── js/
│       ├── core/               # config.js, utils.js, charts.js, store.js, auth.js, spatial-fx.js, ui.js, seed-fallback.js
│       └── pages/              # کنترلر اختصاصی هر صفحه
├── tests/                      # run_qa_suite.py, requirements.txt, README.md, last_qa_results.json
├── docs/
│   ├── BR_TEST_TRACEABILITY_MATRIX.md
│   ├── FINAL_REPAIR_AND_QA_REPORT.md
│   ├── QA_REPORT.md
│   ├── JSON_DATA_CONTRACT.md
│   ├── Phase2_Traceability_Matrix.md
│   ├── Design_System_Documentation.md
│   ├── Frontend_Architecture_Documentation.md
│   └── MASTER_UI_UX_DESIGN_CHARTER.md
└── scripts/
    └── validate_contract.mjs
```

## ۵. راهنمای ارسال (Push) مخزن به GitHub

این پوشه دارای مخزن Git ساختاریافته و تمیز (با تاریخچه کامل توسعه و اصلاحات) است. برای بارگذاری آن روی GitHub خودتان:
1. در سایت GitHub یک مخزن جدید (مثلاً `pajouheshnegar-phase2`) بدون README ایجاد کنید.
2. در ترمینال داخل پوشه پروژه دستورات زیر را اجرا کنید:
```bash
git remote add origin https://github.com/<USERNAME>/pajouheshnegar-phase2.git
git push -u origin main
```

## ۶. نکته شفافیت امنیتی فاز دوم (Client-Side Demo Only)
در فاز دوم به دلیل نبود سرور (Backend)، تمام داده‌ها در `localStorage` و با شبیه‌سازی سمت کلاینت نگهداری می‌شوند. برای جلوگیری از ذخیره رمز خام کاربران ثبت‌نامی در مرورگر، از سازوکار نمایشی `demo_client_only_v1$` استفاده شده است؛ این سازوکار صرفاً **Demo-only** است و جایگزین امنیت سمت سرور نیست. هش واقعی رمز عبور (`PBKDF2`/`Argon2`)، نشست‌های امن، حفاظت `CSRF` و کنترل دسترسی واقعی (`RBAC`) در فاز سوم با `Django` و `PostgreSQL` پیاده‌سازی خواهد شد.
