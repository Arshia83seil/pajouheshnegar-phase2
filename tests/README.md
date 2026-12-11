# راهنمای اجرای مجموعه تست‌های خودکار «پژوهش‌نگار» (Phase 2)

این مجموعه تست بدون استفاده از `file://`، بدون `--disable-web-security`، بدون `--allow-file-access-from-files` و بدون هیچ نتیجه `PASS_E2E` ساختگی روی سرور محلی واقعی `http://127.0.0.1` با فعال بودن کامل **Same-Origin Policy** اجرا می‌شود.

## ۱. پیش‌نیازها
- **Node.js 18+** (برای بررسی نحو تمام فایل‌های JS، اعتبارسنجی ۱۱ جدول JSON و اجرای ۳۶ سناریوی قوانین کسب‌وکار)
- **Python 3.10+**، بسته **Selenium** و مرورگر **Google Chrome / Chromium** بدون محدودیت `URLBlocklist` روی `127.0.0.1`
- نصب وابستگی پایتون:
```bash
pip install -r tests/requirements.txt
```

## ۲. دستورات اجرا

### الف) اجرای کامل و سخت‌گیرانه (`--require-http`)
```bash
python3 tests/run_qa_suite.py --require-http
```
مراحل اجرا:
1. اعتبارسنجی Field-Level و Entity-Level یازده جدول JSON و ۱۹ صفحه HTML (`scripts/validate_contract.mjs`) -> `PASS_CONTRACT`.
2. اجرای ۳۶ سناریوی واقعی `BR-01..BR-34`، گزارش‌های `R-01..R-04` و بارگذاری واقعی ۱۱ جدول با `Fetch API` (`HTTP 200`) در Node.js (`scripts/test_business_rules.mjs`) -> `PASS_CONTRACT`.
3. بررسی ایستای نحو ۲۵ فایل JS/MJS، پالت مصوب، نبود فریم‌ورک غیرمجاز، Canvas 2D و Focus Trap مودال -> `PASS_STATIC`.
4. در صورت دسترسی مرورگر Chrome به `http://127.0.0.1`، اجرای واقعی ۱۰ گروه آزمون مرورگر (`PASS_E2E` یا `FAIL`):
   - بارگذاری واقعی ۱۱ جدول JSON در مرورگر (`fetch_json`) و کنترل خطاهای شدید کنسول.
   - ممیزی کنتراست **WCAG 2.2 AA** روی ۱۹ صفحه × ۲ تم (با محاسبه Opacity والد، `::placeholder`، SVG text و ثبت `NOT_VERIFIED` برای پس‌زمینه‌های دارای `url(...)`).
   - ماتریس واکنش‌گرایی **۱۹ صفحه × ۱۰ عرض × ۲ تم = ۳۸۰ رندر** + تولید ۲۴ اسکرین‌شات واقعی در `tests/screenshots/`.
   - آزمون مستقل **۱۸ معیار دسترس‌پذیری** شامل Tab/Shift+Tab، Focus Trap چند مودال، Escape، بازگشت فوکوس، ARIA، منوی موبایل و شبیه‌سازی CDP برای `prefers-reduced-motion`.
   - **۵ جریان کامل E2E با تعامل واقعی UI و بررسی DOM و `localStorage`** (احراز هویت، ثبت مقاله و تکراری/صف خودکار، جزئیات مقاله و XSS، گاردهای RBAC/403/404 و پنل ادمین/گزارش‌ها) + بررسی `PN_SPATIAL.getPerfState()`.

> **رفتار در محیط‌های بدون Selenium، بدون Chrome یا دارای محدودیت شبکه کانتینر:** اسکریپت کرش نمی‌کند؛ گزارش `tests/last_qa_results.json` را با ثبت دقیق دلیل عدم اجرا و وضعیت `NOT_RUN` تولید می‌کند، وضعیت کلی را **`PARTIAL`** اعلام می‌نماید و با کد خروج غیرصفر (`2`) خاتمه می‌یابد.

### ب) اجرای مستقل اسکریپت‌های Node.js (بدون نیاز به مرورگر)
```bash
node scripts/validate_contract.mjs
node scripts/test_business_rules.mjs
```

## ۳. خروجی تست
نتیجه کامل آخرین اجرا در `tests/last_qa_results.json` ثبت می‌شود.

## اجرای یک‌کلیکی روی ویندوز (Windows)
برای اجرای خودکار نصب وابستگی‌ها، تست‌های قرارداد/قوانین و مجموعه کامل آزمون مرورگر Chrome (و تولید ۲۴ اسکرین‌شات در `tests/screenshots/`):
- **CMD / دابل‌کلیک:** `tests\run_windows_qa.bat`
- **PowerShell:** `.\tests\run_windows_qa.ps1`
