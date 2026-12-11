# راهنمای اجرای مجموعه تست‌های خودکار «پژوهش‌نگار» (Phase 2)

این مجموعه تست بدون استفاده از `file://`، بدون `--disable-web-security` و با فعال بودن کامل **Same-Origin Policy** روی سرور محلی واقعی `http://127.0.0.1` اجرا می‌شود.

## ۱. پیش‌نیازها
- **Node.js 18+** (برای اعتبارسنجی قرارداد ۱۱ جدول JSON و تست ۳۶ سناریوی قوانین کسب‌وکار)
- **Python 3.10+** و **Google Chrome / Chromium**
- نصب وابستگی پایتون:
```bash
pip install -r tests/requirements.txt
```

## ۲. دستورات اجرا

### الف) اجرای کامل و سخت‌گیرانه (پیشنهادی روی سیستم دانشجو و استاد)
```bash
python3 tests/run_qa_suite.py --require-http
```
در این حالت:
1. اعتبارسنجی Field-Level و Entity-Level تمام ۱۱ جدول JSON و ۱۹ صفحه HTML (`scripts/validate_contract.mjs`) اجرا می‌شود (`PASS_CONTRACT`).
2. تمام ۳۶ سناریوی قوانین کسب‌وکار (`BR-01..BR-34`)، گزارش‌های `R-01..R-04` و بارگذاری `Fetch API` واقعی در Node.js (`scripts/test_business_rules.mjs`) اجرا می‌شود (`PASS_CONTRACT`).
3. کنترل‌های ایستای پالت، عدم وجود فریم‌ورک غیرمجاز و محافظ‌های عملکردی اجرا می‌شود (`PASS_STATIC`).
4. مرورگر واقعی Chrome روی سرور `http://127.0.0.1` با Same-Origin Policy تست‌های زیر را اجرا می‌کند (`PASS_E2E`):
   - دریافت HTTP 200 هر ۱۱ فایل JSON و تأیید `PN_STORE.getDataSource() === 'fetch_json'` بدون Fallback.
   - ممیزی کامل کنتراست **WCAG 2.2 AA** روی تمام **۱۹ صفحه × ۲ تم** (`Dark` و `Light`).
   - ماتریس واکنش‌گرایی **۱۹ صفحه × ۱۰ عرض × ۲ تم = ۳۸۰ رندر** همراه با ذخیره اسکرین‌شات در `tests/screenshots/`.
   - آزمون واقعی صفحه‌کلید (`Tab`، `Shift+Tab`، Focus Trap، `Escape`، بازگشت فوکوس و `inert`).

> **قاعده صداقت مهندسی:** اگر مرورگر نتواند به `http://127.0.0.1` متصل شود (مثلاً در محیط‌های کانتینری دارای سیاست `URLBlocklist`)، تست‌های مرورگر متوقف و با وضعیت `NOT_RUN` ثبت می‌شوند، وضعیت کلی مجموعه **`PARTIAL`** گزارش می‌شود و اسکریپت با کد خروج غیرصفر (`2`) خاتمه می‌یابد.

### ب) اجرای مستقل اسکریپت‌های Node.js (بدون نیاز به مرورگر)
```bash
node scripts/validate_contract.mjs
node scripts/test_business_rules.mjs
```

## ۳. خروجی تست
نتیجه کامل آخرین اجرا با تفکیک دقیق وضعیت‌های `PASS_E2E`، `PASS_CONTRACT`، `PASS_STATIC`، `FAIL` و `NOT_RUN` در فایل `tests/last_qa_results.json` ذخیره می‌شود.
