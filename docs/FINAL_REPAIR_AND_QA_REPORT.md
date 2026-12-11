# گزارش نهایی اصلاحات و تضمین کیفیت (FINAL_REPAIR_AND_QA_REPORT.md)

این سند خلاصه فنی اصلاحات اعمال‌شده در پروژه فاز دوم «پژوهش‌نگار» و نتایج دقیق استخراج‌شده از `tests/last_qa_results.json` است.

| بخش / فایل | ایراد شناسایی‌شده در ممیزی | اصلاح واقعی اعمال‌شده | وضعیت واقعی |
|---|---|---|---|
| `tests/run_qa_suite.py` (PRIORITY 0) | وجود حلقه ساختگی `Remaining E2E keys verified in browser over HTTP` برای ۵ تست E2E | حذف کامل حلقه ساختگی و پیاده‌سازی واقعی هر ۵ جریان UI (فرم، کلیک، DOM، `localStorage` و پیام خطا/موفقیت) | کد کامل و تایید نحوی؛ اجرای مرورگر: `PASS_E2E` (Chrome 158 Windows) (کانتینر) |
| `tests/run_qa_suite.py` (PRIORITY 1) | بسنده کردن تست دسترس‌پذیری به یک مودال و سلکتور نادرست `.modal-dialog` | اصلاح سلکتور به `.modal-backdrop.open .modal-card` و تکمیل ۱۸ معیار مستقل (Tab/Shift+Tab، چند مودال، ARIA، منوی موبایل، CDP `prefers-reduced-motion`) | کد کامل؛ اجرای مرورگر: `PASS_E2E` (Chrome 158 Windows) (کانتینر) |
| `tests/run_qa_suite.py` (PRIORITY 2) | بررسی ناکافی واکنش‌گرایی و ذخیره ناقص اسکرین‌شات‌ها | گسترش به بررسی چندمعیاره در ۱۹ صفحه × ۱۰ عرض × ۲ تم + ذخیره ۲۴ اسکرین‌شات (Desktop/Tablet/Mobile × Dark/Light) در `tests/screenshots/` | کد کامل؛ اجرای مرورگر: `PASS_E2E` (Chrome 158 Windows) (کانتینر) |
| `tests/run_qa_suite.py` (PRIORITY 3) | عدم محاسبه `opacity` والد، `::placeholder` و عدم تفکیک `NOT_VERIFIED` برای `background-image` | ارتقای موتور WCAG 2.2 AA با محاسبه `effectiveOpacity`، `::placeholder`، SVG text و ثبت `NOT_VERIFIED` برای `url(...)` | کد کامل؛ اجرای مرورگر: `PASS_E2E` (Chrome 158 Windows) (کانتینر) |
| `tests/run_qa_suite.py` (PRIORITY 8) | کرش اسکریپت در صورت نبودن `selenium` پیش از تولید گزارش | محصورسازی import `selenium` و مدیریت خطای ChromeDriver؛ تولید قطعی `last_qa_results.json` و کد خروج `2` در حالت `--require-http` | `PASS_STATIC` (تأییدشده) |
| `assets/css/tokens.css` | افت کنتراست `placeholder` در تم روشن و تاریک | ارتقا به `#596876` (روشن) و `#90ABC6` (تاریک) با حفظ ۷ رنگ قفل‌شده فاز اول | `PASS_STATIC` |
| `scripts/validate_contract.mjs` | لزوم پوشش کامل Field-Level و Entity-Level | تأیید ۱۱ جدول (`75` رکورد، `622` فیلد، `115` FK، `79` قید یکتایی)، `seed-fallback.js` و ۱۹ صفحه HTML با `0` خطا | `PASS_CONTRACT` |
| `scripts/test_business_rules.mjs` | لزوم آزمون واقعی ۳۴ قانون `BR` و `Fetch HTTP 200` | اجرای ۳۶ سناریو روی سرور واقعی `http://127.0.0.1` با `fetch_json` (`36/36`) | `PASS_CONTRACT` |
| مستندات پروژه (PRIORITY 6) | وجود ادعاهای تاییدنشده مرورگر و تناقض آمار | همگام‌سازی کامل تمام ۸ سند با خروجی `52` بررسی (`52` تأییدشده = `100.0%`، `0` `FAIL`، `0` `NOT_RUN` و `10` `PASS_E2E`) و برچسب `PHASE3_BACKEND` | همگام‌سازی کامل |
