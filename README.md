# سامانه «پژوهش‌نگار» (PajouheshNegar) — فاز دوم: رابط کاربری (Frontend) و قرارداد داده‌های JSON

- **دانشجو:** عرشیا سیل‌سپور (Arshia Silsipour)
- **شماره دانشجویی:** `402103203`
- **درس:** طراحی وب — پروژه پایانی (فاز دوم)
- **فناوری‌های قفل‌شده فرانت‌اند:** `HTML5`, `CSS3` (راست‌به‌چپ فارسی + واکنش‌گرا + حالت تاریک/روشن), `Vanilla JavaScript (ES6+)`, `Fetch API` (بدون React، Vue، Angular یا DRF)

---

## ۱. نحوه اجرا روی سیستم شخصی (ویندوز و VS Code)

به دو روش بسیار ساده می‌توانید پروژه را اجرا کنید:

### روش اول (پیشنهادی): با VS Code و افزونه Live Server
1. فایل فشرده پروژه را استخراج کنید و پوشه `pajouheshnegar-phase2` را در **VS Code** باز کنید.
2. افزونه **Live Server** (از Ritwick Dey) را نصب کنید.
3. روی فایل `index.html` کلیک راست کرده و گزینه **Open with Live Server** را بزنید.
4. مرورگر به‌صورت خودکار روی آدرس `http://127.0.0.1:5500/index.html` باز می‌شود و فایل‌های `data/*.json` از طریق `Fetch API` بارگذاری می‌گردند.

### روش دوم: با سرور داخلی Python (بدون نیاز به نصب ابزار اضافه)
در ترمینال VS Code داخل پوشه پروژه دستور زیر را اجرا کنید:
```bash
python -m http.server 8000
```
سپس در مرورگر آدرس `http://localhost:8000/index.html` را باز کنید.

> **نکته:** پروژه حتی با دابل‌کلیک مستقیم روی `index.html` (پروتکل `file://`) نیز به کمک `seed-fallback.js` بدون خطا اجرا می‌شود، اما برای مشاهده بارگذاری واقعی `data/*.json` با `Fetch API` استفاده از Live Server یا `python -m http.server` توصیه می‌شود.

---

## ۲. حساب‌های کاربری آماده آزمایش (حالت دمو)

در نوار بالای تمام صفحات، یک منوی **«حالت دمو»** قرار داده شده تا بتوانید با یک کلیک بین نقش‌های **مهمان**، **پژوهشگر** و **مدیر سیستم (ادمین)** جابه‌جا شوید. همچنین می‌توانید از صفحه `auth/login.html` با رمز عبور **`Pass1234`** وارد حساب‌های زیر شوید:

| نام کاربری | نقش | وضعیت | کاربرد آزمایشی |
|---|---|---|---|
| `arshia_s` | پژوهشگر | فعال | مالک ۱۱ مقاله (آزمایش صفحه‌بندی ۱۰ تایی، ویرایش، حذف، اشتراک‌گذاری) |
| `sara_m` | پژوهشگر | فعال | مالک ۲ مقاله + گیرنده اشتراک فعال |
| `reza_k` | پژوهشگر | فعال | دارای سابقه اشتراک لغوشده روی مقاله ۲ (آزمایش قانون **BR-32** در `my-records.html`) |
| `niloofar_h` | پژوهشگر | فعال | گیرنده فعال بدون رکورد مطالعه (آزمایش نمایش «ثبت نشده» در **BR-24**) |
| `mahdi_r` | پژوهشگر | **غیرفعال** | آزمایش مسدودشدن ورود کاربر غیرفعال (**BR-05**) |
| `admin_pn` | مدیر سیستم | فعال | دسترسی به پنل مدیریت و گزارش‌های **R-01 تا R-04** + حفظ مالکیت مقاله ۱۴ (**BR-04**) |
| `admin_kazemi` | مدیر سیستم | فعال | ادمین دوم برای آزمایش قانون محافظت از آخرین ادمین فعال (**BR-05**) |

برای بازگرداندن تمام داده‌ها به حالت اولیه، در هر زمان دکمه **«↺ بازنشانی داده»** را در نوار بالای صفحه بزنید.

---

## ۳. اجرای اسکریپت اعتبارسنجی خودکار قرارداد داده JSON

اگر Node.js روی سیستم شما نصب است، می‌توانید صحت تمام ۱۱ فایل JSON، کلیدهای خارجی، Enumها و لینک‌های ۱۹ صفحه HTML را با دستور زیر بررسی کنید:
```bash
node scripts/validate_contract.mjs
```

---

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
│       ├── core/               # config.js, utils.js, charts.js, store.js, auth.js, ui.js, seed-fallback.js
│       └── pages/              # کنترلر اختصاصی هر صفحه
├── docs/
│   ├── JSON_DATA_CONTRACT.md
│   └── Phase2_Traceability_Matrix.md
└── scripts/
    └── validate_contract.mjs
```

---

## ۵. راهنمای ارسال (Push) مخزن به GitHub

این پوشه از قبل دارای مخزن Git با **۱۲ کامیت ساختاریافته** است. برای بارگذاری آن روی GitHub خودتان:
1. در سایت GitHub یک مخزن جدید (مثلاً با نام `pajouheshnegar-phase2`) بدون README ایجاد کنید.
2. در ترمینال داخل پوشه پروژه دستورات زیر را اجرا کنید:
```bash
git remote add origin https://github.com/<USERNAME>/pajouheshnegar-phase2.git
git push -u origin main
```
