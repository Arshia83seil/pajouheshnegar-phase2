/**
 * Comprehensive Automated Contract & UI Validator for PajouheshNegar Phase 2
 * Checks all 11 JSON tables (15 integrity dimensions) + all 19 HTML pages.
 * Run via: node scripts/validate_contract.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dataDir = path.join(root, 'data');

const TABLES = [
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
];

const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;
const errors = [];
const db = {};

function checkIso(val, label, nullable = false) {
  if (val === null || val === undefined) {
    if (!nullable) errors.push(`${label} must be a non-null ISO 8601 date`);
    return;
  }
  if (typeof val !== 'string' || !ISO_RE.test(val) || Number.isNaN(Date.parse(val))) {
    errors.push(`${label} invalid ISO 8601 date: ${val}`);
  }
}

for (const t of TABLES) {
  const fp = path.join(dataDir, `${t}.json`);
  if (!fs.existsSync(fp)) {
    errors.push(`Missing data file: data/${t}.json`);
    continue;
  }
  try {
    db[t] = JSON.parse(fs.readFileSync(fp, 'utf8'));
    if (!Array.isArray(db[t])) errors.push(`data/${t}.json must be a JSON array`);
  } catch (e) {
    errors.push(`Invalid JSON in data/${t}.json: ${e.message}`);
  }
}

if (errors.length === 0) {
  const userIds = new Set(db.users.map((u) => u.id));
  const catIds = new Set(db.categories.map((c) => c.id));
  const artIds = new Set(db.articles.map((a) => a.id));
  const sumIds = new Set(db.summaries.map((s) => s.id));

  // 1. Users: required fields, types, enums, uniqueness, dates
  const seenU = new Set();
  const seenE = new Set();
  for (const u of db.users) {
    if (!Number.isInteger(u.id)) errors.push(`User invalid id: ${u.id}`);
    if (typeof u.username !== 'string' || u.username.length < 3) errors.push(`User #${u.id} invalid username`);
    if (typeof u.email !== 'string' || !u.email.includes('@')) errors.push(`User #${u.id} invalid email`);
    if (typeof u.display_name !== 'string' || !u.display_name.trim()) errors.push(`User #${u.id} empty display_name`);
    if (typeof u.is_active !== 'boolean') errors.push(`User #${u.id} is_active must be boolean`);
    if (!['researcher', 'admin'].includes(u.role)) errors.push(`Invalid user.role on #${u.id}: ${u.role}`);
    checkIso(u.date_joined, `User #${u.id}.date_joined`, false);
    const lu = u.username.toLowerCase();
    const le = u.email.toLowerCase();
    if (seenU.has(lu)) errors.push(`Duplicate username: ${u.username}`);
    if (seenE.has(le)) errors.push(`Duplicate email: ${u.email}`);
    seenU.add(lu);
    seenE.add(le);
  }

  // 2. Categories: uniqueness & required fields
  const seenCatName = new Set();
  for (const c of db.categories) {
    if (!c.name || typeof c.is_active !== 'boolean') errors.push(`Category #${c.id} missing name/is_active`);
    checkIso(c.created_at, `Category #${c.id}.created_at`, false);
    if (seenCatName.has(c.name.toLowerCase())) errors.push(`Duplicate category name: ${c.name}`);
    seenCatName.add(c.name.toLowerCase());
  }

  // 3. Articles: FKs, BR-07, BR-08, year, dates
  const seenOwnerDoi = new Set();
  const seenOwnerTitleYear = new Set();
  for (const a of db.articles) {
    if (!userIds.has(a.owner_id)) errors.push(`Article #${a.id} invalid owner_id ${a.owner_id}`);
    if (!catIds.has(a.category_id)) errors.push(`Article #${a.id} invalid category_id ${a.category_id}`);
    if (!a.pdf_file && !a.source_url) errors.push(`Article #${a.id} violates BR-07 (both pdf_file and source_url null)`);
    if (!Number.isInteger(a.publication_year) || a.publication_year < 1900) errors.push(`Article #${a.id} invalid publication_year ${a.publication_year}`);
    checkIso(a.created_at, `Article #${a.id}.created_at`, false);
    if (a.doi_normalized) {
      const k = `${a.owner_id}|${a.doi_normalized}`;
      if (seenOwnerDoi.has(k)) errors.push(`Article #${a.id} duplicate owner+doi_normalized`);
      seenOwnerDoi.add(k);
    }
    const kt = `${a.owner_id}|${a.title_normalized}|${a.publication_year}`;
    if (seenOwnerTitleYear.has(kt)) errors.push(`Article #${a.id} duplicate owner+title+year`);
    seenOwnerTitleYear.add(kt);
  }

  // 4. ReadingRecords: FKs, enums, uniqueness, started_at/finished_at consistency (BR-25/26)
  const seenRR = new Set();
  for (const r of db.reading_records) {
    if (!userIds.has(r.user_id) || !artIds.has(r.article_id)) errors.push(`ReadingRecord #${r.id} invalid FK`);
    if (!['queued', 'reading', 'completed'].includes(r.status)) errors.push(`ReadingRecord #${r.id} invalid status ${r.status}`);
    checkIso(r.started_at, `ReadingRecord #${r.id}.started_at`, true);
    checkIso(r.finished_at, `ReadingRecord #${r.id}.finished_at`, true);
    if (r.status === 'reading' && !r.started_at) errors.push(`ReadingRecord #${r.id} reading without started_at`);
    if (r.status === 'completed' && (!r.started_at || !r.finished_at)) errors.push(`ReadingRecord #${r.id} completed without started_at/finished_at`);
    if (r.started_at && r.finished_at && Date.parse(r.finished_at) < Date.parse(r.started_at)) {
      errors.push(`ReadingRecord #${r.id} finished_at earlier than started_at`);
    }
    const k = `${r.user_id}|${r.article_id}`;
    if (seenRR.has(k)) errors.push(`Duplicate ReadingRecord ${k}`);
    seenRR.add(k);
  }

  // 5. ArticleShares: FKs, enums, partial uniqueness, revoked_at consistency
  const seenActiveShare = new Set();
  for (const s of db.article_shares) {
    if (!artIds.has(s.article_id) || !userIds.has(s.recipient_id)) errors.push(`ArticleShare #${s.id} invalid FK`);
    if (!['view_only', 'view_feedback'].includes(s.permission_level)) errors.push(`ArticleShare #${s.id} invalid permission`);
    checkIso(s.shared_at, `ArticleShare #${s.id}.shared_at`, false);
    checkIso(s.revoked_at, `ArticleShare #${s.id}.revoked_at`, true);
    if (s.is_active) {
      const k = `${s.article_id}|${s.recipient_id}`;
      if (seenActiveShare.has(k)) errors.push(`Duplicate active share ${k}`);
      seenActiveShare.add(k);
      if (s.revoked_at !== null) errors.push(`ArticleShare #${s.id} active but has revoked_at`);
    }
  }

  // 6. Summaries: FKs, text length <= 5000 (FR-14)
  for (const s of db.summaries) {
    if (!userIds.has(s.author_id) || !artIds.has(s.article_id)) errors.push(`Summary #${s.id} invalid FK`);
    if (typeof s.content !== 'string' || s.content.length > 5000) errors.push(`Summary #${s.id} exceeds 5000 chars`);
    checkIso(s.updated_at, `Summary #${s.id}.updated_at`, false);
  }

  // 7. SummaryAttachments: max 3 per summary & <= 5MB (FR-15)
  const attCounts = new Map();
  for (const att of db.summary_attachments) {
    if (!sumIds.has(att.summary_id)) errors.push(`Attachment #${att.id} invalid summary_id`);
    if (att.file_size > 5 * 1024 * 1024) errors.push(`Attachment #${att.id} exceeds 5MB`);
    attCounts.set(att.summary_id, (attCounts.get(att.summary_id) || 0) + 1);
  }
  for (const [sid, cnt] of attCounts.entries()) {
    if (cnt > 3) errors.push(`Summary #${sid} has ${cnt} attachments (>3)`);
  }

  // 8. PersonalNotes: FKs, text length <= 2000 (FR-16)
  for (const n of db.personal_notes) {
    if (!userIds.has(n.author_id) || !artIds.has(n.article_id)) errors.push(`PersonalNote #${n.id} invalid FK`);
    if (typeof n.content !== 'string' || n.content.length > 2000) errors.push(`PersonalNote #${n.id} exceeds 2000 chars`);
  }

  // 9. Comments: FKs, text <= 2000, FR-21 anchor constraints
  for (const c of db.comments) {
    if (!userIds.has(c.author_id) || !artIds.has(c.article_id)) errors.push(`Comment #${c.id} invalid FK`);
    if (typeof c.content !== 'string' || c.content.length > 2000) errors.push(`Comment #${c.id} exceeds 2000 chars`);
    if (c.section_title && c.section_title.length > 100) errors.push(`Comment #${c.id} section_title > 100`);
    if (c.page_number !== null && c.page_number !== undefined && (!Number.isInteger(c.page_number) || c.page_number <= 0)) {
      errors.push(`Comment #${c.id} invalid page_number ${c.page_number}`);
    }
    if (c.quoted_text && c.quoted_text.length > 300) errors.push(`Comment #${c.id} quoted_text > 300`);
    checkIso(c.created_at, `Comment #${c.id}.created_at`, false);
  }

  // 10. ReviewRatings: FKs, 1..5 integers, comment_text <= 1000, uniqueness (FR-22)
  const seenRat = new Set();
  for (const rr of db.review_ratings) {
    if (!userIds.has(rr.author_id) || !artIds.has(rr.article_id)) errors.push(`ReviewRating #${rr.id} invalid FK`);
    for (const k of ['novelty', 'methodology', 'clarity', 'relevance']) {
      if (!Number.isInteger(rr[k]) || rr[k] < 1 || rr[k] > 5) errors.push(`ReviewRating #${rr.id} invalid ${k}`);
    }
    if (rr.comment_text && rr.comment_text.length > 1000) errors.push(`ReviewRating #${rr.id} comment_text > 1000`);
    const uk = `${rr.author_id}|${rr.article_id}`;
    if (seenRat.has(uk)) errors.push(`Duplicate ReviewRating ${uk}`);
    seenRat.add(uk);
  }

  // 11. OrphanedFileQueue: enum & fields
  for (const o of db.orphaned_file_queue) {
    if (!['PENDING', 'PROCESSING', 'RESOLVED', 'FAILED_PERMANENT'].includes(o.status)) {
      errors.push(`OrphanedFileQueue #${o.id} invalid status ${o.status}`);
    }
    if (!o.file_path) errors.push(`OrphanedFileQueue #${o.id} missing file_path`);
  }
}

// 12. Check all 19 HTML files exist, asset paths resolve, anti-FOUC present, and zero PRIVATE_MEDIA leaks
const EXPECTED_HTML = [
  'index.html',
  'auth/login.html',
  'auth/register.html',
  'dashboard.html',
  'articles/index.html',
  'articles/create.html',
  'articles/edit.html',
  'articles/detail.html',
  'articles/shares.html',
  'reading-list.html',
  'shared-with-me.html',
  'my-records.html',
  'profile.html',
  'admin-panel/users.html',
  'admin-panel/categories.html',
  'admin-panel/comments.html',
  'admin-panel/reports.html',
  '403.html',
  '404.html',
];

for (const rel of EXPECTED_HTML) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) {
    errors.push(`Missing HTML page: ${rel}`);
    continue;
  }
  const html = fs.readFileSync(full, 'utf8');
  if (!html.includes('pajouheshnegar_theme_v1')) {
    errors.push(`Missing anti-FOUC theme script in ${rel}`);
  }
  if (html.includes('PRIVATE_MEDIA')) {
    errors.push(`Exposed raw PRIVATE_MEDIA string in ${rel}`);
  }
  const dir = path.dirname(full);
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1]);
  for (const r of refs) {
    if (r.startsWith('http://') || r.startsWith('https://') || r.startsWith('#') || r.startsWith('mailto:')) continue;
    const clean = r.split('?')[0].split('#')[0];
    if (!clean) continue;
    const target = path.resolve(dir, clean);
    if (!fs.existsSync(target)) {
      errors.push(`Broken local reference in ${rel}: ${r}`);
    }
  }
}

if (errors.length) {
  console.error('❌ CONTRACT VALIDATION FAILED:');
  errors.forEach((e) => console.error('  -', e));
  process.exit(1);
} else {
  console.log(`✅ ALL 11 JSON TABLES (15 INTEGRITY CHECKS) AND ${EXPECTED_HTML.length} HTML PAGES VALIDATED SUCCESSFULLY!`);
  console.log('Record counts:', Object.fromEntries(TABLES.map((t) => [t, db[t].length])));
}
