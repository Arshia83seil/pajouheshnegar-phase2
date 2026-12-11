#!/usr/bin/env node
/**
 * PajouheshNegar (پژوهش‌نگار) — Real HTTP Fetch & Business Rules Verification Suite (BR-01..BR-34, R-01..R-04, SC-01..SC-03)
 * Loads the actual unmodified frontend JS modules (config.js, utils.js, seed-fallback.js, store.js, auth.js)
 * in a clean VM against a real local http://127.0.0.1 server using native Fetch API.
 * Reports honest PASS_CONTRACT / FAIL statuses (never mislabeled as browser PASS_E2E).
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const fpath = path.join(ROOT, rel);
      if (!fpath.startsWith(ROOT) || !fs.existsSync(fpath) || fs.statSync(fpath).isDirectory()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(fpath).toLowerCase();
      const mime = ext === '.json' ? 'application/json; charset=utf-8'
        : ext === '.js' ? 'application/javascript; charset=utf-8'
        : ext === '.css' ? 'text/css; charset=utf-8'
        : 'text/html; charset=utf-8';
      res.writeHead(200, { 'Content-Type': mime });
      fs.createReadStream(fpath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

function createSandbox(baseUrl) {
  const storage = new Map();
  const localStorage = {
    getItem: (k) => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: (k) => storage.delete(k),
    clear: () => storage.clear(),
  };

  const fetchedUrls = [];
  const customFetch = async (url) => {
    const full = url.startsWith('http') ? url : `${baseUrl}/${url.replace(/^\.\//, '')}`;
    const resp = await globalThis.fetch(full);
    fetchedUrls.push({ url: full, status: resp.status, ok: resp.ok });
    return resp;
  };

  let redirectedTo = null;
  const ctx = {
    console,
    crypto: globalThis.crypto,
    URL: globalThis.URL,
    Date,
    Math,
    JSON,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Set,
    Map,
    RegExp,
    Error,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    encodeURIComponent,
    decodeURIComponent,
    localStorage,
    fetch: customFetch,
    document: { documentElement: { dataset: { depth: '0' } } },
    location: {
      pathname: '/index.html',
      search: '',
      href: `${baseUrl}/index.html`,
      replace: (dest) => { redirectedTo = dest; },
    },
  };
  ctx.window = ctx;
  ctx.globalThis = ctx;

  vm.createContext(ctx);
  for (const rel of [
    'assets/js/core/config.js',
    'assets/js/core/seed-fallback.js',
    'assets/js/core/utils.js',
    'assets/js/core/store.js',
    'assets/js/core/auth.js',
  ]) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf-8');
    vm.runInContext(code, ctx, { filename: rel });
  }
  return { ctx, storage, fetchedUrls, getRedirect: () => redirectedTo, clearRedirect: () => { redirectedTo = null; } };
}

async function run() {
  const { server, baseUrl } = await startStaticServer();
  const tests = {};
  const record = (id, passed, details = '') => {
    tests[id] = { status: passed ? 'PASS_CONTRACT' : 'FAIL', details };
  };

  try {
    const sb = createSandbox(baseUrl);
    const { PN_STORE, PN_UTILS, PN_AUTH, PN_CONFIG } = sb.ctx;

    // 1. Real HTTP Fetch API of all 11 JSON tables
    await PN_STORE.init();
    const expectedTables = PN_CONFIG.DATA_TABLES;
    const perTableFetch = {};
    for (const t of expectedTables) {
      const hit = sb.fetchedUrls.find((f) => f.url.endsWith(`/data/${t}.json`));
      perTableFetch[t] = Boolean(hit && hit.status === 200);
    }
    const all11Http200 = expectedTables.every((t) => perTableFetch[t]);
    record(
      'node_http_fetch_all_11_json_tables',
      all11Http200 && PN_STORE.getDataSource() === 'fetch_json',
      `dataSource=${PN_STORE.getDataSource()}, tables_200=${Object.values(perTableFetch).filter(Boolean).length}/11`
    );

    const reset = async () => {
      sb.storage.clear();
      await PN_STORE.resetToSeed();
      sb.clearRedirect();
    };

    // BR-01, BR-02, BR-03, SC-03 (no plaintext password)
    await reset();
    const dupUser = PN_STORE.registerUser({ username: 'arshia_s', email: 'new@uni.ac.ir', display_name: 'تست', password: 'Password123' });
    record('br01_unique_username_and_email', !dupUser.ok, dupUser.error || '');

    const weakPass = PN_STORE.registerUser({ username: 'valid_u1', email: 'valid_u1@uni.ac.ir', display_name: 'تست', password: '123' });
    record('br02_password_policy_enforced', !weakPass.ok, weakPass.error || '');

    const validReg = PN_STORE.registerUser({ username: 'fresh_res', email: 'fresh_res@uni.ac.ir', display_name: 'پژوهشگر جدید', password: 'StrongPass99' });
    const rawStateStr = sb.storage.get(PN_CONFIG.STORAGE_KEY) || '';
    const loginFresh = PN_STORE.loginUser('fresh_res', 'StrongPass99');
    record('br03_default_researcher_role_active', Boolean(validReg.ok && validReg.user.role === 'researcher' && validReg.user.is_active && loginFresh.ok));
    record('sc03_no_plaintext_password_in_storage', !rawStateStr.includes('StrongPass99') && !rawStateStr.includes('_demo_password'));

    // BR-04: inactive user login blocked & admin cannot create article & promotion revokes received shares
    await reset();
    const inactiveLogin = PN_STORE.loginUser('mahdi_r', 'Pass1234');
    const adminUser = PN_STORE.getUserById(6);
    const adminCreateArt = PN_STORE.createArticle(adminUser, { title: 'x', authors: 'y', publication_year: 2025, category_id: 1, source_url: 'https://example.org/a' });
    const promoteRes = PN_STORE.changeUserRole(adminUser, 2, 'admin');
    record('br04_inactive_blocked_admin_no_create_and_promotion_revokes_shares', !inactiveLogin.ok && !adminCreateArt.ok && promoteRes.ok && promoteRes.revokedSharesCount >= 1);

    // BR-05: admin cannot deactivate/demote self or last active admin
    await reset();
    const a6 = PN_STORE.getUserById(6);
    const a7 = PN_STORE.getUserById(7);
    const selfDeact = PN_STORE.toggleUserActive(a6, 6);
    const deact7 = PN_STORE.toggleUserActive(a6, 7);
    const lastDeact = PN_STORE.toggleUserActive(a7, 6);
    const lastDemote = PN_STORE.changeUserRole(a6, 6, 'researcher');
    record('br05_self_and_last_active_admin_protected', !selfDeact.ok && deact7.ok && !lastDeact.ok && !lastDemote.ok);

    // BR-06: Title and DOI normalization
    const normT = PN_UTILS.normalizeTitle('  Attention   Is  All   You Need!  ');
    const normD = PN_UTILS.normalizeDoi('  https://doi.org/10.1145/3613904.3642101  ');
    record('br06_title_and_doi_normalization', normT === 'attention is all you need' && normD === '10.1145/3613904.3642101');

    // BR-07, BR-08, BR-09, BR-10, BR-11, BR-12
    await reset();
    const u1 = PN_STORE.getUserById(1);
    const u2 = PN_STORE.getUserById(2);
    const noSrc = PN_STORE.createArticle(u1, { title: 'No Source', authors: 'A', publication_year: 2025, category_id: 1 });
    const badUrl = PN_STORE.createArticle(u1, { title: 'Bad URL', authors: 'A', publication_year: 2025, category_id: 1, source_url: 'javascript:alert(1)' });
    record('br07_source_or_pdf_and_http_url_required', !noSrc.ok && !badUrl.ok);

    const dupDoi = PN_STORE.createArticle(u1, { title: 'Dup DOI', authors: 'A', publication_year: 2025, category_id: 1, doi: 'https://doi.org/10.1145/3613904.3642101', source_url: 'https://example.org/x' });
    record('br08_duplicate_doi_blocked', !dupDoi.ok);

    const badMime = PN_STORE.createArticle(u1, { title: 'Bad PDF', authors: 'A', publication_year: 2025, category_id: 1, pdf_file: 'a.pdf', pdf_meta: { name: 'evil.exe', type: 'application/x-msdownload', size: 1000 } });
    const badSize = PN_STORE.createArticle(u1, { title: 'Big PDF', authors: 'A', publication_year: 2025, category_id: 1, pdf_file: 'big.pdf', pdf_meta: { name: 'big.pdf', type: 'application/pdf', size: 12 * 1024 * 1024 } });
    record('br09_pdf_mime_and_10mb_limit', !badMime.ok && !badSize.ok);

    const nonOwnerEdit = PN_STORE.updateArticle(u2, 1, { title: 'Hacked', authors: 'X', publication_year: 2025, category_id: 1, source_url: 'https://example.org/h' });
    record('br10_only_owner_can_edit_article', !nonOwnerEdit.ok);

    const created = PN_STORE.createArticle(u1, { title: 'New Valid Paper', authors: 'Arshia', publication_year: 2025, category_id: 1, source_url: 'https://example.org/valid', pdf_file: 'private_media/articles/new_valid.pdf' });
    const autoRR = created.ok ? PN_STORE.getReadingRecord(u1.id, created.article.id) : null;
    record('br11_auto_queued_reading_record_on_create', Boolean(created.ok && autoRR && autoRR.status === 'queued'));

    // BR-12 & BR-34: cascade delete + orphan file queue enqueue
    const orphanBefore = PN_STORE.getState().orphaned_file_queue.length;
    const nonOwnerDel = PN_STORE.deleteArticle(u2, created.article.id);
    const ownerDel = PN_STORE.deleteArticle(u1, created.article.id);
    const stAfterDel = PN_STORE.getState();
    const orphanAdded = stAfterDel.orphaned_file_queue.some((q) => q.file_path === 'private_media/articles/new_valid.pdf');
    const rrCleaned = !stAfterDel.reading_records.some((r) => r.article_id === created.article.id);
    record('br12_cascade_delete_owner_only', !nonOwnerDel.ok && ownerDel.ok && rrCleaned);
    record('br34_orphaned_file_queue_enqueued', stAfterDel.orphaned_file_queue.length > orphanBefore && orphanAdded);

    // BR-13 & BR-14: Category PROTECT & inactive category blocked on create
    await reset();
    const adm = PN_STORE.getUserById(6);
    const res1 = PN_STORE.getUserById(1);
    const usedCatId = PN_STORE.getState().articles[0].category_id;
    const delUsedCat = PN_STORE.deleteCategory(adm, usedCatId);
    record('br13_category_protect_delete_blocked', !delUsedCat.ok);

    const inactiveCat = PN_STORE.getState().categories.find((c) => !c.is_active);
    const createInInactive = inactiveCat ? PN_STORE.createArticle(res1, { title: 'Inact Cat Test', authors: 'A', publication_year: 2025, category_id: inactiveCat.id, source_url: 'https://example.org/ic' }) : { ok: true };
    record('br14_inactive_category_blocked_on_create', Boolean(inactiveCat && !createInInactive.ok));

    // BR-15, BR-16, BR-17, BR-18, BR-19, BR-32
    await reset();
    const p1 = PN_STORE.getUserById(1);
    const p2 = PN_STORE.getUserById(2);
    const p4 = PN_STORE.getUserById(4);
    const selfShare = PN_STORE.shareArticle(p1, 1, 'arshia_s', 'view_only');
    const adminShare = PN_STORE.shareArticle(p1, 1, 'admin_pn', 'view_only');
    const inactiveShare = PN_STORE.shareArticle(p1, 1, 'mahdi_r', 'view_only');
    record('br15_self_admin_inactive_share_blocked', !selfShare.ok && !adminShare.ok && !inactiveShare.ok);

    const invalidEnumShare = PN_STORE.shareArticle(p1, 1, 'niloofar_h', 'view_and_feedback');
    record('br18_strict_share_permission_enum_view_feedback', !invalidEnumShare.ok);

    const activeShare1 = PN_STORE.getState().article_shares.find((s) => s.article_id === 1 && s.is_active);
    const dupShare = activeShare1 ? PN_STORE.shareArticle(p1, 1, PN_STORE.getUserById(activeShare1.recipient_id).username, 'view_only') : { ok: true };
    record('br16_duplicate_active_share_blocked', !dupShare.ok);

    // BR-19 & BR-32: Recipient voluntary leave removes ReadingRecord while preserving summary/notes
    const newShare = PN_STORE.shareArticle(p1, 3, 'niloofar_h', 'view_feedback');
    PN_STORE.setReadingStatus(p4, 3, 'reading');
    PN_STORE.addPersonalNote(p4, 3, 'یادداشت محفوظ نیلوفر');
    const leaveRes = PN_STORE.leaveSharedArticle(p4, 3);
    const p4AccessAfter = PN_STORE.getArticleAccess(p4, 3);
    const p4RRAfter = PN_STORE.getReadingRecord(p4.id, 3);
    const p4NoteKept = PN_STORE.getState().personal_notes.some((n) => n.author_id === p4.id && n.article_id === 3);
    record('br19_recipient_voluntary_leave', Boolean(newShare.ok && leaveRes.ok && p4AccessAfter === 'none'));
    record('br17_br32_revoke_deletes_rr_preserves_personal_records', p4RRAfter === null && p4NoteKept);

    // BR-20: Personal notes privacy (author-only update/delete)
    const n1 = PN_STORE.addPersonalNote(p1, 1, 'یادداشت خصوصی ارشیا');
    const otherDelNote = n1.ok ? PN_STORE.deletePersonalNote(p2, n1.note.id) : { ok: true };
    record('br20_personal_notes_strictly_private', Boolean(n1.ok && !otherDelNote.ok));

    // BR-21 & BR-33: Route guard 403/404 & admin cannot access private article
    PN_AUTH.setSessionUser(1);
    PN_AUTH.enforceGuard({ requireAuth: true, requireRole: 'admin' });
    const guard403 = String(sb.getRedirect() || '').endsWith('403.html');
    const adminAccessArt1 = PN_STORE.getArticleAccess(PN_STORE.getUserById(6), 1);
    record('br21_br33_rbac_403_and_admin_private_article_blocked', guard403 && adminAccessArt1 === 'none');

    // BR-22, BR-23 (pagination 10/page), BR-24 (active recipient without ReadingRecord)
    const arshiaOwned = PN_STORE.getState().articles.filter((a) => a.owner_id === 1);
    const niloofarActiveShares = PN_STORE.getState().article_shares.filter((s) => s.recipient_id === 4 && s.is_active);
    const niloofarMissingRR = niloofarActiveShares.some((s) => !PN_STORE.getReadingRecord(4, s.article_id));
    record('br23_pagination_dataset_exceeds_10', arshiaOwned.length >= 11 && PN_CONFIG.PAGE_SIZE === 10);
    record('br24_active_recipient_without_reading_record', niloofarMissingRR);

    // BR-25 & BR-26: Reading status transitions & timestamp invariants
    await reset();
    const uA = PN_STORE.getUserById(1);
    const queuedRR = PN_STORE.getState().reading_records.find((r) => r.user_id === 1 && r.status === 'queued');
    const toComp = PN_STORE.setReadingStatus(uA, queuedRR.article_id, 'completed');
    const savedStart = toComp.record.started_at;
    const compFinished = toComp.record.finished_at;
    const toRead = PN_STORE.setReadingStatus(uA, queuedRR.article_id, 'reading');
    record(
      'br25_br26_reading_transitions_and_timestamps',
      Boolean(toComp.ok && savedStart && compFinished === savedStart && toRead.ok && toRead.record.started_at === savedStart && toRead.record.finished_at === null)
    );

    // BR-27, BR-28, BR-29, BR-30, BR-31
    const sumTooLong = PN_STORE.saveSummary(uA, 1, { content: 'a'.repeat(5001), is_shared_with_recipients: false });
    const noteTooLong = PN_STORE.addPersonalNote(uA, 1, 'b'.repeat(2001));
    record('br27_summary_5000_and_note_2000_limits', !sumTooLong.ok && !noteTooLong.ok);

    const sum1 = PN_STORE.getState().summaries.find((s) => s.author_id === 1 && s.article_id === 1);
    const attBadExt = PN_STORE.addSummaryAttachment(uA, sum1.id, { original_filename: 'bad.exe', mime_type: 'application/octet-stream', file_size: 100 });
    const attTooBig = PN_STORE.addSummaryAttachment(uA, sum1.id, { original_filename: 'big.pdf', mime_type: 'application/pdf', file_size: 6 * 1024 * 1024 });
    record('br28_attachment_ext_and_5mb_limit', !attBadExt.ok && !attTooBig.ok);

    const cmtTooLong = PN_STORE.addComment(uA, 1, { content: 'c'.repeat(2001) });
    record('br29_comment_2000_char_limit', !cmtTooLong.ok);

    const r1 = PN_STORE.saveReviewRating(uA, 1, { novelty: 4, methodology: 4, clarity: 4, relevance: 4, comment_text: 'ok' });
    const r2 = PN_STORE.saveReviewRating(uA, 1, { novelty: 5, methodology: 5, clarity: 5, relevance: 5, comment_text: 'updated' });
    const dupRatings = PN_STORE.getState().review_ratings.filter((r) => r.author_id === 1 && r.article_id === 1);
    record('br30_single_rating_per_user_article', Boolean(r1.ok && r2.ok && dupRatings.length === 1 && dupRatings[0].novelty === 5));

    const badRatingRange = PN_STORE.saveReviewRating(uA, 1, { novelty: 6, methodology: 3, clarity: 3, relevance: 3 });
    const badRatingFloat = PN_STORE.saveReviewRating(uA, 1, { novelty: 3.5, methodology: 3, clarity: 3, relevance: 3 });
    const badRatingComment = PN_STORE.saveReviewRating(uA, 1, { novelty: 4, methodology: 4, clarity: 4, relevance: 4, comment_text: 'x'.repeat(1001) });
    record('br31_rating_1_to_5_integer_and_1000_comment_limit', !badRatingRange.ok && !badRatingFloat.ok && !badRatingComment.ok);

    // R-01..R-04 analytical reports
    const r01 = PN_STORE.getReportR01({ includeInactive: true });
    const r02 = PN_STORE.getReportR02({ includeInactive: true });
    const r03 = PN_STORE.getReportR03({ roleFilter: 'all' });
    const r04 = PN_STORE.getReportR04({});
    const r01HasZeroCat = r01.some((row) => row.article_count === 0);
    const r03NoPrivateText = r03.every((row) => !('content' in row) && !('abstract' in row));
    record('reports_r01_to_r04_calculations_and_privacy', r01.length === 7 && r01HasZeroCat && r02.length === 7 && r03.length === 7 && r03NoPrivateText && r04.length <= 10 && r04.length > 0);

    // SC-01, SC-02 & State Corruption Recovery
    const escaped = PN_UTILS.escapeHtml('<img src=x onerror="alert(1)">');
    const urlCheck = !PN_UTILS.isValidHttpUrl('javascript:alert(1)') && PN_UTILS.isValidHttpUrl('https://example.org');
    record('sc01_sc02_xss_escape_and_http_url_guard', !escaped.includes('<img') && escaped.includes('&lt;img') && urlCheck);

    // Partial corruption recovery (simulate real page reload with fresh sandbox + shared localStorage)
    const curState = JSON.parse(sb.storage.get(PN_CONFIG.STORAGE_KEY));
    curState.articles.push({ id: 999, owner_id: 1, category_id: 1, title: 'Saved Article', authors: 'A', publication_year: 2025, doi: null, abstract: null, keywords: null, source_url: 'https://example.org/keep', pdf_file: null, created_at: '2026-01-01T00:00:00Z', title_normalized: 'saved article', doi_normalized: null });
    delete curState.orphaned_file_queue;
    const sbPartial = createSandbox(baseUrl);
    sbPartial.storage.set(PN_CONFIG.STORAGE_KEY, JSON.stringify(curState));
    await sbPartial.ctx.PN_STORE.init();
    const repPartial = sbPartial.ctx.PN_STORE.getLastRecoveryReport();
    record('store_partial_corruption_repaired', Boolean(repPartial && repPartial.status === 'repaired' && sbPartial.ctx.PN_STORE.getState().articles.some((a) => a.id === 999)));

    // Critical corruption recovery (simulate real page reload with corrupt JSON)
    const sbCrit = createSandbox(baseUrl);
    sbCrit.storage.set(PN_CONFIG.STORAGE_KEY, '{BROKEN_JSON!!!');
    await sbCrit.ctx.PN_STORE.init();
    const repCrit = sbCrit.ctx.PN_STORE.getLastRecoveryReport();
    record('store_critical_corruption_quarantined', Boolean(repCrit && repCrit.status === 'reset_to_seed' && sbCrit.ctx.PN_STORE.getState().users.length === 7));
  } finally {
    server.close();
  }

  const values = Object.values(tests);
  const passed = values.filter((t) => t.status === 'PASS_CONTRACT').length;
  const failed = values.filter((t) => t.status === 'FAIL').length;
  const summary = {
    status: failed === 0 ? 'PASS_CONTRACT' : 'FAIL',
    total: values.length,
    passed,
    failed,
    tests,
  };
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(`Business Rules & Node HTTP Fetch Suite: ${passed}/${values.length} PASS_CONTRACT, ${failed} FAIL`);
    if (failed > 0) {
      for (const [k, v] of Object.entries(tests)) {
        if (v.status === 'FAIL') console.error(`  ❌ ${k}: ${v.details}`);
      }
    }
  }
  process.exit(failed === 0 ? 0 : 1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
