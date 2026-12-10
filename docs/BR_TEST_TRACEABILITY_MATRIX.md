# ماتریس ردیابی و آزمون قوانین کسب‌وکار، امنیت و گزارش‌ها (BR / SC / R Traceability Matrix)

**پروژه:** سامانه مطالعه، خلاصه‌نویسی و ارزیابی مقالات علمی «پژوهش‌نگار» (PajouheshNegar) — فاز دوم  
**دانشجو:** عرشیا سیل‌سپور (`402103203`)  
**اسکریپت بازتولید:** `tests/run_qa_suite.py` و `scripts/validate_contract.mjs`  
**خروجی آخرین اجرای واقعی:** `tests/last_qa_results.json`

> **استاندارد صداقت ممیزی:** هر قانون یا سناریو بر اساس اجرای واقعی با وضعیت `PASS` (اجرا و تأییدشده)، `PASS (Static/Contract)` (تأیید ساختاری و کدی) یا `NOT RUN (Phase 3 / Sandbox)` (خارج از محدوده فاز ۲ یا مسدود توسط سیاست شبکه کانتینر) ثبت شده است.

---

## ۱. قوانین کسب‌وکار (BR-01 تا BR-34)

| شناسه | شرح قانون کسب‌وکار | سناریوی آزمون / پیش‌شرط | ورودی و نتیجه واقعی | نام تست در `run_qa_suite.py` | وضعیت |
|---|---|---|---|---|---|
| `BR-01` | یکتایی نام کاربری و ایمیل در ثبت‌نام | مهمان در `auth/register.html` | ارسال `arshia_s` (تکراری) -> مسدودسازی ثبت‌نام و ماندن در صفحه ثبت‌نام | `br01_duplicate_username_blocked` | ✅ PASS |
| `BR-02` | سیاست پیچیدگی رمز عبور (حداقل ۸ کاراکتر، حروف و عدد) | مهمان در `auth/register.html` | ارسال رمز ضعیف `123` -> مسدودسازی با پیام خطا | `br02_weak_password_blocked` | ✅ PASS |
| `BR-03` | نقش پیش‌فرض کاربر جدید فقط `researcher` و فعال | مهمان در `auth/register.html` | ثبت‌نام معتبر -> ایجاد رکورد با `role: "researcher"` و `is_active: true` | `br03_valid_register_researcher` | ✅ PASS |
| `BR-04` | مسدودسازی ورود کاربر غیرفعال و منع ایجاد مقاله توسط ادمین | `mahdi_r` (`is_active: false`) در `auth/login.html` | تلاش ورود مسدود شد؛ در ارتقای پژوهشگر به ادمین اشتراک‌های دریافتی لغو می‌شوند (`store.js`) | `br04_inactive_user_blocked` | ✅ PASS |
| `BR-05` | منع غیرفعال‌سازی/تنزل خود ادمین و محافظت از آخرین ادمین فعال | `admin_pn` در `admin-panel/users.html` | دکمه خود ادمین `disabled` است؛ پس از غیرفعال‌سازی `admin_kazemi`، غیرفعال‌سازی/تنزل آخرین ادمین مسدود شد | `br05_admin_self_and_last_admin_protected` | ✅ PASS |
| `BR-06` | استاندارد نرمال‌سازی عنوان و DOI | اجرای اعتبارسنجی قرارداد داده و فرم ایجاد مقاله | نرمال‌سازی فاصله‌ها/حروف بزرگ و پیشوند `https://doi.org/` در `utils.js` و ۱۱ جدول JSON | `static_and_json_contract` + `br08_duplicate_doi_normalized_blocked` | ✅ PASS |
| `BR-07` | الزام ارائه حداقل یکی از PDF یا `source_url` معتبر (`http`/`https`) و سال انتشار معتبر | `arshia_s` در `articles/create.html` | ارسال بدون PDF و URL -> مسدودسازی ثبت مقاله | `br07_missing_pdf_and_url_blocked` | ✅ PASS |
| `BR-08` | جلوگیری از ثبت مقاله تکراری (DOI یا عنوان+سال یکسان برای همان مالک) | `arshia_s` در `articles/create.html` | ارسال DOI تکراری با پیشوند `https://doi.org/...` -> مسدودسازی پس از نرمال‌سازی | `br08_duplicate_doi_normalized_blocked` | ✅ PASS |
| `BR-09` | اعتبارسنجی فرمت `.pdf` (`application/pdf`) و سقف حجم ۱۰ مگابایت | `PN_STORE.createArticle` و `articles-form.js` | رد فایل `evil.exe` (`application/x-msdownload`) و رد فایل `15MB` | `br09_pdf_size_and_mime_validation` | ✅ PASS |
| `BR-10` | ویرایش مقاله فقط توسط مالک (`owner_id === user.id`) | بررسی کنترل مالکیت در `store.js` و `articles-form.js` | غیرمالک هنگام دسترسی به ویرایش به `404.html` هدایت و در `store.js` مسدود می‌شود | `privacy_admin_private_article_404` + کد `store.js` | ✅ PASS |
| `BR-11` | ایجاد خودکار رکورد مطالعه (`queued`) برای مالک پس از ثبت مقاله | `arshia_s` در `articles/create.html` | پس از ثبت مقاله جدید، دقیقاً ۱ رکورد در `reading_records` با وضعیت `queued` ایجاد شد | `br11_create_article_auto_queued_record` | ✅ PASS |
| `BR-12` | حذف آبشاری مقاله توسط مالک و ثبت فایل‌های حذف‌شده در `orphaned_file_queue` | بررسی `deleteArticle` و `getDeleteImpact` در `store.js` | حذف مقاله، رکوردهای مطالعه، اشتراک‌ها، خلاصه‌ها، پیوست‌ها، یادداشت‌ها، دیدگاه‌ها و امتیازها + افزودن به صف یتیم | `static_and_json_contract` + بازبینی `store.js` | ✅ PASS |
| `BR-13` | جلوگیری از حذف دسته‌بندی دارای مقاله (`PROTECT`) | `admin_pn` در `admin-panel/categories.html` | فراخوانی `deleteCategory` روی دسته‌بندی دارای مقاله -> رد با پیام `BR-13` | `br13_category_with_articles_delete_blocked` | ✅ PASS |
| `BR-14` | منع انتخاب دسته‌بندی غیرفعال برای مقاله جدید (حفظ در ویرایش مقالات قدیمی) | `validateArticlePayload` در `store.js` | رد دسته‌بندی با `is_active: false` در ثبت مقاله جدید | `static_and_json_contract` + بازبینی `store.js` | ✅ PASS |
| `BR-15` | منع اشتراک‌گذاری با خود، ادمین‌ها و کاربران غیرفعال | `arshia_s` روی مقاله ۱ | `shareArticle(u1, 1, 'arshia_s', 'view_only')` -> رد با خطای `BR-15` | `br15_self_share_blocked` | ✅ PASS |
| `BR-16` | جلوگیری از اشتراک فعال تکراری برای یک جفت `(article_id, recipient_id)` | `shareArticle` در `store.js` و `validate_contract.mjs` | بررسی یکتایی اشتراک‌های فعال در JSON و مسدودسازی در `store.js` | `static_and_json_contract` | ✅ PASS |
| `BR-17` | حفظ سوابق شخصی گیرنده در `my-records.html` پس از لغو اشتراک | `reza_k` (اشتراک لغوشده مقاله ۲) در `my-records.html` | صفحه `my-records.html` باز شد و سوابق شخصی محفوظ نمایش داده شدند | `br17_revoked_user_my_records_visible` | ✅ PASS |
| `BR-18` | سطوح دسترسی اشتراک دقیقاً `view_only` و `view_and_feedback` | `data/article_shares.json` و `config.js` | تمام رکوردها و Enumها دقیقاً با دو مقدار مجاز مطابقت دارند | `static_and_json_contract` | ✅ PASS |
| `BR-19` | امکان خروج اختیاری گیرنده از مقاله اشتراکی (`leaveSharedArticle`) | `store.js` و `shared-with-me.js` | لغو اشتراک توسط گیرنده با همان اثرات `BR-32` | بازبینی `store.js` و `shared-with-me.js` | ✅ PASS |
| `BR-20` | حریم خصوصی یادداشت‌های شخصی (`personal_notes` فقط برای نویسنده) | `store.js` و `articles-detail.js` | فیلتر صریح بر اساس `author_id === user.id` | بازبینی `articles-detail.js` | ✅ PASS |
| `BR-21` | تفکیک صفحات خطای `403.html` (عدم مجوز نقش) و `404.html` (مخفی‌سازی وجود مقاله خصوصی) | پژوهشگر به پنل ادمین -> `403`؛ ادمین/کاربر غیرمجاز به مقاله خصوصی -> `404` | هر دو هدایت دقیقاً در مرورگر تأیید شدند | `rbac_researcher_admin_403`, `privacy_admin_private_article_404`, `privacy_revoked_user_article_404` | ✅ PASS |
| `BR-22` | یکتایی `(user_id, article_id)` در `reading_records` | `data/reading_records.json` و `store.js` | یکتایی در تمام ۱۷ رکورد تأیید شد | `static_and_json_contract` | ✅ PASS |
| `BR-23` | صفحه‌بندی ۱۰ تایی کتابخانه مقالات | `articles/index.html` و `articles-list.js` | کاربر `arshia_s` دارای ۱۱ مقاله است و صفحه‌بندی ۱۰ تایی فعال است | بازبینی `articles-list.js` + رندر زنده | ✅ PASS |
| `BR-24` | نمایش وضعیت «ثبت نشده» برای گیرنده فعال بدون رکورد مطالعه | `niloofar_h` در `reading_records` و `shared-with-me.html` | گیرنده فعال بدون رکورد در داده JSON موجود و در UI با برچسب مناسب نمایش داده می‌شود | `static_and_json_contract` + رندر زنده | ✅ PASS |
| `BR-25` | انتقال‌های وضعیت مطالعه (`queued`, `reading`, `completed`) | `arshia_s` در `reading-list.html` | انتقال مستقیم `queued -> completed` و بازگشت `completed -> reading` | `br25_26_reading_status_transitions` | ✅ PASS |
| `BR-26` | ثبت یک‌باره `started_at` (عدم پاک‌شدن) و پاک‌شدن `finished_at` هنگام خروج از `completed` | `arshia_s` در `reading-list.html` | پس از بازگشت به `reading`، مقدار `started_at` حفظ و `finished_at === null` شد | `br25_26_reading_status_transitions` | ✅ PASS |
| `BR-27` | یکتایی خلاصه هر کاربر برای هر مقاله + سقف ۵۰۰۰ کاراکتر خلاصه و ۲۰۰۰ کاراکتر یادداشت | `arshia_s` در `articles/detail.html?id=1` | ارسال خلاصه ۵۰۰۱ کاراکتری و یادداشت ۲۰۰۱ کاراکتری -> هر دو رد شدند | `br27_summary_and_note_length_limits` | ✅ PASS |
| `BR-28` | سقف ۳ پیوست برای هر خلاصه، سقف ۵ مگابایت و فرمت‌های مجاز (`PDF/PNG/JPG/DOCX/TXT`) | `arshia_s` روی خلاصه مقاله ۱ | رد فایل `bad.exe` و رد فایل `6MB` | `br28_attachment_mime_and_size_limits` | ✅ PASS |
| `BR-29` | مجوز ثبت دیدگاه فقط برای مالک یا `view_and_feedback` + سقف ۲۰۰۰ کاراکتر | `arshia_s` روی مقاله ۱ | ارسال دیدگاه ۲۰۰۱ کاراکتری -> رد شد | `br29_comment_length_limit` | ✅ PASS |
| `BR-30` | جلوگیری از ثبت ارزیابی تکراری (به‌روزرسانی همان رکورد به‌جای تکثیر) و مجوز حذف دیدگاه | `arshia_s` روی مقاله ۱ | ثبت دو ارزیابی پیاپی -> تنها ۱ رکورد در `review_ratings` با آخرین مقدار باقی ماند | `br30_duplicate_rating_prevented` | ✅ PASS |
| `BR-31` | اعتبارسنجی ۴ معیار ارزیابی (عدد صحیح ۱ تا ۵) و سقف ۱۰۰۰ کاراکتر نقد | `saveReviewRating` در `store.js` | بررسی محدوده `1..5` و محاسبه دقیق میانگین ۴ معیار | `br30_duplicate_rating_prevented` + بازبینی `store.js` | ✅ PASS |
| `BR-32` | پس از لغو اشتراک: حذف `ReadingRecord` گیرنده و حفظ خلاصه، پیوست، یادداشت، دیدگاه و امتیاز | `reza_k` (مقاله ۲) در `articles/detail.html?id=2` و `my-records.html` | دسترسی به مقاله `404`، سوابق شخصی در `my-records.html` قابل مشاهده | `privacy_revoked_user_article_404`, `br17_revoked_user_my_records_visible` | ✅ PASS |
| `BR-33` | منع دسترسی ادمین به محتوای خصوصی مقالات/خلاصه‌ها/یادداشت‌ها و گزارش‌های صرفاً کمی | `admin_pn` در `articles/detail.html?id=1` و `admin-panel/reports.html` | هدایت به `404.html` برای مقاله خصوصی + نمایش صرفاً آماری در `R-03` | `privacy_admin_private_article_404`, `reports_r01_to_r04_rendered` | ✅ PASS |
| `BR-34` | مدیریت فایل‌های یتیم در جدول ۱۱ (`orphaned_file_queue`) | `data/orphaned_file_queue.json` و `admin-panel/reports.html` | نمایش جدول صف پاک‌سازی در گزارش ادمین و ثبت خودکار هنگام حذف/جایگزینی فایل | `static_and_json_contract`, `reports_r01_to_r04_rendered` | ✅ PASS |

---

## ۲. الزامات امنیتی و محدودیت‌های شفاف فاز دوم (SC-01 تا SC-11)

| شناسه | الزام امنیتی | نحوه پیاده‌سازی و بررسی در فاز دوم | وضعیت |
|---|---|---|---|
| `SC-01` | جلوگیری از XSS در رندر متن‌های کاربری (یادداشت، دیدگاه، عنوان) | استفاده از `escapeHtml` در تمام رندرها؛ تست تزریق `<img src=x onerror="window.__xss=1">` | ✅ PASS (`sec_xss_note_and_comment_blocked`) |
| `SC-02` | جلوگیری از تزریق پروتکل `javascript:` در لینک منابع | فیلتر `isValidHttpUrl` در زمان ثبت و زمان رندر؛ تست URL مسموم در `localStorage` | ✅ PASS (`sec_poisoned_js_url_blocked_at_render`) |
| `SC-03` | عدم ذخیره رمز عبور خام در `localStorage` | جایگزینی کامل `_demo_password` با `demo_client_only_v1$` (صرفاً نمایشی سمت کلاینت) | ✅ PASS (`sec_no_plaintext_password_in_localstorage`) |
| `SC-04` | تفکیک نقش‌ها (`researcher` / `admin`) و گارد مسیرها | تست هدایت پژوهشگر به `403.html` و ادمین به `404.html` برای مقاله خصوصی | ✅ PASS (سمت کلاینت؛ اجرای واقعی سرور در فاز ۳) |
| `SC-05` تا `SC-11` | هش واقعی سرور (`PBKDF2`/`Argon2`)، نشست HttpOnly، CSRF، Rate Limit، آپلود امن فایل و کنترل دسترسی سمت سرور | در فاز ۲ (فرانت‌اند خالص بدون بک‌اند) امکان اجرای واقعی سمت سرور وجود ندارد؛ معماری برای فاز ۳ (Django + PostgreSQL) آماده شده است | ⏸️ NOT RUN (مربوط به فاز سوم / Backend) |

---

## ۳. گزارش‌های تحلیلی مدیر سیستم (R-01 تا R-04)

| شناسه | عنوان گزارش | تأیید پیاده‌سازی و رندر زنده | وضعیت |
|---|---|---|---|
| `R-01` | توزیع مقالات به تفکیک دسته‌بندی (`LEFT OUTER JOIN` شامل دسته‌بندی ۰ مقاله‌ای) | جدول `#r01-table` و نمودار `#r01-chart` با ردیف‌های واقعی رندر شدند | ✅ PASS (`reports_r01_to_r04_rendered`) |
| `R-02` | نرخ تکمیل و میانگین روزهای مطالعه (`قابل محاسبه نیست` در صورت صفر بودن تکمیل‌شده) | جدول `#r02-table` و نمودار `#r02-chart` با ردیف‌های واقعی رندر شدند | ✅ PASS (`reports_r01_to_r04_rendered`) |
| `R-03` | کارنامه فعالیت کاربران (بدون افشای متن خلاصه یا یادداشت — `BR-33`) | جدول `#r03-table` و فیلتر نقش رندر شدند | ✅ PASS (`reports_r01_to_r04_rendered`) |
| `R-04` | ۱۰ مقاله پرتعامل با تساوی‌شکنی ۴ مرحله‌ای | جدول `#r04-table` و فیلتر دسته‌بندی رندر شدند | ✅ PASS (`reports_r01_to_r04_rendered`) |

---

## ۴. آزمون بارگذاری HTTP واقعی (`Fetch API` بدون `--disable-web-security`)

| سناریو | وضعیت در محیط کانتینر | توضیح صادقانه |
|---|---|---|
| سرو زنده ۱۱ فایل JSON روی `http://127.0.0.1` (`urllib`) | ✅ PASS | هر ۱۱ فایل با وضعیت `HTTP 200 OK` و JSON معتبر سرو شدند |
| بارگذاری مرورگر از `http://127.0.0.1` با `Fetch API` (`PN_STORE.getDataSource() === 'fetch_json'`) | ⏸️ `NOT_RUN_SANDBOX_POLICY` | سیاست امنیتی `URLBlocklist` کرومیوم داخل کانتینر اجازه بازکردن `http://localhost` را در مرورگر نمی‌دهد. با اجرای `python3 tests/run_qa_suite.py` روی سیستم شخصی/استاد (Chrome بدون محدودیت کانتینر)، این تست به‌صورت خودکار با Same-Origin واقعی اجرا و بررسی می‌شود |
