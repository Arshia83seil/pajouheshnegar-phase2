// Auto-synced fallback copy of data/*.json for file:// execution without a local HTTP server.
// Primary source of truth is data/*.json (loaded via fetch() when running on http://localhost).
window.PN_SEED_FALLBACK = {
  "users": [
    {
      "id": 1,
      "username": "arshia_s",
      "email": "arshia.silsipour@uni.ac.ir",
      "password": "pbkdf2_sha256$720000$pnSalt01$9f8e7d6c5b4a3210fedcba9876543210abcdef123456",
      "display_name": "عرشیا سیل‌سپور",
      "role": "researcher",
      "is_active": true,
      "date_joined": "2026-09-10T08:30:00Z"
    },
    {
      "id": 2,
      "username": "sara_m",
      "email": "s.mohammadi@uni.ac.ir",
      "password": "pbkdf2_sha256$720000$pnSalt02$1a2b3c4d5e6f7890abcdef1234567890fedcba654321",
      "display_name": "دکتر سارا محمدی",
      "role": "researcher",
      "is_active": true,
      "date_joined": "2026-09-12T10:15:00Z"
    },
    {
      "id": 3,
      "username": "reza_k",
      "email": "r.karimi@uni.ac.ir",
      "password": "pbkdf2_sha256$720000$pnSalt03$2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f70",
      "display_name": "رضا کریمی",
      "role": "researcher",
      "is_active": true,
      "date_joined": "2026-09-15T14:20:00Z"
    },
    {
      "id": 4,
      "username": "niloofar_h",
      "email": "n.hosseini@uni.ac.ir",
      "password": "pbkdf2_sha256$720000$pnSalt04$3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f7081",
      "display_name": "نیلوفر حسینی",
      "role": "researcher",
      "is_active": true,
      "date_joined": "2026-09-18T09:00:00Z"
    },
    {
      "id": 5,
      "username": "mahdi_r",
      "email": "m.rezaei@uni.ac.ir",
      "password": "pbkdf2_sha256$720000$pnSalt05$4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192",
      "display_name": "مهدی رضایی",
      "role": "researcher",
      "is_active": false,
      "date_joined": "2026-09-20T11:45:00Z"
    },
    {
      "id": 6,
      "username": "admin_pn",
      "email": "a.tehrani@uni.ac.ir",
      "password": "pbkdf2_sha256$720000$pnSalt06$5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3",
      "display_name": "دکتر علی تهرانی",
      "role": "admin",
      "is_active": true,
      "date_joined": "2026-09-01T07:00:00Z"
    },
    {
      "id": 7,
      "username": "admin_kazemi",
      "email": "m.kazemi@uni.ac.ir",
      "password": "pbkdf2_sha256$720000$pnSalt07$6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4",
      "display_name": "دکتر مریم کاظمی",
      "role": "admin",
      "is_active": true,
      "date_joined": "2026-09-02T07:30:00Z"
    }
  ],
  "categories": [
    {
      "id": 1,
      "name": "هوش مصنوعی و یادگیری عمیق",
      "is_active": true,
      "created_at": "2026-09-01T08:00:00Z"
    },
    {
      "id": 2,
      "name": "مهندسی نرم‌افزار و معماری وب",
      "is_active": true,
      "created_at": "2026-09-01T08:05:00Z"
    },
    {
      "id": 3,
      "name": "امنیت سایبری و شبکه‌ها",
      "is_active": true,
      "created_at": "2026-09-01T08:10:00Z"
    },
    {
      "id": 4,
      "name": "پردازش زبان طبیعی",
      "is_active": true,
      "created_at": "2026-09-01T08:15:00Z"
    },
    {
      "id": 5,
      "name": "پایگاه داده و کلان‌داده",
      "is_active": true,
      "created_at": "2026-09-01T08:20:00Z"
    },
    {
      "id": 6,
      "name": "رایانش ابری و سیستم‌های توزیع‌شده",
      "is_active": true,
      "created_at": "2026-09-01T08:25:00Z"
    },
    {
      "id": 7,
      "name": "روش‌شناسی پژوهش (آرشیوشده)",
      "is_active": false,
      "created_at": "2026-09-01T08:30:00Z"
    }
  ],
  "articles": [
    {
      "id": 1,
      "owner_id": 1,
      "category_id": 1,
      "title": "معماری ترنسفورمرهای کارآمد برای پردازش اسناد علمی طولانی",
      "authors": "عرشیا سیل‌سپور، سارا محمدی، امیرحسین نادری",
      "publication_year": 2025,
      "doi": "10.1145/3613904.3642101",
      "abstract": "در این پژوهش یک مکانیزم توجه پراکنده سلسله‌مراتبی ارائه می‌شود که مصرف حافظه را در پردازش مقالات علمی بالای ۱۶ هزار توکن تا ۶۲ درصد کاهش می‌دهد و دقت خلاصه‌سازی را حفظ می‌کند.",
      "keywords": "ترنسفورمر، توجه پراکنده، خلاصه‌سازی علمی، یادگیری عمیق",
      "source_url": "https://dl.acm.org/doi/10.1145/3613904.3642101",
      "pdf_file": "articles/8f14e45f-ceea-467a-8a36-1100a1b2c301.pdf",
      "created_at": "2026-10-01T09:00:00Z",
      "title_normalized": "معماری ترنسفورمرهای کارآمد برای پردازش اسناد علمی طولانی",
      "doi_normalized": "10.1145/3613904.3642101"
    },
    {
      "id": 2,
      "owner_id": 1,
      "category_id": 2,
      "title": "الگوهای معماری سه‌لایه و کنترل هم‌زمانی در سامانه‌های وب مبتنی بر Django و PostgreSQL",
      "authors": "امیررضا شریفی، مهدی کاظمی",
      "publication_year": 2024,
      "doi": "10.1109/TSE.2024.3389120",
      "abstract": "تحلیل تجربی قفل‌های ردیفی SELECT FOR UPDATE، ایندکس‌های یکتای شرطی و جداسازی لایه سرویس در برنامه‌های وب سازمانی برای جلوگیری از شرایط رقابتی.",
      "keywords": "Django، PostgreSQL، کنترل هم‌زمانی، معماری سه‌لایه",
      "source_url": "https://ieeexplore.ieee.org/document/10489120",
      "pdf_file": "articles/c9f0f895-fb98-4b91-9921-2200a1b2c302.pdf",
      "created_at": "2026-10-03T11:20:00Z",
      "title_normalized": "الگوهای معماری سه لایه و کنترل هم زمانی در سامانه های وب مبتنی بر django و postgresql",
      "doi_normalized": "10.1109/tse.2024.3389120"
    },
    {
      "id": 3,
      "owner_id": 1,
      "category_id": 3,
      "title": "ارزیابی امنیتی سرو کنترل‌شده فایل‌های خصوصی و مقابله با حملات Path Traversal",
      "authors": "الهام جلالی، حسین اکبری",
      "publication_year": 2025,
      "doi": "10.1016/j.cose.2025.103781",
      "abstract": "این مقاله روش‌های اعتبارسنجی امضای بایت واقعی (Magic Bytes)، بازنویسی نام فایل با UUID و کنترل مسیر با realpath/commonpath را در وب‌اپلیکیشن‌های مدرن بررسی می‌کند.",
      "keywords": "امنیت وب، Path Traversal، Magic Bytes، کنترل دسترسی",
      "source_url": "https://www.sciencedirect.com/science/article/pii/S0167404825001122",
      "pdf_file": "articles/45c48cce-2e2d-4fba-a1af-3300a1b2c303.pdf",
      "created_at": "2026-10-05T15:10:00Z",
      "title_normalized": "ارزیابی امنیتی سرو کنترل شده فایل های خصوصی و مقابله با حملات path traversal",
      "doi_normalized": "10.1016/j.cose.2025.103781"
    },
    {
      "id": 4,
      "owner_id": 1,
      "category_id": 4,
      "title": "نرمال‌سازی متون فارسی و عربی برای بازیابی اطلاعات علمی بدون خطای یونی‌کد",
      "authors": "فاطمه زارعی، مسعود بهرامی",
      "publication_year": 2023,
      "doi": "10.1007/s10579-023-09655-2",
      "abstract": "ارائه یک خط لوله استاندارد مبتنی بر NFKC، یکسان‌سازی حروف ی/ک، حذف اعراب و مدیریت نیم‌فاصله برای کاهش نرخ خطا در تشخیص اسناد تکراری فارسی.",
      "keywords": "پردازش زبان فارسی، NFKC، نرمال‌سازی متن، بازیابی اطلاعات",
      "source_url": "https://link.springer.com/article/10.1007/s10579-023-09655-2",
      "pdf_file": null,
      "created_at": "2026-10-08T08:45:00Z",
      "title_normalized": "نرمال سازی متون فارسی و عربی برای بازیابی اطلاعات علمی بدون خطای یونی کد",
      "doi_normalized": "10.1007/s10579-023-09655-2"
    },
    {
      "id": 5,
      "owner_id": 1,
      "category_id": 5,
      "title": "بهینه‌سازی پرس‌وجوهای تحلیلی با تجمیع شرطی و جلوگیری از دام ضرب دکارتی در SQL",
      "authors": "بهزاد صمدی، کیوان رحیمی",
      "publication_year": 2024,
      "doi": "10.14778/3641204.3641218",
      "abstract": "بررسی الگوهای Correlated Subquery و Conditional Aggregation در PostgreSQL برای تولید گزارش‌های مدیریتی دقیق بدون تکثیر ردیف‌ها (Fan-out Trap).",
      "keywords": "PostgreSQL، Fan-out Trap، تجمیع شرطی، هوش تجاری",
      "source_url": null,
      "pdf_file": "articles/e4da3b7f-bbce-4345-9777-4400a1b2c305.pdf",
      "created_at": "2026-10-10T13:00:00Z",
      "title_normalized": "بهینه سازی پرس وجوهای تحلیلی با تجمیع شرطی و جلوگیری از دام ضرب دکارتی در sql",
      "doi_normalized": "10.14778/3641204.3641218"
    },
    {
      "id": 6,
      "owner_id": 1,
      "category_id": 1,
      "title": "ارزیابی چندمعیاره کیفیت مقالات علمی با مدل‌های زبانی کوچک و داوری انسانی",
      "authors": "نیما فرهادی، پرستو موسوی",
      "publication_year": 2026,
      "doi": "10.1038/s41598-026-01420-9",
      "abstract": "مقایسه همبستگی امتیازدهی چهارمعیاره (نوآوری، روش‌شناسی، وضوح، ارتباط) میان داوران دانشگاهی و مدل‌های کمکی در کنفرانس‌های مهندسی کامپیوتر.",
      "keywords": "داوری علمی، ارزیابی چهارمعیاره، هوش مصنوعی",
      "source_url": "https://www.nature.com/articles/s41598-026-01420-9",
      "pdf_file": "articles/1679091c-5a88-4faf-86b7-5500a1b2c306.pdf",
      "created_at": "2026-10-12T10:30:00Z",
      "title_normalized": "ارزیابی چندمعیاره کیفیت مقالات علمی با مدل های زبانی کوچک و داوری انسانی",
      "doi_normalized": "10.1038/s41598-026-01420-9"
    },
    {
      "id": 7,
      "owner_id": 1,
      "category_id": 2,
      "title": "طراحی رابط‌های کاربری شیشه‌ای و واکنش‌گرا با CSS3 مدرن بدون سربار فریم‌ورک",
      "authors": "سهیل امینی، مریم شجاعی",
      "publication_year": 2025,
      "doi": null,
      "abstract": "بررسی کارایی و دسترس‌پذیری پیاده‌سازی سیستم‌های طراحی RTL، متغیرهای CSS، Grid و Micro-interactions در وب‌اپلیکیشن‌های خالص HTML5/CSS3/Vanilla JS.",
      "keywords": "CSS3، Glassmorphism، طراحی واکنش‌گرا، Vanilla JS",
      "source_url": "https://web.dev/articles/css-architecture-modern",
      "pdf_file": null,
      "created_at": "2026-10-15T16:00:00Z",
      "title_normalized": "طراحی رابط های کاربری شیشه ای و واکنش گرا با css3 مدرن بدون سربار فریم ورک",
      "doi_normalized": null
    },
    {
      "id": 8,
      "owner_id": 1,
      "category_id": 3,
      "title": "تحلیل مکانیزم‌های نشست امن، CSRF و ابطال آنی دسترسی کاربران غیرفعال",
      "authors": "کامران یوسفی",
      "publication_year": 2024,
      "doi": "10.1109/SP.2024.00084",
      "abstract": "ارائه معماری Middleware برای باطل‌سازی فوری نشست کاربران غیرفعال‌شده در کنار تفکیک پاسخ‌های HTML و JSON در درخواست‌های ناهمگام Fetch API.",
      "keywords": "CSRF، امنیت نشست، Middleware، Fetch API",
      "source_url": "https://ieeexplore.ieee.org/document/10550084",
      "pdf_file": "articles/8f14e45f-ceea-467a-8a36-6600a1b2c308.pdf",
      "created_at": "2026-10-18T12:15:00Z",
      "title_normalized": "تحلیل مکانیزم های نشست امن csrf و ابطال آنی دسترسی کاربران غیرفعال",
      "doi_normalized": "10.1109/sp.2024.00084"
    },
    {
      "id": 9,
      "owner_id": 1,
      "category_id": 4,
      "title": "خلاصه‌سازی استخراجی و انتزاعی مقالات فنی با حفظ ارجاعات درون‌متنی",
      "authors": "آزاده قاسمی، داود حیدری",
      "publication_year": 2025,
      "doi": "10.18653/v1/2025.acl-long.412",
      "abstract": "روش ترکیبی برای تولید خلاصه‌های ساختاریافته از مقالات مهندسی به‌گونه‌ای که نقل‌قول‌ها و شماره صفحات کلیدی بدون تحریف حفظ شوند.",
      "keywords": "خلاصه‌سازی، ACL، پردازش زبان طبیعی",
      "source_url": "https://aclanthology.org/2025.acl-long.412/",
      "pdf_file": null,
      "created_at": "2026-10-20T09:50:00Z",
      "title_normalized": "خلاصه سازی استخراجی و انتزاعی مقالات فنی با حفظ ارجاعات درون متنی",
      "doi_normalized": "10.18653/v1/2025.acl-long.412"
    },
    {
      "id": 10,
      "owner_id": 1,
      "category_id": 5,
      "title": "مدیریت پایدار فایل‌های یتیم در سیستم‌های ذخیره‌سازی هیبریدی با الگوی Claim",
      "authors": "پویا منصوری، رضا تقوی",
      "publication_year": 2025,
      "doi": null,
      "abstract": "طراحی صف پایدار دیتابیسی با SKIP LOCKED و جداسازی قفل پایگاه داده از عملیات I/O دیسک برای پاک‌سازی ایمن فایل‌های باقی‌مانده پس از Rollback.",
      "keywords": "SKIP LOCKED، فایل‌های یتیم، تراکنش پایگاه داده",
      "source_url": null,
      "pdf_file": "articles/d3d94468-02a4-4259-b55d-7700a1b2c310.pdf",
      "created_at": "2026-10-22T17:40:00Z",
      "title_normalized": "مدیریت پایدار فایل های یتیم در سیستم های ذخیره سازی هیبریدی با الگوی claim",
      "doi_normalized": null
    },
    {
      "id": 11,
      "owner_id": 1,
      "category_id": 7,
      "title": "چارچوب مرور نظام‌مند پیشینه پژوهش در پایان‌نامه‌های مهندسی کامپیوتر",
      "authors": "دکتر حمیدرضا صفایی",
      "publication_year": 2022,
      "doi": "10.1016/j.infsof.2022.106910",
      "abstract": "راهنمای عملی برای دسته‌بندی مقالات، ثبت تاریخچه مطالعه، نگارش یادداشت‌های انتقادی و سنتز یافته‌ها در پژوهش‌های تحصیلات تکمیلی.",
      "keywords": "مرور نظام‌مند، روش‌شناسی پژوهش، مدیریت منابع",
      "source_url": "https://www.sciencedirect.com/science/article/pii/S0950584922000805",
      "pdf_file": null,
      "created_at": "2026-10-25T14:00:00Z",
      "title_normalized": "چارچوب مرور نظام مند پیشینه پژوهش در پایان نامه های مهندسی کامپیوتر",
      "doi_normalized": "10.1016/j.infsof.2022.106910"
    },
    {
      "id": 12,
      "owner_id": 2,
      "category_id": 1,
      "title": "شبکه‌های عصبی گراف برای کشف ارتباطات استنادی در پایگاه‌های علمی",
      "authors": "دکتر سارا محمدی، کیمیا افشار",
      "publication_year": 2025,
      "doi": "10.1109/TKDE.2025.3391044",
      "abstract": "استفاده از Graph Attention Networks جهت پیشنهاد مقالات مرتبط و شناسایی خوشه‌های موضوعی نوظهور در آرشیوهای پژوهشی دانشگاهی.",
      "keywords": "شبکه عصبی گراف، GAT، تحلیل استنادی",
      "source_url": "https://ieeexplore.ieee.org/document/10691044",
      "pdf_file": "articles/c20ad4d7-6fe9-4759-aa27-8800a1b2c312.pdf",
      "created_at": "2026-10-27T08:10:00Z",
      "title_normalized": "شبکه های عصبی گراف برای کشف ارتباطات استنادی در پایگاه های علمی",
      "doi_normalized": "10.1109/tkde.2025.3391044"
    },
    {
      "id": 13,
      "owner_id": 2,
      "category_id": 4,
      "title": "بنچمارک ارزیابی مدل‌های استخراج کلیدواژه از مقالات علمی دوزبانه",
      "authors": "دکتر سارا محمدی",
      "publication_year": 2024,
      "doi": "10.1016/j.ipm.2024.103640",
      "abstract": "معرفی مجموعه داده و معیارهای سنجش دقت استخراج کلیدواژه‌های تخصصی در مقالات فارسی-انگلیسی حوزه علوم کامپیوتر.",
      "keywords": "استخراج کلیدواژه، دوزبانه، NLP",
      "source_url": "https://www.sciencedirect.com/science/article/pii/S030645732400012X",
      "pdf_file": null,
      "created_at": "2026-10-29T11:00:00Z",
      "title_normalized": "بنچمارک ارزیابی مدل های استخراج کلیدواژه از مقالات علمی دوزبانه",
      "doi_normalized": "10.1016/j.ipm.2024.103640"
    },
    {
      "id": 14,
      "owner_id": 6,
      "category_id": 2,
      "title": "اصول طراحی قراردادهای JSON پایدار در سامانه‌های وب چندفازی",
      "authors": "دکتر علی تهرانی",
      "publication_year": 2023,
      "doi": "10.1145/3580305.3599110",
      "abstract": "بررسی نقش تثبیت اسکیماهای JSON پیش از پیاده‌سازی بک‌اند در کاهش خطاهای یکپارچه‌سازی میان تیم‌های فرانت‌اند و بک‌اند.",
      "keywords": "JSON Contract، مهندسی وب، معماری نرم‌افزار",
      "source_url": "https://dl.acm.org/doi/10.1145/3580305.3599110",
      "pdf_file": "articles/aab32389-22bc-425a-af60-9900a1b2c314.pdf",
      "created_at": "2026-09-15T10:00:00Z",
      "title_normalized": "اصول طراحی قراردادهای json پایدار در سامانه های وب چندفازی",
      "doi_normalized": "10.1145/3580305.3599110"
    }
  ],
  "reading_records": [
    {
      "id": 1,
      "user_id": 1,
      "article_id": 1,
      "status": "completed",
      "added_at": "2026-10-01T09:00:00Z",
      "started_at": "2026-10-02T10:00:00Z",
      "finished_at": "2026-10-06T16:00:00Z"
    },
    {
      "id": 2,
      "user_id": 1,
      "article_id": 2,
      "status": "completed",
      "added_at": "2026-10-03T11:20:00Z",
      "started_at": "2026-10-04T09:00:00Z",
      "finished_at": "2026-10-07T09:00:00Z"
    },
    {
      "id": 3,
      "user_id": 1,
      "article_id": 3,
      "status": "reading",
      "added_at": "2026-10-05T15:10:00Z",
      "started_at": "2026-10-08T12:00:00Z",
      "finished_at": null
    },
    {
      "id": 4,
      "user_id": 1,
      "article_id": 4,
      "status": "completed",
      "added_at": "2026-10-08T08:45:00Z",
      "started_at": "2026-10-09T08:00:00Z",
      "finished_at": "2026-10-11T20:00:00Z"
    },
    {
      "id": 5,
      "user_id": 1,
      "article_id": 5,
      "status": "reading",
      "added_at": "2026-10-10T13:00:00Z",
      "started_at": "2026-10-14T10:00:00Z",
      "finished_at": null
    },
    {
      "id": 6,
      "user_id": 1,
      "article_id": 6,
      "status": "queued",
      "added_at": "2026-10-12T10:30:00Z",
      "started_at": null,
      "finished_at": null
    },
    {
      "id": 7,
      "user_id": 1,
      "article_id": 7,
      "status": "completed",
      "added_at": "2026-10-15T16:00:00Z",
      "started_at": "2026-10-16T09:00:00Z",
      "finished_at": "2026-10-18T09:00:00Z"
    },
    {
      "id": 8,
      "user_id": 1,
      "article_id": 8,
      "status": "queued",
      "added_at": "2026-10-18T12:15:00Z",
      "started_at": null,
      "finished_at": null
    },
    {
      "id": 9,
      "user_id": 1,
      "article_id": 9,
      "status": "reading",
      "added_at": "2026-10-20T09:50:00Z",
      "started_at": "2026-10-23T14:00:00Z",
      "finished_at": null
    },
    {
      "id": 10,
      "user_id": 1,
      "article_id": 10,
      "status": "queued",
      "added_at": "2026-10-22T17:40:00Z",
      "started_at": null,
      "finished_at": null
    },
    {
      "id": 11,
      "user_id": 1,
      "article_id": 11,
      "status": "completed",
      "added_at": "2026-10-25T14:00:00Z",
      "started_at": "2026-10-26T08:00:00Z",
      "finished_at": "2026-10-28T08:00:00Z"
    },
    {
      "id": 12,
      "user_id": 1,
      "article_id": 12,
      "status": "reading",
      "added_at": "2026-10-28T10:00:00Z",
      "started_at": "2026-10-29T11:00:00Z",
      "finished_at": null
    },
    {
      "id": 13,
      "user_id": 2,
      "article_id": 12,
      "status": "completed",
      "added_at": "2026-10-27T08:10:00Z",
      "started_at": "2026-10-27T09:00:00Z",
      "finished_at": "2026-10-30T09:00:00Z"
    },
    {
      "id": 14,
      "user_id": 2,
      "article_id": 13,
      "status": "reading",
      "added_at": "2026-10-29T11:00:00Z",
      "started_at": "2026-10-30T10:00:00Z",
      "finished_at": null
    },
    {
      "id": 15,
      "user_id": 2,
      "article_id": 1,
      "status": "reading",
      "added_at": "2026-10-03T09:00:00Z",
      "started_at": "2026-10-04T15:00:00Z",
      "finished_at": null
    },
    {
      "id": 16,
      "user_id": 3,
      "article_id": 1,
      "status": "completed",
      "added_at": "2026-10-04T10:00:00Z",
      "started_at": "2026-10-05T10:00:00Z",
      "finished_at": "2026-10-08T10:00:00Z"
    },
    {
      "id": 17,
      "user_id": 6,
      "article_id": 14,
      "status": "completed",
      "added_at": "2026-09-15T10:00:00Z",
      "started_at": "2026-09-16T10:00:00Z",
      "finished_at": "2026-09-19T10:00:00Z"
    }
  ],
  "article_shares": [
    {
      "id": 1,
      "article_id": 1,
      "recipient_id": 2,
      "permission_level": "view_feedback",
      "is_active": true,
      "shared_at": "2026-10-02T14:00:00Z",
      "revoked_at": null
    },
    {
      "id": 2,
      "article_id": 1,
      "recipient_id": 3,
      "permission_level": "view_only",
      "is_active": true,
      "shared_at": "2026-10-03T11:00:00Z",
      "revoked_at": null
    },
    {
      "id": 3,
      "article_id": 1,
      "recipient_id": 4,
      "permission_level": "view_feedback",
      "is_active": true,
      "shared_at": "2026-10-10T09:00:00Z",
      "revoked_at": null
    },
    {
      "id": 4,
      "article_id": 2,
      "recipient_id": 2,
      "permission_level": "view_feedback",
      "is_active": true,
      "shared_at": "2026-10-05T10:00:00Z",
      "revoked_at": null
    },
    {
      "id": 5,
      "article_id": 2,
      "recipient_id": 3,
      "permission_level": "view_feedback",
      "is_active": false,
      "shared_at": "2026-10-04T08:00:00Z",
      "revoked_at": "2026-10-12T16:30:00Z"
    },
    {
      "id": 6,
      "article_id": 12,
      "recipient_id": 1,
      "permission_level": "view_feedback",
      "is_active": true,
      "shared_at": "2026-10-27T12:00:00Z",
      "revoked_at": null
    },
    {
      "id": 7,
      "article_id": 13,
      "recipient_id": 1,
      "permission_level": "view_only",
      "is_active": true,
      "shared_at": "2026-10-30T09:00:00Z",
      "revoked_at": null
    },
    {
      "id": 8,
      "article_id": 14,
      "recipient_id": 1,
      "permission_level": "view_feedback",
      "is_active": false,
      "shared_at": "2026-09-20T10:00:00Z",
      "revoked_at": "2026-10-01T08:00:00Z"
    }
  ],
  "summaries": [
    {
      "id": 1,
      "author_id": 1,
      "article_id": 1,
      "content": "این مقاله با ترکیب پنجره محلی و توکن‌های سراسری (Global Anchor Tokens) پیچیدگی زمانی توجه را از O(n^2) به O(n log n) کاهش می‌دهد. در آزمایش روی دیتاست arXiv و PubMed امتیاز ROUGE-L به ۴۴.۲ رسید و مصرف VRAM کارت گرافیک به شکل محسوسی کمتر شد.",
      "is_shared_with_recipients": true,
      "updated_at": "2026-10-06T16:30:00Z"
    },
    {
      "id": 2,
      "author_id": 2,
      "article_id": 1,
      "content": "خلاصه شخصی سارا: ایده لایه ادغام سلسله‌مراتبی برای پایان‌نامه دانشجویان بسیار کاربردی است؛ باید بخش ۳.۲ مربوط به پیچیدگی حافظه را در جلسه سمینار بررسی کنیم.",
      "is_shared_with_recipients": false,
      "updated_at": "2026-10-07T11:00:00Z"
    },
    {
      "id": 3,
      "author_id": 1,
      "article_id": 2,
      "content": "نکته کلیدی مقاله: مسدودسازی save مستقیم مدل و الزام عبور تمام عملیات ایجاد و ویرایش از سرویس متمرکز همراه با قفل ردیفی روی رکورد مالک، جلوی ایجاد مقالات تکراری در درخواست‌های موازی را می‌گیرد.",
      "is_shared_with_recipients": false,
      "updated_at": "2026-10-07T10:15:00Z"
    },
    {
      "id": 4,
      "author_id": 3,
      "article_id": 2,
      "content": "خلاصه اختصاصی رضا پیش از لغو اشتراک: مقایسه کارایی قفل ردیفی PostgreSQL در مقایسه با SQLite نشان داد در بیش از ۱۰ درخواست هم‌زمان، SQLite با خطای database is locked مواجه می‌شود.",
      "is_shared_with_recipients": false,
      "updated_at": "2026-10-09T14:20:00Z"
    },
    {
      "id": 5,
      "author_id": 1,
      "article_id": 14,
      "content": "خلاصه شخصی عرشیا از مقاله قراردادهای JSON: قفل کردن ساختار JSON و Enumها در فاز دوم، هزینه‌ی بازنویسی فرانت‌اند در زمان اتصال به Django JsonResponse را تقریباً به صفر می‌رساند.",
      "is_shared_with_recipients": false,
      "updated_at": "2026-09-25T18:00:00Z"
    }
  ],
  "summary_attachments": [
    {
      "id": 1,
      "summary_id": 1,
      "file_path": "attachments/a1b2c3d4-1111-4aaa-8bbb-000000000001.png",
      "original_filename": "transformer_architecture_diagram.png",
      "mime_type": "image/png",
      "file_size": 428600,
      "uploaded_at": "2026-10-06T16:35:00Z"
    },
    {
      "id": 2,
      "summary_id": 1,
      "file_path": "attachments/a1b2c3d4-2222-4aaa-8bbb-000000000002.pdf",
      "original_filename": "benchmark_tables_notes.pdf",
      "mime_type": "application/pdf",
      "file_size": 1245000,
      "uploaded_at": "2026-10-06T16:40:00Z"
    },
    {
      "id": 3,
      "summary_id": 5,
      "file_path": "attachments/a1b2c3d4-3333-4aaa-8bbb-000000000003.txt",
      "original_filename": "json_schema_checklist.txt",
      "mime_type": "text/plain",
      "file_size": 18420,
      "uploaded_at": "2026-09-25T18:10:00Z"
    }
  ],
  "personal_notes": [
    {
      "id": 1,
      "author_id": 1,
      "article_id": 1,
      "content": "یادداشت شخصی: نمودار صفحه ۷ را برای فصل دوم گزارش پروژه استناد دهم؛ مقایسه با Longformer بسیار روشن است.",
      "created_at": "2026-10-04T19:00:00Z",
      "updated_at": "2026-10-04T19:00:00Z"
    },
    {
      "id": 2,
      "author_id": 1,
      "article_id": 2,
      "content": "حتماً در پیاده‌سازی فاز ۳ جنگو، کلاس ActiveUserCheckMiddleware را دقیقاً بعد از AuthenticationMiddleware قرار دهم.",
      "created_at": "2026-10-06T21:15:00Z",
      "updated_at": "2026-10-06T21:15:00Z"
    },
    {
      "id": 3,
      "author_id": 1,
      "article_id": 14,
      "content": "یادداشت پیش از لغو اشتراک: تمام فیلدهای تاریخ باید ISO 8601 با پسوند Z باشند.",
      "created_at": "2026-09-24T12:00:00Z",
      "updated_at": "2026-09-24T12:00:00Z"
    },
    {
      "id": 4,
      "author_id": 3,
      "article_id": 2,
      "content": "یادداشت خصوصی رضا روی مقاله ۲ (حفظ‌شده در سوابق شخصی پس از لغو اشتراک).",
      "created_at": "2026-10-08T17:00:00Z",
      "updated_at": "2026-10-08T17:00:00Z"
    }
  ],
  "comments": [
    {
      "id": 1,
      "author_id": 2,
      "article_id": 1,
      "content": "ارزیابی پیچیدگی حافظه در این بخش بسیار دقیق است، اما بهتر بود مقایسه با FlashAttention-2 نیز در جدول نتایج اضافه می‌شد.",
      "section_title": "روش‌شناسی و تحلیل پیچیدگی",
      "page_number": 5,
      "quoted_text": "مصرف حافظه در طول دنباله ۱۶۳۸۴ به میزان ۶۲ درصد نسبت به توجه کامل کاهش می‌یابد.",
      "is_edited": true,
      "created_at": "2026-10-07T11:30:00Z"
    },
    {
      "id": 2,
      "author_id": 1,
      "article_id": 1,
      "content": "موافقم دکتر محمدی؛ در بخش پیوست مقاله اشاره کوتاه به FlashAttention شده ولی بنچمارک مستقیم روی GPUهای میان‌رده انجام نشده است.",
      "section_title": null,
      "page_number": null,
      "quoted_text": null,
      "is_edited": false,
      "created_at": "2026-10-07T14:05:00Z"
    },
    {
      "id": 3,
      "author_id": 3,
      "article_id": 2,
      "content": "مثال تراکنش اتمی برای جلوگیری از ثبت تکراری بسیار کاربردی بود و در پیاده‌سازی واقعی دقیقاً همین الگو پاسخ‌گو است.",
      "section_title": "کنترل هم‌زمانی در لایه سرویس",
      "page_number": 8,
      "quoted_text": "User.objects.select_for_update().get(pk=owner_id)",
      "is_edited": false,
      "created_at": "2026-10-08T15:40:00Z"
    },
    {
      "id": 4,
      "author_id": 1,
      "article_id": 12,
      "content": "ساختار گراف استنادی پیشنهادی برای شناسایی مقالات کلیدی بسیار هوشمندانه است.",
      "section_title": "معماری GAT",
      "page_number": 4,
      "quoted_text": null,
      "is_edited": false,
      "created_at": "2026-10-29T13:20:00Z"
    }
  ],
  "review_ratings": [
    {
      "id": 1,
      "author_id": 1,
      "article_id": 1,
      "novelty": 5,
      "methodology": 4,
      "clarity": 5,
      "relevance": 5,
      "comment_text": "مقاله‌ای بسیار منسجم با نتایج تجربی قابل تکرار و کد منبع تمیز.",
      "updated_at": "2026-10-06T17:00:00Z"
    },
    {
      "id": 2,
      "author_id": 2,
      "article_id": 1,
      "novelty": 4,
      "methodology": 5,
      "clarity": 4,
      "relevance": 5,
      "comment_text": "روش‌شناسی قوی است؛ فقط بخش مقایسه با روش‌های جدیدتر می‌تواند کامل‌تر باشد.",
      "updated_at": "2026-10-07T11:45:00Z"
    },
    {
      "id": 3,
      "author_id": 3,
      "article_id": 2,
      "novelty": 4,
      "methodology": 5,
      "clarity": 5,
      "relevance": 4,
      "comment_text": "ارزیابی ثبت‌شده پیش از لغو اشتراک (مطابق BR-32 در میانگین حفظ می‌شود).",
      "updated_at": "2026-10-08T16:00:00Z"
    },
    {
      "id": 4,
      "author_id": 1,
      "article_id": 12,
      "novelty": 5,
      "methodology": 4,
      "clarity": 4,
      "relevance": 5,
      "comment_text": "نوآوری بالا در مدل‌سازی گراف استنادی مقالات دانشگاهی.",
      "updated_at": "2026-10-29T13:30:00Z"
    }
  ],
  "orphaned_file_queue": [
    {
      "id": 1,
      "file_path": "articles/00000000-dead-4bee-8000-000000000001.pdf",
      "reason": "ARTICLE_DELETE_OSERROR",
      "status": "RESOLVED",
      "retry_count": 1,
      "max_retries": 5,
      "next_retry_at": "2026-10-15T10:10:00Z",
      "locked_at": "2026-10-15T10:10:05Z",
      "last_error": null,
      "created_at": "2026-10-15T10:00:00Z"
    },
    {
      "id": 2,
      "file_path": "attachments/00000000-dead-4bee-8000-000000000002.png",
      "reason": "UPLOAD_ROLLBACK",
      "status": "PENDING",
      "retry_count": 0,
      "max_retries": 5,
      "next_retry_at": "2026-12-09T19:00:00Z",
      "locked_at": null,
      "last_error": "PermissionError: simulated file lock",
      "created_at": "2026-12-09T18:50:00Z"
    }
  ]
};
