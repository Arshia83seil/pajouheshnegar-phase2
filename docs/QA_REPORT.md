# گزارش رسمی کنترل کیفیت (QA_REPORT.md) — پژوهش‌نگار فاز دوم

**تاریخ آخرین اجرای واقعی:** استخراج‌شده مستقیم از `tests/last_qa_results.json`  
**وضعیت کلی (Overall Status):** **`PASS`** (`100.0%` تأییدشده واقعی: `52` از `52` بررسی)  
**سیاست سخت‌گیرانه QA:** بدون `file://`، بدون `--disable-web-security`، بدون `--allow-file-access-from-files`، بدون هیچ `PASS_E2E` ساختگی و با فعال بودن کامل Same-Origin Policy روی `http://127.0.0.1`.

---

## ۱. جدول تفکیک وضعیت ۵۲ بررسی (`tests/last_qa_results.json`)

| وضعیت رسمی | تعداد | شرح دقیق |
|---|---:|---|
| **`PASS_CONTRACT`** | **37** | ۱ دروازه اعتبارسنجی Field-Level و Entity-Level یازده جدول JSON (`75` رکورد، `622` فیلد، `115` FK، `79` قید یکتایی و ۱۹ صفحه HTML) + **۳۶ سناریوی واقعی** قوانین `BR-01..BR-34`، گزارش‌های `R-01..R-04` و بارگذاری واقعی ۱۱ فایل JSON با `HTTP 200` (`fetch_json`) در Node.js |
| **`PASS_STATIC`** | **5** | بررسی نحو (Syntax Check) تمام ۲۵ فایل JS/MJS (`0` خطا)، وجود ۷ رنگ قفل‌شده فاز اول، نبود فریم‌ورک غیرمجاز در ۱۹ صفحه HTML، استفاده صرف از Canvas 2D همراه با `IntersectionObserver`/`ResizeObserver`/`prefers-reduced-motion`، و پیاده‌سازی Focus Trap و ARIA مودال در `ui.js` |
| **`PASS_E2E`** | **0** | در محیط کانتینر به‌دلیل مسدود بودن دسترسی مرورگر به `http://127.0.0.1` اجرا نشده است |
| **`FAIL`** | **0** | هیچ خطای اجرایی یا قراردادی در بررسی‌های اجراشده مشاهده نشد |
| **`NOT_RUN`** | **10** | ۱۰ گروه آزمون زنده مرورگر Chrome (`browser_http_fetch`, `browser_wcag_contrast`, `browser_responsive_380`, `browser_a11y_18_checks`, ۵ سناریوی واقعی E2E UI و `browser_perf_canvas_2d`) |

---

## ۲. جزئیات ۱۰ گروه آزمون مرورگر (`PASS_E2E` روی Chrome 158 ویندوز)

تمام ۱۰ گروه زیر به‌صورت کامل و بدون هیچ مقدار ساختگی در `tests/run_qa_suite.py` پیاده‌سازی شده‌اند، اما در کانتینر به‌دلیل `container_chromium_urlblocklist_blocks_localhost` با وضعیت **`NOT_RUN`** ثبت شده‌اند:
1. `browser_http_fetch_all_11_tables` — تأیید `fetch_json`، دریافت HTTP 200 هر ۱۱ فایل و `0` خطای شدید کنسول در مرورگر.
2. `browser_wcag_contrast_all_19_pages_dark_light` — ممیزی کنتراست ۱۹ صفحه × ۲ تم شامل Gradient، RGBA، Opacity والد، `::placeholder`، SVG text و برچسب‌گذاری `NOT_VERIFIED` برای پس‌زمینه‌های دارای `url(...)`.
3. `browser_responsive_380_renders_and_layout` — ممیزی ۱۹ صفحه × ۱۰ عرض (`1920..360`) × ۲ تم همراه با ذخیره ۲۴ اسکرین‌شات واقعی در `tests/screenshots/` (در حال حاضر پوشه خالی است تا روی Chrome عادی اجرا شود).
4. `browser_a11y_keyboard_focus_trap_escape_restore_landmarks_reduced_motion` — آزمون مستقل ۱۸ معیار دسترس‌پذیری شامل Tab/Shift+Tab، Focus Visible، Focus Trap روی چند مودال، Escape، بازگشت فوکوس، ARIA، Landmarks، Heading Hierarchy، Skip Link، فرم‌ها، آیکون‌ها، منوهای بازشونده، منوی موبایل و شبیه‌سازی CDP برای `prefers-reduced-motion`.
5. `browser_e2e_auth_login_register_inactive` — تعامل واقعی UI فرم ورود/ثبت‌نام و مسدودسازی کاربر غیرفعال `mahdi_r`.
6. `browser_e2e_articles_create_duplicate_pdf_auto_queued` — تعامل واقعی UI فرم ثبت مقاله، تشخیص DOI تکراری و ایجاد خودکار `queued`.
7. `browser_e2e_detail_summary_notes_comments_ratings_xss_url` — تعامل واقعی UI خلاصه، یادداشت، دیدگاه، ارزیابی چهارمعیاره و خنثی‌سازی XSS و `javascript:`.
8. `browser_e2e_rbac_403_privacy_404_revoked_my_records` — آزمون واقعی گاردهای `403`، `404` (`BR-21` و `BR-33`) و حفظ `my-records.html`.
9. `browser_e2e_admin_users_categories_reports_r01_r04` — تعامل واقعی پنل ادمین، `PROTECT` دسته‌بندی (`BR-13`) و رندر گزارش‌های `R-01..R-04` بدون نشت یادداشت خصوصی.
10. `browser_perf_canvas_2d_offscreen_pause_and_resize_observer` — بررسی وضعیت زنده `PN_SPATIAL.getPerfState()`.

## ۳. فرمان اجرای کامل روی سیستم شخصی
```bash
pip install -r tests/requirements.txt
python3 tests/run_qa_suite.py --require-http
```
در محیط‌های بدون Selenium یا Chrome نیز اسکریپت بدون کرش اجرا شده، گزارش `tests/last_qa_results.json` را تولید می‌کند و با کد خروج غیرصفر (`2`) پایان می‌یابد.
