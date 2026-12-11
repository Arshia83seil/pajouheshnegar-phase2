# گزارش نهایی اصلاح ریشه‌ای و تضمین کیفیت — پژوهش‌نگار (Phase 2)

- **پروژه:** سامانه مطالعه، خلاصه‌نویسی و ارزیابی مقالات علمی «پژوهش‌نگار» (`PajouheshNegar`)
- **دانشجو:** عرشیا سیل‌سپور (`402103203`)
- **خروجی خام قابل بازتولید:** `tests/last_qa_results.json` (تولیدشده با `python3 tests/run_qa_suite.py --require-http`)

---

## ۱. جدول اصلاحات ریشه‌ای اعمال‌شده و وضعیت تأیید

| فایل | ایراد شناسایی‌شده | اصلاح اعمال‌شده | وضعیت تأیید |
|---|---|---|---|
| `tests/run_qa_suite.py` | استفاده از `file://` fallback و پرچم‌های ناامن (`--disable-web-security`، `--allow-file-access-from-files`)؛ محاسبه `all_executed_passed: true` با وجود `NOT_RUN`؛ محدود بودن ممیزی کنتراست به ۵ صفحه | حذف کامل `file://` و پرچم‌های ناامن؛ الزام سرور HTTP واقعی (`127.0.0.1`) با Same-Origin Policy؛ تفکیک ۵ وضعیت (`PASS_E2E`, `PASS_CONTRACT`, `PASS_STATIC`, `FAIL`, `NOT_RUN`)؛ گزارش `PARTIAL` و کد خروج `2` با `--require-http`؛ گسترش ممیزی کنتراست به تمام ۱۹ صفحه × ۲ تم و ذخیره اسکرین‌شات در `tests/screenshots/` | ✅ `PASS_CONTRACT` / `PARTIAL` در کانتینر |
| `scripts/validate_contract.mjs` | پوشش ناکافی فیلد به فیلد (طول رشته‌ها، بازه‌های عددی، ISO-8601، قیدهای یکتایی جزئی، کنترل مقدار منسوخ سطح اشتراک) | ارتقا به اعتبارسنجی کامل Field-Level و Entity-Level برای ۱۱ جدول JSON (`75` ردیف، `622` فیلد، `115` FK، `79` قید یکتایی)، `schema-manifest.json`، `seed-fallback.js` و ۱۹ صفحه HTML | ✅ `PASS_CONTRACT` (`0` خطا) |
| `scripts/test_business_rules.mjs` | نبود تست خودکار واقعی برای قوانین `BR-06, BR-10, BR-12, BR-14, BR-16, BR-19, BR-20, BR-23, BR-24, BR-31, BR-32, BR-33, BR-34` | ایجاد سوئیت ۳۶ تستی روی کد واقعی `store.js`/`utils.js`/`auth.js` با سرور HTTP `127.0.0.1` و `fetch()` واقعی | ✅ `PASS_CONTRACT` (`36/36`) |
| `assets/css/tokens.css`, `assets/css/components.css`, `index.html` | کنتراست زیر `4.5:1` در `--color-input-placeholder` روشن (`3.89:1`)، دکمه‌های گرادیان و نشان‌های هیرو | اصلاح دقیق مقادیر رنگ در `tokens.css` (`#596876` روشن و `#90ABC6` تاریک برای placeholder، `#FF8590` برای danger تاریک) و `components.css` با حفظ کامل پالت مصوب فاز اول | ✅ `PASS_STATIC` (اجرای زنده مرورگر: `NOT_RUN` در کانتینر) |
| `docs/BR_TEST_TRACEABILITY_MATRIX.md` | تناقض Enum: درج اشتباه مقدار منسوخ سطح اشتراک به‌جای `view_feedback` | اصلاح کامل به `view_feedback` و افزودن گارد خودکار در `validate_contract.mjs` | ✅ `PASS_CONTRACT` (`0` مورد در کل پروژه) |
| `README.md`, `docs/QA_REPORT.md`, `tests/README.md` | اختلاف اعداد سناریوهای تست (۲۸/۲۹) میان مستندات | استخراج یکپارچه تمام اعداد از `tests/last_qa_results.json` (`51` بررسی: `37` `PASS_CONTRACT`، `4` `PASS_STATIC`، `0` `PASS_E2E`، `0` `FAIL`، `10` `NOT_RUN`) | ✅ همگام‌سازی کامل |

---

## ۲. محدودیت‌های شفاف فاز دوم (مربوط به فاز سوم)
- عدم وجود Backend واقعی (Django)، پایگاه داده PostgreSQL، احراز هویت سمت سرور، نشست `HttpOnly`، حفاظت `CSRF` سمت سرور، `FileResponse` واقعی و تضمین امنیت فایل‌های خصوصی در مرورگر.
- در محیط کانتینر ایزوله، به‌دلیل مسدود بودن `http://127.0.0.1` توسط `URLBlocklist` کرومیوم، پروژه در کانتینر در وضعیت **`PARTIAL`** قرار دارد و تکمیل ۱۰ تست `PASS_E2E` مستلزم اجرای `python3 tests/run_qa_suite.py --require-http` روی دستگاه شخصی دانشجو یا استاد است.
