/**
 * Automated Validator for PajouheshNegar Phase 2 JSON Data Contract & HTML Links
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

let errors = [];
const db = {};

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

  // 1. Users enums & uniqueness
  const seenU = new Set();
  const seenE = new Set();
  for (const u of db.users) {
    if (!['researcher', 'admin'].includes(u.role)) errors.push(`Invalid user.role on #${u.id}: ${u.role}`);
    const lu = u.username.toLowerCase();
    const le = u.email.toLowerCase();
    if (seenU.has(lu)) errors.push(`Duplicate username: ${u.username}`);
    if (seenE.has(le)) errors.push(`Duplicate email: ${u.email}`);
    seenU.add(lu);
    seenE.add(le);
  }

  // 2. Articles FK & BR-07/BR-08 checks
  const seenOwnerDoi = new Set();
  const seenOwnerTitleYear = new Set();
  for (const a of db.articles) {
    if (!userIds.has(a.owner_id)) errors.push(`Article #${a.id} invalid owner_id ${a.owner_id}`);
    if (!catIds.has(a.category_id)) errors.push(`Article #${a.id} invalid category_id ${a.category_id}`);
    if (!a.pdf_file && !a.source_url) errors.push(`Article #${a.id} violates BR-07 (both pdf_file and source_url null)`);
    if (a.publication_year < 1900) errors.push(`Article #${a.id} invalid publication_year ${a.publication_year}`);
    if (a.doi_normalized) {
      const k = `${a.owner_id}|${a.doi_normalized}`;
      if (seenOwnerDoi.has(k)) errors.push(`Article #${a.id} duplicate owner+doi_normalized`);
      seenOwnerDoi.add(k);
    }
    const kt = `${a.owner_id}|${a.title_normalized}|${a.publication_year}`;
    if (seenOwnerTitleYear.has(kt)) errors.push(`Article #${a.id} duplicate owner+title+year`);
    seenOwnerTitleYear.add(kt);
  }

  // 3. ReadingRecord enums & uniqueness
  const seenRR = new Set();
  for (const r of db.reading_records) {
    if (!userIds.has(r.user_id) || !artIds.has(r.article_id)) errors.push(`ReadingRecord #${r.id} invalid FK`);
    if (!['queued', 'reading', 'completed'].includes(r.status)) errors.push(`ReadingRecord #${r.id} invalid status ${r.status}`);
    const k = `${r.user_id}|${r.article_id}`;
    if (seenRR.has(k)) errors.push(`Duplicate ReadingRecord ${k}`);
    seenRR.add(k);
  }

  // 4. ArticleShare enums & partial uniqueness
  const seenActiveShare = new Set();
  for (const s of db.article_shares) {
    if (!artIds.has(s.article_id) || !userIds.has(s.recipient_id)) errors.push(`ArticleShare #${s.id} invalid FK`);
    if (!['view_only', 'view_feedback'].includes(s.permission_level)) errors.push(`ArticleShare #${s.id} invalid permission`);
    if (s.is_active) {
      const k = `${s.article_id}|${s.recipient_id}`;
      if (seenActiveShare.has(k)) errors.push(`Duplicate active share ${k}`);
      seenActiveShare.add(k);
    }
  }

  // 5. SummaryAttachment max 3 & <= 5MB
  const attCounts = new Map();
  for (const att of db.summary_attachments) {
    if (!sumIds.has(att.summary_id)) errors.push(`Attachment #${att.id} invalid summary_id`);
    if (att.file_size > 5 * 1024 * 1024) errors.push(`Attachment #${att.id} exceeds 5MB`);
    attCounts.set(att.summary_id, (attCounts.get(att.summary_id) || 0) + 1);
  }
  for (const [sid, cnt] of attCounts.entries()) {
    if (cnt > 3) errors.push(`Summary #${sid} has ${cnt} attachments (>3)`);
  }

  // 6. ReviewRating 1..5 & uniqueness
  const seenRat = new Set();
  for (const rr of db.review_ratings) {
    if (!userIds.has(rr.author_id) || !artIds.has(rr.article_id)) errors.push(`ReviewRating #${rr.id} invalid FK`);
    for (const k of ['novelty', 'methodology', 'clarity', 'relevance']) {
      if (!Number.isInteger(rr[k]) || rr[k] < 1 || rr[k] > 5) errors.push(`ReviewRating #${rr.id} invalid ${k}`);
    }
    const uk = `${rr.author_id}|${rr.article_id}`;
    if (seenRat.has(uk)) errors.push(`Duplicate ReviewRating ${uk}`);
    seenRat.add(uk);
  }

  // 7. OrphanedFileQueue enum
  for (const o of db.orphaned_file_queue) {
    if (!['PENDING', 'PROCESSING', 'RESOLVED', 'FAILED_PERMANENT'].includes(o.status)) {
      errors.push(`OrphanedFileQueue #${o.id} invalid status ${o.status}`);
    }
  }
}

// 8. Check all 17 HTML files exist & relative asset paths resolve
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
  console.log(`✅ ALL 11 JSON TABLES, CONSTRAINTS, AND ${EXPECTED_HTML.length} HTML PAGES VALIDATED SUCCESSFULLY!`);
  console.log('Record counts:', Object.fromEntries(TABLES.map((t) => [t, db[t].length])));
}
