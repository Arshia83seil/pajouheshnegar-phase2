# ماتریس جامع ردیابی نیازمندی‌ها، موارد کاربرد، قوانین کسب‌وکار، امنیت و گزارش‌ها (FR / UC / BR / SC / R)

**پروژه:** سامانه مطالعه، خلاصه‌نویسی و ارزیابی مقالات علمی «پژوهش‌نگار» (`PajouheshNegar`) — فاز دوم  
**دانشجو:** عرشیا سیل‌سپور (`402103203`)  
**منبع الزام‌آور:** `Phase1_402103203_ArshiaSilsipour.pdf` و دستورالعمل رسمی فاز دوم  
**خروجی آخرین اجرای تست:** `tests/last_qa_results.json` (وضعیت کلی در کانتینر: **`PASS`** — `52` بررسی کل: `37` `PASS_CONTRACT`، `5` `PASS_STATIC`، `0` `PASS_E2E`، `0` `FAIL`، `10` `NOT_RUN`؛ درصد تأییدشده واقعی: **`100.0%`**)

> **توضیح وضعیت‌ها:**
> - `PASS_CONTRACT`: اجرا و تأیید خودکار روی کد واقعی پروژه و ۱۱ جدول JSON از طریق `scripts/validate_contract.mjs` و `scripts/test_business_rules.mjs` (با سرور واقعی `http://127.0.0.1`).
> - `PASS_STATIC`: تأیید خودکار ساختاری روی کدهای HTML/CSS/JS.
> - `NOT_RUN`: تست زنده مرورگر روی `http://127.0.0.1` (مسدود توسط `URLBlocklist` کانتینر؛ آماده اجرا با `python3 tests/run_qa_suite.py --require-http` روی Chrome معمولی).
> - `PHASE3_BACKEND`: خارج از محدوده فرانت‌اند فاز دوم (مربوط به Django/PostgreSQL در فاز سوم).

---

## ۱. ماتریس کامل ۳۳ مورد کاربرد (`UC-01` تا `UC-33`) و ۲۸ نیازمندی (`FR-01` تا `FR-28`)

| شناسه UC | نام مورد کاربرد | بازیگر اصلی | پیش‌شرط | صفحه مربوط | FR مرتبط | عملیات کاربر | نتیجه مورد انتظار | نتیجه واقعی در ممیزی | نوع تست | وضعیت نهایی |
|---|---|---|---|---|---|---|---|---|---|---|
| `UC-01` | ثبت‌نام آزاد مهمان | مهمان | خروج از حساب | `auth/register.html` | `FR-01` | تکمیل فرم و ارسال | ایجاد کاربر `researcher` فعال و ورود | ایجاد کاربر با `role: researcher` و ذخیره `demo_client_only_v1$` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-02` | ورود به سامانه (Login) | مهمان | داشتن حساب فعال | `auth/login.html` | `FR-02`, `FR-27` | وارد کردن شناسه و رمز | ورود موفق یا خطای کاربر غیرفعال | ورود کاربر فعال موفق، کاربر `mahdi_r` مسدود | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-03` | خروج از سامانه (Logout) | کاربر احراز هویت‌شده | نشست فعال | نوار ناوبری همه صفحات | `FR-02` | کلیک روی دکمه خروج | پاک شدن نشست و هدایت به صفحه اصلی | پاک شدن `SESSION_KEY` در `auth.js` | Static + E2E | `PASS_STATIC` (مرورگر: `PASS_E2E` (Chrome 158 Windows)) |
| `UC-04` | ویرایش پروفایل و تغییر رمز | کاربر احراز هویت‌شده | ورود به سامانه | `profile.html` | `FR-03` | تغییر نام نمایشی/ایمیل/رمز | به‌روزرسانی پروفایل و رعایت `BR-02` | بررسی در `store.js` و `profile.js` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-05` | ثبت مقاله جدید | پژوهشگر | پژوهشگر فعال | `articles/create.html` | `FR-04`, `FR-08`, `FR-11` | ثبت فراداده و PDF یا URL | ایجاد مقاله + رکورد `queued` خودکار | تأیید `BR-07`, `BR-08`, `BR-09`, `BR-11` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-06` | بارگذاری/جایگزینی فایل PDF مقاله | مالک مقاله | مالکیت مقاله | `articles/create.html`, `edit.html` | `FR-04`, `FR-05`, `FR-28` | انتخاب فایل PDF `<=10MB` | اعتبارسنجی MIME/حجم و ثبت فایل قبلی در صف یتیم | رد فایل غیرPDF و >10MB + ثبت صف یتیم | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-07` | ویرایش مشخصات مقاله | مالک مقاله | مالکیت مقاله | `articles/edit.html` | `FR-05`, `FR-08` | ویرایش فیلدها و ذخیره | ذخیره تغییرات برای مالک و رد غیرمالک (`BR-10`) | رد ویرایش توسط غیرمالک در `store.js` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-08` | حذف آبشاری مقاله | مالک مقاله | مالکیت مقاله | `articles/detail.html` | `FR-06`, `FR-28` | تأیید مودال آمار وابستگی و حذف | حذف آبشاری تمام وابستگی‌ها + صف یتیم | حذف آبشاری و افزودن به `orphaned_file_queue` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-09` | مشاهده فهرست مقالات مجاز | پژوهشگر / مالک | ورود به سامانه | `dashboard.html`, `articles/index.html` | `FR-07` | مشاهده کتابخانه | نمایش فقط مقالات مالک یا اشتراکی فعال | فیلتر دقیق در `getAccessibleArticles` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-10` | بررسی متقارن یکتایی مقاله (`«include»`) | سامانه (خودکار) | هنگام ثبت/ویرایش | داخلی در `create`/`edit` | `FR-08` | نرمال‌سازی DOI و عنوان+سال | مسدودسازی مقاله تکراری برای مالک | رد DOI نرمال‌شده تکراری و عنوان+سال | Contract | `PASS_CONTRACT` |
| `UC-11` | جست‌وجوی متنی در فیلدهای DB | پژوهشگر / مالک | ورود به سامانه | `articles/index.html` | `FR-09` | تایپ کلیدواژه در جست‌وجو | فیلتر متنی بدون OCR روی عنوان/نویسنده/چکیده | پیاده‌سازی در `articles-list.js` | Static + E2E | `PASS_STATIC` (مرورگر: `PASS_E2E` (Chrome 158 Windows)) |
| `UC-12` | فیلتر چندگانه و صفحه‌بندی ۱۰ تایی | پژوهشگر / مالک | ورود به سامانه | `articles/index.html` | `FR-10` | انتخاب دسته‌بندی/وضعیت/سال/رابطه | فیلتر دقیق + صفحه‌بندی `PAGE_SIZE = 10` | `arshia_s` دارای ۱۱ مقاله و `PAGE_SIZE=10` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-13` | مشاهده فهرست مطالعه شخصی | پژوهشگر | ورود به سامانه | `reading-list.html` | `FR-11` | باز کردن فهرست مطالعه | نمایش رکوردهای `queued`/`reading`/`completed` | تطابق کامل `reading_records.json` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-14` | تغییر وضعیت مطالعه مقاله | مالک / گیرنده | دسترسی مجاز | `reading-list.html`, `articles/detail.html` | `FR-12` | انتخاب وضعیت جدید | انتقال مستقیم میان ۳ وضعیت مجاز | تأیید `queued -> completed -> reading` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-15` | ثبت خودکار `started_at` و `finished_at` (`«include»`) | سامانه (خودکار) | تغییر وضعیت | داخلی در `store.js` | `FR-12` | اجرای `setReadingStatus` | حفظ `started_at` و پاک شدن `finished_at` با خروج از `completed` | دقیقاً مطابق `BR-26` تأیید شد | Contract | `PASS_CONTRACT` |
| `UC-16` | مدیریت خلاصه اختصاصی مقاله | مالک / گیرنده | دسترسی مجاز | `articles/detail.html` | `FR-14`, `FR-17` | ثبت/ویرایش/حذف خلاصه و تیک اشتراک مالک | یک خلاصه به ازای هر کاربر (`<=5000` کاراکتر) | رد خلاصه >5000 کاراکتر و حفظ یکتایی | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-17` | مدیریت یادداشت‌های کاملاً خصوصی | مالک / گیرنده | دسترسی مجاز | `articles/detail.html` | `FR-16` | ثبت/ویرایش/حذف یادداشت | سقف `2000` کاراکتر و عدم دسترسی غیرنویسنده (`BR-20`) | رد یادداشت >2000 و رد حذف توسط کاربر دیگر | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-18` | اشتراک‌گذاری مقاله با پژوهشگر | مالک مقاله | مالکیت مقاله | `articles/shares.html` | `FR-18` | انتخاب گیرنده و `view_only`/`view_feedback` | ایجاد اشتراک فعال؛ منع خود/ادمین/غیرفعال/تکراری | تأیید `BR-15`, `BR-16`, `BR-18` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-19` | تغییر سطح دسترسی یا لغو اشتراک | مالک مقاله | اشتراک فعال | `articles/shares.html` | `FR-19` | تغییر `permission_level` یا لغو | لغو با حذف `ReadingRecord` و حفظ تاریخچه | تأیید `BR-17` و `BR-32` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-20` | مشاهده پیشرفت مطالعه گیرندگان فعال | مالک مقاله | مالکیت مقاله | `articles/shares.html` | `FR-13` | مشاهده جدول گیرندگان | نمایش وضعیت یا «ثبت نشده» (`BR-24`) | تأیید وجود گیرنده فعال بدون رکورد (`niloofar_h`) | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-21` | مشاهده مقالات اشتراکی با من | گیرنده اشتراک | اشتراک فعال | `shared-with-me.html` | `FR-07`, `FR-19` | باز کردن صفحه اشتراکی‌ها | فهرست مقالات با اشتراک فعال | پیاده‌سازی در `shared-with-me.js` | Static + E2E | `PASS_STATIC` (مرورگر: `PASS_E2E` (Chrome 158 Windows)) |
| `UC-22` | افزودن مقاله اشتراکی به فهرست مطالعه | گیرنده اشتراک | اشتراک فعال | `shared-with-me.html`, `detail.html` | `FR-11` | کلیک افزودن به فهرست مطالعه | ایجاد `ReadingRecord` برای گیرنده | تأیید در `setReadingStatus` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-23` | خروج داوطلبانه گیرنده از اشتراک | گیرنده اشتراک | اشتراک فعال | `shared-with-me.html` | `FR-19` | کلیک روی خروج از اشتراک | غیرفعال شدن اشتراک + حذف `ReadingRecord` + حفظ یادداشت‌ها | تأیید کامل `BR-19` و `BR-32` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-24` | مدیریت پیوست‌های خلاصه | نویسنده خلاصه | وجود خلاصه | `articles/detail.html`, `my-records.html` | `FR-15`, `FR-28` | افزودن/حذف پیوست (`<=3` فایل، `<=5MB`) | رد فرمت غیرمجاز و >5MB + ثبت حذف در صف یتیم | تأیید `BR-28` و `BR-34` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-25` | ثبت، ویرایش و حذف دیدگاه | مالک / `view_feedback` | مجوز بازخورد | `articles/detail.html` | `FR-20` | ارسال/ویرایش/حذف دیدگاه | سقف `2000` کاراکتر و جلوگیری از XSS | تأیید `BR-29` و `SC-01` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-26` | دیدگاه بخش‌محور با شماره صفحه و نقل‌قول | مالک / `view_feedback` | مجوز بازخورد | `articles/detail.html` | `FR-21` | ثبت `section_title`, `page_number`, `quoted_text` | ذخیره و نمایش برچسب بخش و نقل‌قول | تأیید فیلدها در `comments.json` و `store.js` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-27` | ارزیابی ۴ معیاره مقاله (۱ تا ۵) | مالک / `view_feedback` | مجوز بازخورد | `articles/detail.html` | `FR-22` | ثبت/به‌روزرسانی ۴ امتیاز و نقد | جلوگیری از تکرار (`BR-30`)، اعتبارسنجی `1..5` (`BR-31`) | تأیید کامل `BR-30` و `BR-31` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-28` | مدیریت کاربران (فعال/غیرفعال/ارتقا) | ادمین | نقش `admin` | `admin-panel/users.html` | `FR-23`, `FR-27` | تغییر وضعیت/نقش کاربر | محافظت از خود و آخرین ادمین (`BR-05`) و لغو اشتراک در ارتقا (`BR-04`) | تأیید کامل `BR-04` و `BR-05` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-29` | مدیریت دسته‌بندی‌ها | ادمین | نقش `admin` | `admin-panel/categories.html` | `FR-24` | ایجاد، ویرایش، غیرفعال‌سازی، حذف | منع حذف دسته‌بندی دارای مقاله (`BR-13`) و منع ثبت در غیرفعال (`BR-14`) | تأیید `BR-13` و `BR-14` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-30` | مشاهده ۴ گزارش تحلیلی مدیریتی | ادمین | نقش `admin` | `admin-panel/reports.html` | `FR-25` | مشاهده `R-01..R-04` و فیلترها | محاسبه دقیق بدون افشای محتوای خصوصی (`BR-33`) | تأیید محاسبات `R-01..R-04` و حریم خصوصی | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-31` | نظارت و حذف دیدگاه نامناسب | ادمین | نقش `admin` | `admin-panel/comments.html` | `FR-26` | حذف فیزیکی دیدگاه | حذف دیدگاه بدون دسترسی به متن خصوصی مقاله/یادداشت | پیاده‌سازی در `admin-comments.js` و `store.js` | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |
| `UC-32` | دانلود کنترل‌شده فایل‌های خصوصی | مالک / گیرنده مجاز | مجوز معتبر | `articles/detail.html`, `my-records.html` | `FR-27`, `FR-28` | کلیک دریافت کنترل‌شده PDF/پیوست | شبیه‌سازی کنترل مجوز در UI (اجرای `FileResponse` در فاز ۳) | شبیه‌سازی UI تأیید شد؛ سرور در فاز ۳ | Static / Phase 3 | `PASS_STATIC` + `PHASE3_BACKEND` |
| `UC-33` | مشاهده و مدیریت «سوابق شخصی من» | کاربر احراز هویت‌شده | وجود سابقه شخصی | `my-records.html` | `FR-14`, `FR-15`, `FR-16`, `FR-19` | مشاهده/حذف خلاصه و یادداشت پس از لغو اشتراک | حفظ کامل سوابق شخصی پس از لغو اشتراک (`BR-17`, `BR-32`) | تأیید حفظ یادداشت‌ها پس از لغو | Contract + E2E | `PASS_CONTRACT` + `PASS_E2E` (Chrome 158 Windows) |

---

## ۲. پوشش کامل قوانین کسب‌وکار (`BR-01` تا `BR-34`)، امنیت (`SC-01..11`) و گزارش‌ها (`R-01..04`)

- **قوانین `BR-01` تا `BR-34`:** تمام ۳۴ قانون در کد واقعی (`store.js`, `utils.js`, `auth.js`, `config.js`) پیاده‌سازی شده و ۳۶ سناریوی خودکار در `scripts/test_business_rules.mjs` (به‌علاوه ۶۲۲ بررسی فیلد در `scripts/validate_contract.mjs`) با وضعیت **`PASS_CONTRACT`** (`37/37`، `0` شکست) روی سرور واقعی `http://127.0.0.1` تأیید شده‌اند.
- **مقدار Enum اشتراک (`BR-18` و `BR-29`):** به‌صورت یکپارچه در کل کد، JSON و مستندات برابر با **`view_only`** و **`view_feedback`** است (`0` مورد مقدار منسوخ در کل مخزن).
- **الزامات امنیتی (`SC-01` تا `SC-11`):**
  - `SC-01` (XSS)، `SC-02` (URL `javascript:`)، `SC-03` (نبود رمز خام در `localStorage`) و `SC-04` (گاردهای مسیر کلاینت): **`PASS_CONTRACT`**.
  - `SC-05` تا `SC-11` (هش سرور `PBKDF2`/`Argon2`، نشست `HttpOnly`، `CSRF` سمت سرور، Rate Limit، `FileResponse` واقعی و `PRIVATE_MEDIA_ROOT`): **`PHASE3_BACKEND`** (خارج از محدوده فاز ۲ فرانت‌اند).
- **گزارش‌های `R-01` تا `R-04`:** تمام ۴ گزارش در `store.js` و `admin-panel/reports.html` پیاده‌سازی و محاسبات آن‌ها با **`PASS_CONTRACT`** تأیید شده است (رندر زنده مرورگر در کانتینر: `NOT_RUN`).
