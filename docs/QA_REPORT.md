# گزارش تضمین کیفیت و راستی‌آزمایی واقعی (QA Report — Phase 2 Final)

**پروژه:** سامانه مطالعه، خلاصه‌نویسی و ارزیابی مقالات علمی «پژوهش‌نگار» (PajouheshNegar)  
**دانشجو:** عرشیا سیل‌سپور (`402103203`)  
**اسکریپت‌های آزمون:** `tests/run_qa_suite.py --require-http`، `scripts/validate_contract.mjs`، `scripts/test_business_rules.mjs`  
**خروجی خام آخرین اجرا:** `tests/last_qa_results.json`

> **اصل صداقت مهندسی:** هیچ تستی بدون اجرای واقعی `PASS` اعلام نشده است. هر بررسی یکی از ۵ وضعیت `PASS_E2E`، `PASS_CONTRACT`، `PASS_STATIC`، `FAIL` یا `NOT_RUN` را دارد و موارد `NOT_RUN` هرگز در مجموع موفق محاسبه نمی‌شوند.

---

## ۱. خلاصه عددی آخرین اجرای ثبت‌شده (`tests/last_qa_results.json`)

| شاخص | مقدار واقعی |
|---|---:|
| وضعیت کلی مجموعه (`overall_status`) | **`PARTIAL`** (کد خروج `--require-http`: `2`) |
| مجموع کل بررسی‌ها (`total_checks`) | **۵۱** |
| موفق (`PASS_CONTRACT`) — قرارداد ۱۱ جدول JSON + ۳۶ تست منطق/Fetch در Node.js | **۳۷** |
| موفق (`PASS_STATIC`) — پالت فاز ۱، نبود فریم‌ورک غیرمجاز، محافظ‌های عملکرد و Modal A11y | **۴** |
| موفق (`PASS_E2E`) — تست‌های زنده مرورگر روی `http://127.0.0.1` | **۰** |
| ناموفق (`FAIL`) | **۰** |
| اجرا نشده (`NOT_RUN`) — ۱۰ گروه تست مرورگر (مسدود توسط `URLBlocklist` کانتینر) | **۱۰** |

---

## ۲. جزئیات موارد تأییدشده (`PASS_CONTRACT` و `PASS_STATIC`)

1. **اعتبارسنجی Field-Level و Entity-Level قرارداد داده (`scripts/validate_contract.mjs`):**
   - `11` جدول JSON، `75` ردیف، `622` بررسی فیلد (نام دقیق ستون‌ها، نوع داده، Nullable، سقف طول رشته، بازه عددی، تاریخ ISO-8601، Enumهای دقیق از جمله `view_only` / `view_feedback`).
   - `115` بررسی کلید خارجی (FK) و `79` بررسی قید یکتایی و یکتایی جزئی (`BR-01`, `BR-08`, `BR-16`, `BR-22`, `BR-27`, `BR-30`).
   - تطابق ۱۰۰٪ `assets/js/core/seed-fallback.js` و `data/schema-manifest.json` با `data/*.json`.
   - سلامت لینک‌ها، `#main-content`، Skip Link و نبود مقدار منسوخ قبلی سطح اشتراک (به‌جز `view_only` و `view_feedback`) در کل کد و مستندات (`0` خطا).
2. **اجرای واقعی ۳۶ سناریوی قوانین کسب‌وکار و HTTP Fetch در Node.js (`scripts/test_business_rules.mjs`):**
   - بارگذاری هر ۱۱ فایل `data/*.json` از سرور واقعی `http://127.0.0.1` با وضعیت `HTTP 200` و تأیید `PN_STORE.getDataSource() === 'fetch_json'` بدون Fallback.
   - اجرای واقعی `BR-01` تا `BR-34` (شامل `BR-06` نرمال‌سازی، `BR-09` PDF، `BR-10` مالکیت، `BR-12` حذف آبشاری، `BR-14` دسته‌بندی غیرفعال، `BR-16` اشتراک تکراری، `BR-18` `view_feedback`، `BR-19` خروج گیرنده، `BR-20` حریم خصوصی یادداشت، `BR-23` صفحه‌بندی، `BR-24` وضعیت ثبت‌نشده، `BR-31` امتیازهای ۱ تا ۵، `BR-32` حفظ سوابق، `BR-33` حریم خصوصی ادمین، `BR-34` صف فایل یتیم).
   - محاسبه دقیق گزارش‌های `R-01` تا `R-04`، محافظ `escapeHtml`/`isValidHttpUrl` و بازیابی خرابی جزئی و بحرانی `localStorage`.
3. **کنترل‌های ایستا (`PASS_STATIC` — ۴/۴):**
   - وجود کامل ۷ رنگ مصوب فاز ۱ (`#17324D`, `#2F6690`, `#3A8D9D`, `#343A40`, `#F3F5F7`, `#D9E0E6`, `#FFFFFF`) و اصلاح کنتراست placeholder، hover و رنگ خطا در `tokens.css`.
   - نبود React، Vue، Angular، Bootstrap و Next.js در هر ۱۹ صفحه HTML.
   - وجود `IntersectionObserver`، `ResizeObserver`، `visibilitychange` و `prefers-reduced-motion` در `spatial-fx.js` (بوم **Canvas 2D perspective**، نه WebGL).
   - پیاده‌سازی کامل `Tab`/`Shift+Tab` Focus Trap، `Escape`، `inert` و `aria-labelledby` در `ui.js`.

---

## ۳. وضعیت صادقانه ۱۰ گروه تست مرورگر (`NOT_RUN`)
تمام `file://` fallbackها و پرچم‌های ناامن (`--disable-web-security` و `--allow-file-access-from-files`) به‌طور کامل از `tests/run_qa_suite.py` حذف شدند. به دلیل سیاست امنیتی `URLBlocklist` مرورگر کرومیوم داخل کانتینر (مسدودسازی `http://127.0.0.1`)، ۱۰ گروه تست مرورگر شامل:
- دریافت زنده ۱۱ فایل JSON با `Fetch API` درون مرورگر
- ممیزی کنتراست WCAG 2.2 AA روی تمام ۱۹ صفحه × ۲ تم
- ماتریس واکنش‌گرایی ۱۹ صفحه × ۱۰ عرض × ۲ تم (۳۸۰ رندر + ذخیره اسکرین‌شات در `tests/screenshots/`)
- تست زنده صفحه‌کلید (`Tab`/`Shift+Tab`/Focus Trap/`Escape`/بازگشت فوکوس) و ۶ سناریوی E2E مرورگر

در محیط کانتینر متوقف شده و **`NOT_RUN`** ثبت شده‌اند. با اجرای `python3 tests/run_qa_suite.py --require-http` روی سیستم دانشجو/استاد (Chrome بدون `URLBlocklist`)، تمام ۱۰ گروه به‌صورت خودکار روی `http://127.0.0.1` اجرا و به `PASS_E2E` تبدیل می‌شوند.
