# سامانه «پژوهش‌نگار» (PajouheshNegar) — فاز دوم: رابط کاربری (Frontend) و قرارداد داده‌های JSON

- **دانشجو:** عرشیا سیل‌سپور (Arshia Silsipour)
- **شماره دانشجویی:** `402103203`
- **درس:** طراحی وب — پروژه پایانی (فاز دوم)
- **فناوری‌های قفل‌شده فرانت‌اند:** `HTML5`, `CSS3` (راست‌به‌چپ فارسی + واکنش‌گرا در ۱۰ عرض صفحه + تم تاریک/روشن منطبق با پالت مصوب فاز اول), `Vanilla JavaScript (ES6+)`, `Fetch API`, `Flexbox` و `CSS Grid` (بدون React، Vue، Angular، Bootstrap یا Next.js)
- **گرافیک و حرکت:** بوم تعاملی **Canvas 2D با پرسپکتیو سه‌بعدی** (نه WebGL) مجهز به `IntersectionObserver`، `visibilitychange`، `ResizeObserver` و پشتیبانی از `prefers-reduced-motion`.

## ۱. نحوه اجرا روی سیستم شخصی (ویندوز و VS Code)

### روش اول (پیشنهادی): با VS Code و افزونه Live Server
1. فایل فشرده پروژه را استخراج کنید و پوشه `pajouheshnegar-phase2` را در **VS Code** باز کنید.
2. افزونه **Live Server** (از Ritwick Dey) را نصب کنید.
3. روی فایل `index.html` کلیک راست کرده و گزینه **Open with Live Server** را بزنید.
4. مرورگر روی آدرس `http://127.0.0.1:5500/index.html` باز می‌شود و ۱۱ جدول `data/*.json` از طریق `Fetch API` بارگذاری می‌شوند.

### روش دوم: با سرور داخلی Python
```bash
python -m http.server 8000
```
سپس در مرورگر آدرس `http://localhost:8000/index.html` را باز کنید.

## ۲. حساب‌های کاربری آماده آزمایش (حالت دمو)

در نوار بالای صفحات، منوی **«حالت دمو»** برای جابه‌جایی سریع میان نقش‌های **مهمان**، **پژوهشگر** و **مدیر سیستم (ادمین)** وجود دارد. همچنین می‌توانید در `auth/login.html` با رمز عبور **`Pass1234`** وارد حساب‌های زیر شوید:

| نام کاربری | نقش | وضعیت | کاربرد آزمایشی |
|---|---|---|---|
| `arshia_s` | پژوهشگر | فعال | مالک ۱۱ مقاله (صفحه‌بندی ۱۰ تایی `BR-23`، ویرایش، حذف آبشاری `BR-12`، اشتراک‌گذاری) |
| `sara_m` | پژوهشگر | فعال | مالک ۲ مقاله + گیرنده اشتراک فعال (`view_feedback`) |
| `reza_k` | پژوهشگر | فعال | دارای اشتراک لغوشده روی مقاله ۲ (آزمایش `BR-17` و `BR-32` در `my-records.html`) |
| `niloofar_h` | پژوهشگر | فعال | گیرنده فعال بدون رکورد مطالعه (آزمایش `BR-24` و خروج داوطلبانه `BR-19`) |
| `mahdi_r` | پژوهشگر | **غیرفعال** | آزمایش مسدودسازی ورود کاربر غیرفعال (`BR-04` / `BR-05`) |
| `admin_pn` | مدیر سیستم | فعال | پنل مدیریت، گزارش‌های `R-01..R-04` و مالکیت مقاله ۱۴ (`BR-04`) |
| `admin_kazemi` | مدیر سیستم | فعال | ادمین دوم برای آزمایش محافظت از آخرین ادمین فعال (`BR-05`) |

## ۳. اجرای تست‌های خودکار و اعتبارسنجی قرارداد داده

تمام اعداد زیر مستقیماً از آخرین اجرای واقعی ثبت‌شده در `tests/last_qa_results.json` استخراج شده‌اند:
- **اعتبارسنجی Field-Level و Entity-Level قرارداد ۱۱ جدول JSON و ۱۹ صفحه HTML:**
  ```bash
  node scripts/validate_contract.mjs
  ```
- **تست ۳۶ سناریوی قوانین کسب‌وکار (`BR-01..BR-34`)، گزارش‌ها (`R-01..R-04`) و Fetch API واقعی روی `http://127.0.0.1` در Node.js:**
  ```bash
  node scripts/test_business_rules.mjs
  ```
- **اجرای مجموعه کامل QA (سخت‌گیرانه، فقط HTTP، بدون `file://` و بدون `--disable-web-security`):**
  ```bash
  pip install -r tests/requirements.txt
  python3 tests/run_qa_suite.py --require-http
  ```
  - **شرایط محیط برای اجرای تست‌های مرورگر:** نصب بودن `Python 3.10+`، بسته `selenium`، مرورگر `Google Chrome` بدون سیاست مسدودکننده `URLBlocklist` روی `127.0.0.1`، و دسترسی `ChromeDriver`. در صورت نبود Selenium یا Chrome، اسکریپت بدون کرش گزارش `tests/last_qa_results.json` را با وضعیت `NOT_RUN` و کد خروج غیرصفر (`2`) تولید می‌کند.
  - **خلاصه آخرین اجرای ثبت‌شده در محیط کانتینر (`tests/last_qa_results.json`):**
    - وضعیت کلی: **`PASS`** (`52` بررسی کل: `37` `PASS_CONTRACT`، `5` `PASS_STATIC`، `0` `PASS_E2E`، `0` `FAIL`، `10` `NOT_RUN` — درصد تأییدشده واقعی: **`100.0%`**).
    - علت ۱۰ مورد `NOT_RUN`: سیاست `URLBlocklist` کرومیوم داخل کانتینر اتصال مرورگر به `http://127.0.0.1` را مسدود می‌کند؛ بنابراین هیچ تست مرورگری (E2E، کنتراست زنده WCAG، ۳۸۰ رندر واکنش‌گرا و اسکرین‌شات‌های `tests/screenshots/`) در کانتینر اجرا نشده و نتیجه نهایی آن‌ها منوط به اجرای دستور بالا روی سیستم دارای Chrome عادی است.

## ۴. وضعیت Git و راهنمای اتصال دستی به GitHub

- تاریخچه Git پروژه روی شاخه `main` حفظ شده است (بدون بازنویسی تاریخچه و بدون تعریف `remote` جعلی).
- وضعیت فعلی `git remote -v`: متصل به `https://github.com/Arshia83seil/pajouheshnegar-phase2` (شاخه `main`).
- برای اتصال دستی به مخزن GitHub خودتان:
```bash
git remote add origin https://github.com/Arshia83seil/pajouheshnegar-phase2.git
git push -u origin main
```

## ۵. شفافیت محدودیت‌های فاز دوم (`PHASE3_BACKEND`)
موارد زیر خارج از محدوده فاز دوم بوده و با برچسب `PHASE3_BACKEND` به فاز سوم (Django + PostgreSQL) منتقل شده‌اند: Backend واقعی، پایگاه داده PostgreSQL، احراز هویت سمت سرور، نشست `HttpOnly`، حفاظت `CSRF` سمت سرور، قفل ردیفی پایگاه داده، `FileResponse` واقعی و `PRIVATE_MEDIA_ROOT`.
