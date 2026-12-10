# قرارداد داده‌های JSON سامانه «پژوهش‌نگار» (فاز دوم)

این سند قالب ثابت و قفل‌شده داده‌های JSON را برای هر **۱۱ جدول پایگاه داده** مصوب در فاز اول (بخش ۵-۴ سند `Phase1_402103203_ArshiaSilsipour.pdf`) تعریف می‌کند. در فاز دوم این فایل‌ها در پوشه `data/` نگهداری می‌شوند و از طریق `Fetch API` بارگذاری می‌گردند تا در فاز سوم بدون تغییر ساختار رابط کاربری به خروجی `JsonResponse` جنگو متصل شوند.

## ۱. فهرست ۱۱ جدول قفل‌شده

| شماره | نام فایل JSON | مدل متناظر Django / PostgreSQL | قیود کلیدی و Enumهای قفل‌شده |
|---:|---|---|---|
| ۱ | `data/users.json` | `User` | `role ∈ {researcher, admin}`، یکتایی غیرحساس به حروف `username` و `email` (BR-01) |
| ۲ | `data/categories.json` | `Category` | یکتایی `name`، محافظت در برابر حذف دارای مقاله (`PROTECT`, BR-13) |
| ۳ | `data/articles.json` | `Article` | `CHECK (pdf_file IS NOT NULL OR source_url IS NOT NULL)`، نرمال‌سازی BR-08 روی `title_normalized` و `doi_normalized` |
| ۴ | `data/reading_records.json` | `ReadingRecord` | `status ∈ {queued, reading, completed}`، `UNIQUE(user_id, article_id)`، حفظ `started_at` (BR-26) |
| ۵ | `data/article_shares.json` | `ArticleShare` | `permission_level ∈ {view_only, view_feedback}`، یکتایی جزئی روی `(article_id, recipient_id) WHERE is_active=true` |
| ۶ | `data/summaries.json` | `Summary` | `UNIQUE(author_id, article_id)`، حداکثر ۵۰۰۰ کاراکتر، `is_shared_with_recipients` فقط برای مالک |
| ۷ | `data/summary_attachments.json` | `SummaryAttachment` | حداکثر ۳ پیوست برای هر خلاصه، حداکثر ۵ مگابایت، پسوندهای مجاز: PDF, PNG, JPG/JPEG, DOCX, TXT |
| ۸ | `data/personal_notes.json` | `PersonalNote` | حداکثر ۲۰۰۰ کاراکتر، کاملاً خصوصی برای `author_id` |
| ۹ | `data/comments.json` | `Comment` | ساختار تخت (بدون پاسخ تو در تو)، حداکثر ۲۰۰۰ کاراکتر، فیلدهای اختیاری `section_title`, `page_number`, `quoted_text`، حذف قطعی |
| ۱۰ | `data/review_ratings.json` | `ReviewRating` | `UNIQUE(author_id, article_id)`، ۴ معیار صحیح `1..5` (`novelty`, `methodology`, `clarity`, `relevance`) |
| ۱۱ | `data/orphaned_file_queue.json` | `OrphanedFileQueue` | `status ∈ {PENDING, PROCESSING, RESOLVED, FAILED_PERMANENT}`، `max_retries = 5` |

## ۲. نمونه ساختار یک رکورد از جداول اصلی

### `Article` (`data/articles.json`)
```json
{
  "id": 1,
  "owner_id": 1,
  "category_id": 1,
  "title": "Attention Is All You Need",
  "title_normalized": "attention is all you need",
  "authors": "Ashish Vaswani, Noam Shazeer, Niki Parmar",
  "publication_year": 2017,
  "doi": "10.48550/arXiv.1706.03762",
  "doi_normalized": "10.48550/arxiv.1706.03762",
  "abstract": "...",
  "keywords": "Transformer, Self-Attention, NLP",
  "source_url": "https://arxiv.org/abs/1706.03762",
  "pdf_file": "private_media/articles/art_01_attention.pdf",
  "created_at": "2026-01-10T09:00:00Z"
}
```

### `ReadingRecord` (`data/reading_records.json`)
```json
{
  "id": 1,
  "user_id": 1,
  "article_id": 1,
  "status": "completed",
  "added_at": "2026-01-10T09:00:00Z",
  "started_at": "2026-01-11T10:00:00Z",
  "finished_at": "2026-01-15T16:30:00Z"
}
```

## ۳. نقشه نگاشت به APIهای آینده Django (فاز سوم)
- تمام درخواست‌های تغییردهنده وضعیت در فاز سوم از طریق `fetch()` با هدرهای `X-CSRFToken` و `X-Requested-With: XMLHttpRequest` به ویوهای Django (`JsonResponse`) ارسال می‌شوند.
- کلیدهای JSON در لایه فرانت‌اند (`assets/js/core/store.js`) دقیقاً همنام ستون‌های PostgreSQL در فاز اول هستند؛ بنابراین مهاجرت به بک‌اند تنها نیازمند جایگزینی لایه `store.js` بدون تغییر در صفحات HTML یا فایل‌های CSS است.
