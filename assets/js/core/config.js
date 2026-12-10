/**
 * PajouheshNegar (پژوهش‌نگار) — Locked Constants & Phase 1 Contract Rules
 * No frameworks; Vanilla JS (ES6+) ready for Django MVT + Fetch API integration.
 */
window.PN_CONFIG = {
  SCHEMA_VERSION: '1.0.0',
  STORAGE_KEY: 'pajouheshnegar_phase2_state_v1',
  CORRUPT_BACKUP_KEY: 'pajouheshnegar_phase2_corrupt_backup_v1',
  DEMO_VERIFIER_PREFIX: 'demo_client_only_v1$',
  SESSION_KEY: 'pajouheshnegar_phase2_session_v1',
  THEME_KEY: 'pajouheshnegar_theme_v1',
  PAGE_SIZE: 10, // NFR: 10 records per page
  CURRENT_YEAR: new Date().getFullYear(),
  MIN_PUBLICATION_YEAR: 1900,
  LIMITS: {
    TITLE_MAX: 300,
    AUTHORS_MAX: 500,
    DOI_MAX: 150,
    KEYWORDS_MAX: 300,
    SOURCE_URL_MAX: 500,
    PDF_MAX_BYTES: 10 * 1024 * 1024, // BR-09: 10 MB
    SUMMARY_MAX: 5000,               // BR-27
    NOTE_MAX: 2000,                  // BR-27
    COMMENT_MAX: 2000,               // BR-29
    SECTION_TITLE_MAX: 100,          // BR-29
    QUOTED_TEXT_MAX: 300,            // BR-29
    RATING_COMMENT_MAX: 1000,        // BR-31
    MAX_ATTACHMENTS: 3,              // BR-28
    ATTACHMENT_MAX_BYTES: 5 * 1024 * 1024, // BR-28: 5 MB
    ALLOWED_ATTACHMENT_EXT: ['.pdf', '.png', '.jpg', '.jpeg', '.docx', '.txt'],
    ALLOWED_ATTACHMENT_MIME: [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ],
  },
  ENUMS: {
    ROLES: ['researcher', 'admin'],
    READING_STATUS: ['queued', 'reading', 'completed'],
    SHARE_PERMISSIONS: ['view_only', 'view_feedback'],
    ORPHAN_STATUS: ['PENDING', 'PROCESSING', 'RESOLVED', 'FAILED_PERMANENT'],
  },
  LABELS: {
    ROLE: {
      researcher: 'پژوهشگر',
      admin: 'مدیر سیستم (ادمین)',
      guest: 'مهمان',
    },
    READING_STATUS: {
      queued: 'در صف مطالعه',
      reading: 'در حال مطالعه',
      completed: 'تکمیل‌شده',
    },
    SHARE_PERMISSION: {
      view_only: 'فقط مشاهده',
      view_feedback: 'مشاهده و ثبت بازخورد',
    },
  },
  DATA_TABLES: [
    'users',
    'categories',
    'articles',
    'reading_records',
    'article_shares',
    'summaries',
    'summary_attachments',
    'personal_notes',
    'comments',
    'review_ratings',
    'orphaned_file_queue',
  ],
};
