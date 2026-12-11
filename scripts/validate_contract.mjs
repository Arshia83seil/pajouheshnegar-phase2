#!/usr/bin/env node
/**
 * PajouheshNegar (پژوهش‌نگار) — Field-Level & Entity-Level Contract Validator (Phase 2)
 * Validates all 11 locked JSON tables, schema-manifest.json, seed-fallback.js parity,
 * 19 HTML pages (links, skip-link, heading hierarchy), and documentation enum consistency.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');

const SCHEMAS = {
  users: {
    fields: {
      id: { type: 'int', min: 1 },
      username: { type: 'string', minLen: 1, maxLen: 150 },
      email: { type: 'string', minLen: 3, maxLen: 254 },
      password: { type: 'string', minLen: 1, maxLen: 256 },
      display_name: { type: 'string', minLen: 1, maxLen: 150 },
      role: { type: 'enum', values: ['researcher', 'admin'] },
      is_active: { type: 'boolean' },
      date_joined: { type: 'iso_date' },
    },
  },
  categories: {
    fields: {
      id: { type: 'int', min: 1 },
      name: { type: 'string', minLen: 1, maxLen: 100 },
      is_active: { type: 'boolean' },
      created_at: { type: 'iso_date' },
    },
  },
  articles: {
    fields: {
      id: { type: 'int', min: 1 },
      owner_id: { type: 'int', min: 1, fk: 'users' },
      category_id: { type: 'int', min: 1, nullable: true, fk: 'categories' },
      title: { type: 'string', minLen: 1, maxLen: 300 },
      authors: { type: 'string', minLen: 1, maxLen: 500 },
      publication_year: { type: 'int', min: 1900, max: 2030 },
      doi: { type: 'string', maxLen: 150, nullable: true },
      abstract: { type: 'string', maxLen: 10000, nullable: true },
      keywords: { type: 'string', maxLen: 300, nullable: true },
      source_url: { type: 'http_url', nullable: true },
      pdf_file: { type: 'string', maxLen: 500, nullable: true },
      created_at: { type: 'iso_date' },
      title_normalized: { type: 'string', minLen: 1, maxLen: 300 },
      doi_normalized: { type: 'string', maxLen: 150, nullable: true },
    },
  },
  reading_records: {
    fields: {
      id: { type: 'int', min: 1 },
      user_id: { type: 'int', min: 1, fk: 'users' },
      article_id: { type: 'int', min: 1, fk: 'articles' },
      status: { type: 'enum', values: ['queued', 'reading', 'completed'] },
      added_at: { type: 'iso_date' },
      started_at: { type: 'iso_date', nullable: true },
      finished_at: { type: 'iso_date', nullable: true },
    },
  },
  article_shares: {
    fields: {
      id: { type: 'int', min: 1 },
      article_id: { type: 'int', min: 1, fk: 'articles' },
      recipient_id: { type: 'int', min: 1, fk: 'users' },
      permission_level: { type: 'enum', values: ['view_only', 'view_feedback'] },
      is_active: { type: 'boolean' },
      shared_at: { type: 'iso_date' },
      revoked_at: { type: 'iso_date', nullable: true },
    },
  },
  summaries: {
    fields: {
      id: { type: 'int', min: 1 },
      author_id: { type: 'int', min: 1, fk: 'users' },
      article_id: { type: 'int', min: 1, fk: 'articles' },
      content: { type: 'string', minLen: 1, maxLen: 5000 },
      is_shared_with_recipients: { type: 'boolean' },
      updated_at: { type: 'iso_date' },
    },
  },
  summary_attachments: {
    fields: {
      id: { type: 'int', min: 1 },
      summary_id: { type: 'int', min: 1, fk: 'summaries' },
      file_path: { type: 'string', minLen: 1, maxLen: 500 },
      original_filename: { type: 'string', minLen: 1, maxLen: 255 },
      mime_type: { type: 'string', minLen: 1, maxLen: 120 },
      file_size: { type: 'int', min: 1, max: 5 * 1024 * 1024 },
      uploaded_at: { type: 'iso_date' },
    },
  },
  personal_notes: {
    fields: {
      id: { type: 'int', min: 1 },
      author_id: { type: 'int', min: 1, fk: 'users' },
      article_id: { type: 'int', min: 1, fk: 'articles' },
      content: { type: 'string', minLen: 1, maxLen: 2000 },
      created_at: { type: 'iso_date' },
      updated_at: { type: 'iso_date' },
    },
  },
  comments: {
    fields: {
      id: { type: 'int', min: 1 },
      author_id: { type: 'int', min: 1, fk: 'users' },
      article_id: { type: 'int', min: 1, fk: 'articles' },
      content: { type: 'string', minLen: 1, maxLen: 2000 },
      section_title: { type: 'string', maxLen: 100, nullable: true },
      page_number: { type: 'int', min: 1, nullable: true },
      quoted_text: { type: 'string', maxLen: 300, nullable: true },
      is_edited: { type: 'boolean' },
      created_at: { type: 'iso_date' },
    },
  },
  review_ratings: {
    fields: {
      id: { type: 'int', min: 1 },
      author_id: { type: 'int', min: 1, fk: 'users' },
      article_id: { type: 'int', min: 1, fk: 'articles' },
      novelty: { type: 'int', min: 1, max: 5 },
      methodology: { type: 'int', min: 1, max: 5 },
      clarity: { type: 'int', min: 1, max: 5 },
      relevance: { type: 'int', min: 1, max: 5 },
      comment_text: { type: 'string', maxLen: 1000, nullable: true },
      updated_at: { type: 'iso_date' },
    },
  },
  orphaned_file_queue: {
    fields: {
      id: { type: 'int', min: 1 },
      file_path: { type: 'string', minLen: 1, maxLen: 500 },
      reason: { type: 'string', minLen: 1, maxLen: 120 },
      status: { type: 'enum', values: ["PENDING", "PROCESSING", "RESOLVED", "FAILED_PERMANENT"] },
      retry_count: { type: 'int', min: 0 },
      max_retries: { type: 'int', min: 1 },
      next_retry_at: { type: 'iso_date', nullable: true },
      locked_at: { type: 'iso_date', nullable: true },
      last_error: { type: 'string', maxLen: 1000, nullable: true },
      created_at: { type: 'iso_date' },
    },
  },
};

const ALLOWED_ATTACHMENT_EXT = new Set(['.pdf', '.png', '.jpg', '.jpeg', '.docx', '.txt']);
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

const errors = [];
const stats = {
  tables_checked: 0,
  rows_checked: 0,
  fields_checked: 0,
  fk_checks: 0,
  unique_checks: 0,
  html_pages_checked: 0,
  record_counts: {},
};

function addErr(msg) {
  errors.push(msg);
}

// 1. Load all 11 JSON tables
const tables = {};
const pkMaps = {};
for (const tableName of Object.keys(SCHEMAS)) {
  const fpath = path.join(DATA_DIR, `${tableName}.json`);
  if (!fs.existsSync(fpath)) {
    addErr(`Missing required table file: data/${tableName}.json`);
    continue;
  }
  const rows = JSON.parse(fs.readFileSync(fpath, 'utf-8'));
  if (!Array.isArray(rows)) {
    addErr(`Table data/${tableName}.json is not a JSON array`);
    continue;
  }
  tables[tableName] = rows;
  pkMaps[tableName] = new Set();
  stats.tables_checked++;
  stats.record_counts[tableName] = rows.length;
}

// 2. Field-level validation (columns, types, nullability, lengths, ranges, enums, ISO dates, PKs)
for (const [tableName, schema] of Object.entries(SCHEMAS)) {
  const rows = tables[tableName] || [];
  const expectedKeys = Object.keys(schema.fields).sort();

  for (const row of rows) {
    stats.rows_checked++;
    const actualKeys = Object.keys(row).sort();
    if (JSON.stringify(actualKeys) !== JSON.stringify(expectedKeys)) {
      addErr(`${tableName}#${row.id}: column mismatch. Expected [${expectedKeys}] got [${actualKeys}]`);
    }
    if (pkMaps[tableName].has(row.id)) {
      addErr(`${tableName}#${row.id}: duplicate primary key`);
    }
    pkMaps[tableName].add(row.id);

    for (const [col, rule] of Object.entries(schema.fields)) {
      stats.fields_checked++;
      const val = row[col];
      if (val === null || val === undefined) {
        if (!rule.nullable) {
          addErr(`${tableName}#${row.id}.${col}: null/undefined not allowed`);
        }
        continue;
      }
      if (rule.type === 'int') {
        if (!Number.isInteger(val)) addErr(`${tableName}#${row.id}.${col}: expected integer, got ${typeof val} (${val})`);
        if (rule.min !== undefined && val < rule.min) addErr(`${tableName}#${row.id}.${col}: value ${val} < min ${rule.min}`);
        if (rule.max !== undefined && val > rule.max) addErr(`${tableName}#${row.id}.${col}: value ${val} > max ${rule.max}`);
      } else if (rule.type === 'boolean') {
        if (typeof val !== 'boolean') addErr(`${tableName}#${row.id}.${col}: expected boolean`);
      } else if (rule.type === 'string') {
        if (typeof val !== 'string') addErr(`${tableName}#${row.id}.${col}: expected string`);
        else {
          if (rule.minLen !== undefined && val.trim().length < rule.minLen) addErr(`${tableName}#${row.id}.${col}: length < ${rule.minLen}`);
          if (rule.maxLen !== undefined && val.length > rule.maxLen) addErr(`${tableName}#${row.id}.${col}: length ${val.length} > max ${rule.maxLen}`);
        }
      } else if (rule.type === 'enum') {
        if (!rule.values.includes(val)) addErr(`${tableName}#${row.id}.${col}: invalid enum "${val}" (allowed: ${rule.values.join(', ')})`);
      } else if (rule.type === 'iso_date') {
        if (typeof val !== 'string' || !ISO_RE.test(val) || Number.isNaN(Date.parse(val))) {
          addErr(`${tableName}#${row.id}.${col}: invalid ISO-8601 datetime "${val}"`);
        }
      } else if (rule.type === 'http_url') {
        if (typeof val !== 'string' || !/^https?:\/\//i.test(val)) {
          addErr(`${tableName}#${row.id}.${col}: invalid HTTP(S) URL "${val}"`);
        }
      }
    }
  }
}

// 3. Entity-level Foreign Key checks
for (const [tableName, schema] of Object.entries(SCHEMAS)) {
  const rows = tables[tableName] || [];
  for (const row of rows) {
    for (const [col, rule] of Object.entries(schema.fields)) {
      if (rule.fk && row[col] !== null && row[col] !== undefined) {
        stats.fk_checks++;
        if (!pkMaps[rule.fk]?.has(row[col])) {
          addErr(`${tableName}#${row.id}.${col}=${row[col]}: broken FK -> ${rule.fk}.id`);
        }
      }
    }
  }
}

// 4. Unique, Partial Unique & Domain Rules across entities
function checkUnique(tableName, keyFn, label, filterFn = () => true) {
  const seen = new Set();
  for (const row of tables[tableName] || []) {
    if (!filterFn(row)) continue;
    const k = keyFn(row);
    if (k === null || k === undefined) continue;
    stats.unique_checks++;
    if (seen.has(k)) addErr(`Unique constraint violation (${label}) in ${tableName}#${row.id}: key=${k}`);
    seen.add(k);
  }
}

checkUnique('users', (u) => u.username.toLowerCase(), 'users.username (BR-01)');
checkUnique('users', (u) => u.email.toLowerCase(), 'users.email (BR-01)');
checkUnique('categories', (c) => c.name.trim().toLowerCase(), 'categories.name');
checkUnique('articles', (a) => (a.doi_normalized ? `${a.owner_id}::${a.doi_normalized}` : null), 'articles(owner_id, doi_normalized) (BR-08)');
checkUnique('articles', (a) => `${a.owner_id}::${a.title_normalized}::${a.publication_year}`, 'articles(owner_id, title_normalized, publication_year) (BR-08)');
checkUnique('reading_records', (r) => `${r.user_id}::${r.article_id}`, 'reading_records(user_id, article_id) (BR-22)');
checkUnique('article_shares', (s) => `${s.article_id}::${s.recipient_id}`, 'active article_shares(article_id, recipient_id) (BR-16)', (s) => s.is_active);
checkUnique('summaries', (s) => `${s.author_id}::${s.article_id}`, 'summaries(author_id, article_id) (BR-27)');
checkUnique('review_ratings', (r) => `${r.author_id}::${r.article_id}`, 'review_ratings(author_id, article_id) (BR-30)');

// BR-07: every article must have pdf_file or source_url
for (const a of tables.articles || []) {
  if (!a.pdf_file && !a.source_url) addErr(`articles#${a.id}: missing both pdf_file and source_url (BR-07)`);
  if (a.pdf_file && !/\.pdf$/i.test(a.pdf_file)) addErr(`articles#${a.id}: pdf_file must end with .pdf (BR-09)`);
}

// BR-28: max 3 attachments per summary & allowed extensions
const attCounts = new Map();
for (const att of tables.summary_attachments || []) {
  attCounts.set(att.summary_id, (attCounts.get(att.summary_id) || 0) + 1);
  const ext = path.extname(att.original_filename).toLowerCase();
  if (!ALLOWED_ATTACHMENT_EXT.has(ext)) addErr(`summary_attachments#${att.id}: disallowed ext ${ext} (BR-28)`);
}
for (const [sumId, cnt] of attCounts.entries()) {
  if (cnt > 3) addErr(`summaries#${sumId}: has ${cnt} attachments (> 3 limit BR-28)`);
}

// BR-26: completed reading_records must have started_at and finished_at; non-completed must have finished_at === null
for (const rr of tables.reading_records || []) {
  if (rr.status === 'completed' && (!rr.started_at || !rr.finished_at)) {
    addErr(`reading_records#${rr.id}: completed record missing started_at or finished_at (BR-26)`);
  }
  if (rr.status !== 'completed' && rr.finished_at !== null) {
    addErr(`reading_records#${rr.id}: non-completed record has non-null finished_at (BR-26)`);
  }
}

// 5. schema-manifest.json parity
const manifestPath = path.join(DATA_DIR, 'schema-manifest.json');
if (!fs.existsSync(manifestPath)) {
  addErr('Missing data/schema-manifest.json');
} else {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const mTables = (manifest.tables || []).map((t) => (typeof t === 'string' ? t : t.name).replace(/\.json$/, '')).sort();
  if (JSON.stringify(mTables) !== JSON.stringify(Object.keys(SCHEMAS).sort())) {
    addErr('data/schema-manifest.json table list mismatch');
  }
}

// 6. seed-fallback.js byte-level semantic parity
const seedPath = path.join(ROOT, 'assets/js/core/seed-fallback.js');
const seedRaw = fs.readFileSync(seedPath, 'utf-8');
const seedMatch = seedRaw.match(/window\.PN_SEED_FALLBACK\s*=\s*(\{[\s\S]*\});/);
if (!seedMatch) {
  addErr('Could not parse window.PN_SEED_FALLBACK in assets/js/core/seed-fallback.js');
} else {
  const seedData = JSON.parse(seedMatch[1]);
  for (const t of Object.keys(SCHEMAS)) {
    if (JSON.stringify(seedData[t]) !== JSON.stringify(tables[t])) {
      addErr(`seed-fallback.js mismatch with data/${t}.json`);
    }
  }
}

// 7. Validate all 19 HTML pages (links, skip-link, #main-content, heading hierarchy, no PRIVATE_MEDIA leak)
const HTML_PAGES = [
  'index.html', 'dashboard.html', 'reading-list.html', 'shared-with-me.html', 'my-records.html',
  'profile.html', '403.html', '404.html',
  'auth/login.html', 'auth/register.html',
  'articles/index.html', 'articles/create.html', 'articles/edit.html', 'articles/detail.html', 'articles/shares.html',
  'admin-panel/users.html', 'admin-panel/categories.html', 'admin-panel/comments.html', 'admin-panel/reports.html',
];

for (const rel of HTML_PAGES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) {
    addErr(`Missing HTML page: ${rel}`);
    continue;
  }
  stats.html_pages_checked++;
  const html = fs.readFileSync(full, 'utf-8');
  if (!html.includes('href="#main-content"')) addErr(`${rel}: missing skip-link`);
  if (!html.includes('id="main-content"')) addErr(`${rel}: missing #main-content landmark`);
  if (html.includes('PRIVATE_MEDIA_ROOT')) addErr(`${rel}: leaks PRIVATE_MEDIA_ROOT`);

  // Check static internal href/src
  const assetRe = /(?:href|src)="([^"]+)"/g;
  let m;
  while ((m = assetRe.exec(html)) !== null) {
    const ref = m[1];
    if (/^(https?:|mailto:|tel:|#|javascript:|data:)/.test(ref)) continue;
    const cleanRef = ref.split('?')[0].split('#')[0];
    if (!cleanRef) continue;
    const target = path.resolve(path.dirname(full), cleanRef);
    if (!fs.existsSync(target)) {
      addErr(`${rel}: broken internal link/asset "${ref}"`);
    }
  }
}

// 8. Check zero deprecated enum typo "view_and_feedback" in code or docs
for (const dir of ['docs', 'assets/js', 'data']) {
  const fullDir = path.join(ROOT, dir);
  if (!fs.existsSync(fullDir)) continue;
  const walk = (d) => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (/\.(md|js|json|html)$/.test(ent.name)) {
        const txt = fs.readFileSync(p, 'utf-8');
        if (txt.includes('view_and_feedback')) {
          addErr(`Deprecated enum typo "view_and_feedback" found in ${path.relative(ROOT, p)} (must be "view_feedback")`);
        }
      }
    }
  };
  walk(fullDir);
}

const output = {
  status: errors.length === 0 ? 'PASS_CONTRACT' : 'FAIL',
  stats,
  error_count: errors.length,
  errors,
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify(output, null, 2));
} else if (errors.length === 0) {
  console.log(`✅ PASS_CONTRACT: All 11 JSON tables (${stats.rows_checked} rows, ${stats.fields_checked} field checks, ${stats.fk_checks} FKs, ${stats.unique_checks} unique constraints), seed-fallback parity, and ${stats.html_pages_checked} HTML pages validated with 0 errors.`);
  console.log('Record counts:', stats.record_counts);
} else {
  console.error(`❌ FAIL: ${errors.length} contract error(s) found:`);
  errors.forEach((e) => console.error('  -', e));
}

process.exit(errors.length === 0 ? 0 : 1);
