/**
 * PajouheshNegar (پژوهش‌نگار) — Client-Side State Store & Business Rules Engine
 * Implements the locked 11-table schema, localStorage persistence, seed fallback,
 * all 34 Business Rules (BR-01..BR-34), and all 4 Admin Analytical Reports (R-01..R-04).
 */
window.PN_STORE = (() => {
  let state = null;
  let initialized = false;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function persist() {
    if (!state) return;
    try {
      localStorage.setItem(PN_CONFIG.STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('localStorage quota/error:', e);
    }
  }

  async function loadSeedData() {
    // Attempt standard Fetch API from data/*.json first (mirrors future Django JSON API)
    try {
      const results = await Promise.all(
        PN_CONFIG.DATA_TABLES.map(async (table) => {
          const res = await fetch(PN_UTILS.resolveUrl(`data/${table}.json`), {
            headers: { 'X-Requested-With': 'XMLHttpRequest' },
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return [table, await res.json()];
        })
      );
      const loaded = {};
      for (const [k, v] of results) loaded[k] = v;
      return loaded;
    } catch {
      // Fallback for file:// protocol when opened directly without a local HTTP server
      if (window.PN_SEED_FALLBACK) {
        return clone(window.PN_SEED_FALLBACK);
      }
      throw new Error('امکان بارگذاری داده‌های نمونه وجود ندارد.');
    }
  }

  async function init() {
    if (initialized && state) return state;
    const saved = localStorage.getItem(PN_CONFIG.STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.articles)) {
          state = parsed;
          initialized = true;
          return state;
        }
      } catch {
        localStorage.removeItem(PN_CONFIG.STORAGE_KEY);
      }
    }
    state = await loadSeedData();
    persist();
    initialized = true;
    return state;
  }

  async function resetToSeed() {
    localStorage.removeItem(PN_CONFIG.STORAGE_KEY);
    state = await loadSeedData();
    persist();
    initialized = true;
    return state;
  }

  function getState() {
    return state;
  }

  function nextId(table) {
    const arr = state[table] || [];
    return arr.reduce((m, item) => Math.max(m, Number(item.id) || 0), 0) + 1;
  }

  function enqueueOrphanFile(filePath, reason) {
    if (!filePath) return;
    state.orphaned_file_queue.push({
      id: nextId('orphaned_file_queue'),
      file_path: filePath,
      reason: reason || 'delete_cascade',
      status: 'PENDING',
      retry_count: 0,
      max_retries: 5,
      next_retry_at: PN_UTILS.nowIso(),
      locked_at: null,
      last_error: null,
      created_at: PN_UTILS.nowIso(),
    });
  }

  // ==================== USERS & AUTH ====================

  function getUserById(id) {
    return state.users.find((u) => u.id === Number(id)) || null;
  }

  function findUserByIdentifier(identifier) {
    const q = String(identifier || '').trim().toLowerCase();
    if (!q) return null;
    return (
      state.users.find(
        (u) => u.username.toLowerCase() === q || u.email.toLowerCase() === q
      ) || null
    );
  }

  function loginUser(identifier, password) {
    const user = findUserByIdentifier(identifier);
    if (!user) {
      return { ok: false, error: 'نام کاربری/ایمیل یا رمز عبور نادرست است.' };
    }
    if (!user.is_active) {
      return {
        ok: false,
        error: 'حساب کاربری شما غیرفعال شده است. لطفاً با مدیر سامانه تماس بگیرید. (BR-05)',
      };
    }
    // Demo passwords: Pass1234 for seeded accounts, or custom demo_password for newly registered accounts
    const validPwd = user._demo_password ? password === user._demo_password : password === 'Pass1234';
    if (!validPwd) {
      return { ok: false, error: 'نام کاربری/ایمیل یا رمز عبور نادرست است.' };
    }
    return { ok: true, user };
  }

  function registerUser({ username, email, password, display_name }) {
    const uClean = String(username || '').trim();
    const eClean = String(email || '').trim().toLowerCase();
    const dClean = String(display_name || '').trim();

    if (!uClean || uClean.length < 3 || !/^[a-zA-Z0-9_.-]+$/.test(uClean)) {
      return { ok: false, error: 'نام کاربری باید حداقل ۳ کاراکتر و شامل حروف انگلیسی، عدد یا _ باشد.' };
    }
    if (!eClean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eClean)) {
      return { ok: false, error: 'نشانی ایمیل معتبر نیست.' };
    }
    if (!dClean || dClean.length < 2) {
      return { ok: false, error: 'نام نمایشی الزامی است.' };
    }
    if (!PN_UTILS.isValidPassword(password)) {
      return { ok: false, error: 'رمز عبور باید حداقل ۸ کاراکتر و شامل حداقل یک حرف و یک عدد باشد. (BR-02)' };
    }
    if (state.users.some((u) => u.username.toLowerCase() === uClean.toLowerCase())) {
      return { ok: false, error: 'این نام کاربری قبلاً ثبت شده است. (BR-01)' };
    }
    if (state.users.some((u) => u.email.toLowerCase() === eClean)) {
      return { ok: false, error: 'این نشانی ایمیل قبلاً ثبت شده است. (BR-01)' };
    }

    const user = {
      id: nextId('users'),
      username: uClean,
      email: eClean,
      password: `pbkdf2_sha256$600000$demo$${PN_UTILS.generateUuid().slice(0, 12)}`,
      _demo_password: password,
      display_name: dClean,
      role: 'researcher', // BR-03: default role
      is_active: true,
      date_joined: PN_UTILS.nowIso(),
    };
    state.users.push(user);
    persist();
    return { ok: true, user };
  }

  function updateProfile(userId, { display_name, email }) {
    const user = getUserById(userId);
    if (!user) return { ok: false, error: 'کاربر یافت نشد.' };
    const dClean = String(display_name || '').trim();
    const eClean = String(email || '').trim().toLowerCase();
    if (!dClean || dClean.length < 2) {
      return { ok: false, error: 'نام نمایشی معتبر نیست.' };
    }
    if (!eClean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eClean)) {
      return { ok: false, error: 'نشانی ایمیل معتبر نیست.' };
    }
    if (state.users.some((u) => u.id !== user.id && u.email.toLowerCase() === eClean)) {
      return { ok: false, error: 'این ایمیل متعلق به کاربر دیگری است. (BR-01)' };
    }
    user.display_name = dClean;
    user.email = eClean;
    persist();
    return { ok: true, user };
  }

  function changePassword(userId, currentPwd, newPwd) {
    const user = getUserById(userId);
    if (!user) return { ok: false, error: 'کاربر یافت نشد.' };
    const expected = user._demo_password || 'Pass1234';
    if (currentPwd !== expected) {
      return { ok: false, error: 'رمز عبور فعلی نادرست است.' };
    }
    if (!PN_UTILS.isValidPassword(newPwd)) {
      return { ok: false, error: 'رمز عبور جدید باید حداقل ۸ کاراکتر و شامل حرف و عدد باشد. (BR-02)' };
    }
    user._demo_password = newPwd;
    user.password = `pbkdf2_sha256$600000$demo$${PN_UTILS.generateUuid().slice(0, 12)}`;
    persist();
    return { ok: true };
  }

  // ==================== ACCESS CONTROL (RBAC + Object-Level) ====================

  function getArticleById(articleId) {
    return state.articles.find((a) => a.id === Number(articleId)) || null;
  }

  function getCategoryById(catId) {
    return state.categories.find((c) => c.id === Number(catId)) || null;
  }

  function getActiveShare(articleId, userId) {
    return (
      state.article_shares.find(
        (s) =>
          s.article_id === Number(articleId) &&
          s.recipient_id === Number(userId) &&
          s.is_active === true
      ) || null
    );
  }

  /**
   * Object-level access resolution (BR-04, BR-15, BR-21, BR-33)
   * Returns: 'owner' | 'share_feedback' | 'share_view' | 'none'
   */
  function getArticleAccess(user, articleId) {
    if (!user || !user.is_active) return 'none';
    const article = getArticleById(articleId);
    if (!article) return 'none';
    if (article.owner_id === user.id) return 'owner';
    // BR-33: Non-owner admins cannot access private articles
    if (user.role === 'admin') return 'none';
    const share = getActiveShare(article.id, user.id);
    if (!share) return 'none';
    return share.permission_level === 'view_feedback' ? 'share_feedback' : 'share_view';
  }

  function canCreateArticle(user) {
    return Boolean(user && user.is_active && user.role === 'researcher');
  }

  function canFeedbackArticle(user, articleId) {
    const access = getArticleAccess(user, articleId);
    return access === 'owner' || access === 'share_feedback';
  }

  function getAccessibleArticles(user) {
    if (!user || !user.is_active) return [];
    return state.articles.filter((a) => getArticleAccess(user, a.id) !== 'none');
  }

  // ==================== ARTICLES CRUD (FR-04..FR-09, BR-07..BR-12) ====================

  function validateArticlePayload(user, payload, editingArticleId = null) {
    const title = String(payload.title || '').trim();
    const authors = String(payload.authors || '').trim();
    const year = Number(payload.publication_year);
    const categoryId = Number(payload.category_id);
    const doi = PN_UTILS.emptyToNull(payload.doi);
    const abstract = PN_UTILS.emptyToNull(payload.abstract);
    const keywords = PN_UTILS.emptyToNull(payload.keywords);
    const sourceUrl = PN_UTILS.emptyToNull(payload.source_url);
    const pdfFile = PN_UTILS.emptyToNull(payload.pdf_file);

    if (!title || title.length > PN_CONFIG.LIMITS.TITLE_MAX) {
      return { ok: false, error: 'عنوان مقاله الزامی و حداکثر ۳۰۰ کاراکتر است.' };
    }
    if (!authors || authors.length > PN_CONFIG.LIMITS.AUTHORS_MAX) {
      return { ok: false, error: 'نام نویسندگان الزامی و حداکثر ۵۰۰ کاراکتر است.' };
    }
    if (
      !Number.isInteger(year) ||
      year < PN_CONFIG.MIN_PUBLICATION_YEAR ||
      year > PN_CONFIG.CURRENT_YEAR
    ) {
      return {
        ok: false,
        error: `سال انتشار باید عددی بین ${PN_CONFIG.MIN_PUBLICATION_YEAR} تا ${PN_CONFIG.CURRENT_YEAR} باشد. (BR-07)`,
      };
    }
    const cat = getCategoryById(categoryId);
    if (!cat) {
      return { ok: false, error: 'دسته‌بندی انتخاب‌شده معتبر نیست.' };
    }
    const existingArticle = editingArticleId ? getArticleById(editingArticleId) : null;
    if (!cat.is_active && (!existingArticle || existingArticle.category_id !== cat.id)) {
      return { ok: false, error: 'دسته‌بندی غیرفعال برای ثبت مقاله جدید مجاز نیست. (BR-14)' };
    }
    if (!pdfFile && !sourceUrl) {
      return {
        ok: false,
        error: 'ارائه حداقل یکی از فایل PDF یا لینک منبع آنلاین الزامی است. (BR-07)',
      };
    }
    if (sourceUrl && !PN_UTILS.isValidHttpUrl(sourceUrl)) {
      return { ok: false, error: 'لینک منبع باید با http:// یا https:// شروع شود. (BR-07)' };
    }
    if (doi && doi.length > PN_CONFIG.LIMITS.DOI_MAX) {
      return { ok: false, error: 'شناسه DOI حداکثر ۱۵۰ کاراکتر است.' };
    }
    if (keywords && keywords.length > PN_CONFIG.LIMITS.KEYWORDS_MAX) {
      return { ok: false, error: 'کلیدواژه‌ها حداکثر ۳۰۰ کاراکتر است.' };
    }

    const titleNorm = PN_UTILS.normalizeTitle(title);
    const doiNorm = PN_UTILS.normalizeDoi(doi);

    // BR-08: Symmetric duplicate check per owner (excluding self when editing)
    const ownerId = existingArticle ? existingArticle.owner_id : user.id;
    const ownerArticles = state.articles.filter(
      (a) => a.owner_id === ownerId && a.id !== Number(editingArticleId || 0)
    );

    if (doiNorm) {
      const dupDoi = ownerArticles.find((a) => a.doi_normalized === doiNorm);
      if (dupDoi) {
        return {
          ok: false,
          error: `مقاله‌ای با همین DOI نرمال‌سازی‌شده (${doiNorm}) قبلاً توسط شما ثبت شده است: «${dupDoi.title}» (BR-08)`,
        };
      }
    }
    const dupTitleYear = ownerArticles.find(
      (a) => a.title_normalized === titleNorm && a.publication_year === year
    );
    if (dupTitleYear) {
      return {
        ok: false,
        error: `مقاله‌ای با همین عنوان و سال انتشار (${year}) قبلاً در کتابخانه شما ثبت شده است: «${dupTitleYear.title}» (BR-08)`,
      };
    }

    return {
      ok: true,
      clean: {
        category_id: cat.id,
        title,
        title_normalized: titleNorm,
        authors,
        publication_year: year,
        doi,
        doi_normalized: doiNorm,
        abstract,
        keywords,
        source_url: sourceUrl,
        pdf_file: pdfFile,
      },
    };
  }

  function createArticle(user, payload) {
    if (!canCreateArticle(user)) {
      return { ok: false, error: 'فقط پژوهشگران فعال مجاز به ثبت مقاله جدید هستند. (BR-04)' };
    }
    const v = validateArticlePayload(user, payload, null);
    if (!v.ok) return v;

    const now = PN_UTILS.nowIso();
    const article = {
      id: nextId('articles'),
      owner_id: user.id,
      ...v.clean,
      created_at: now,
    };
    state.articles.push(article);

    // BR-11: Auto-create owner ReadingRecord with status = 'queued'
    state.reading_records.push({
      id: nextId('reading_records'),
      user_id: user.id,
      article_id: article.id,
      status: 'queued',
      added_at: now,
      started_at: null,
      finished_at: null,
    });

    persist();
    return { ok: true, article };
  }

  function updateArticle(user, articleId, payload) {
    const article = getArticleById(articleId);
    if (!article) return { ok: false, error: 'مقاله یافت نشد.' };
    if (article.owner_id !== user.id) {
      return { ok: false, error: 'فقط مالک مقاله مجاز به ویرایش آن است. (BR-10)' };
    }
    const v = validateArticlePayload(user, payload, article.id);
    if (!v.ok) return v;

    if (article.pdf_file && article.pdf_file !== v.clean.pdf_file) {
      enqueueOrphanFile(article.pdf_file, 'article_pdf_replaced');
    }
    Object.assign(article, v.clean);
    persist();
    return { ok: true, article };
  }

  function getDeleteImpact(articleId) {
    const id = Number(articleId);
    return {
      activeRecipientsCount: state.article_shares.filter((s) => s.article_id === id && s.is_active).length,
      commentsCount: state.comments.filter((c) => c.article_id === id).length,
      ratingsCount: state.review_ratings.filter((r) => r.article_id === id).length,
      summariesCount: state.summaries.filter((s) => s.article_id === id).length,
    };
  }

  function deleteArticle(user, articleId) {
    const article = getArticleById(articleId);
    if (!article) return { ok: false, error: 'مقاله یافت نشد.' };
    if (article.owner_id !== user.id) {
      return { ok: false, error: 'فقط مالک مقاله مجاز به حذف آن است. (BR-12)' };
    }
    const id = article.id;
    if (article.pdf_file) enqueueOrphanFile(article.pdf_file, 'article_deleted');

    const summaryIds = state.summaries.filter((s) => s.article_id === id).map((s) => s.id);
    state.summary_attachments
      .filter((att) => summaryIds.includes(att.summary_id))
      .forEach((att) => enqueueOrphanFile(att.file_path, 'article_deleted_attachment'));

    state.articles = state.articles.filter((a) => a.id !== id);
    state.reading_records = state.reading_records.filter((r) => r.article_id !== id);
    state.article_shares = state.article_shares.filter((s) => s.article_id !== id);
    state.summaries = state.summaries.filter((s) => s.article_id !== id);
    state.summary_attachments = state.summary_attachments.filter(
      (att) => !summaryIds.includes(att.summary_id)
    );
    state.personal_notes = state.personal_notes.filter((n) => n.article_id !== id);
    state.comments = state.comments.filter((c) => c.article_id !== id);
    state.review_ratings = state.review_ratings.filter((r) => r.article_id !== id);

    persist();
    return { ok: true };
  }

  // ==================== READING RECORDS (FR-16..FR-18, BR-25, BR-26) ====================

  function getReadingRecord(userId, articleId) {
    return (
      state.reading_records.find(
        (r) => r.user_id === Number(userId) && r.article_id === Number(articleId)
      ) || null
    );
  }

  function setReadingStatus(user, articleId, newStatus) {
    if (!PN_CONFIG.ENUMS.READING_STATUS.includes(newStatus)) {
      return { ok: false, error: 'وضعیت مطالعه نامعتبر است.' };
    }
    const access = getArticleAccess(user, articleId);
    if (access === 'none') {
      return { ok: false, error: 'دسترسی به این مقاله وجود ندارد.' };
    }
    const now = PN_UTILS.nowIso();
    let rec = getReadingRecord(user.id, articleId);
    if (!rec) {
      rec = {
        id: nextId('reading_records'),
        user_id: user.id,
        article_id: Number(articleId),
        status: newStatus,
        added_at: now,
        started_at: newStatus === 'reading' || newStatus === 'completed' ? now : null,
        finished_at: newStatus === 'completed' ? now : null,
      };
      state.reading_records.push(rec);
    } else {
      rec.status = newStatus;
      // BR-26: started_at set once and never cleared
      if ((newStatus === 'reading' || newStatus === 'completed') && !rec.started_at) {
        rec.started_at = now;
      }
      if (newStatus === 'completed') {
        rec.finished_at = now;
      } else {
        // Leaving completed resets finished_at while keeping started_at
        rec.finished_at = null;
      }
    }
    persist();
    return { ok: true, record: rec };
  }

  // ==================== SHARING (FR-10..FR-15, BR-15..BR-19, BR-24, BR-32) ====================

  function shareArticle(user, articleId, recipientIdentifier, permissionLevel) {
    const article = getArticleById(articleId);
    if (!article || article.owner_id !== user.id) {
      return { ok: false, error: 'فقط مالک مقاله مجاز به اشتراک‌گذاری است.' };
    }
    if (!PN_CONFIG.ENUMS.SHARE_PERMISSIONS.includes(permissionLevel)) {
      return { ok: false, error: 'سطح دسترسی انتخاب‌شده نامعتبر است.' };
    }
    const recipient = findUserByIdentifier(recipientIdentifier);
    if (!recipient) {
      return { ok: false, error: 'کاربری با این نام کاربری یا ایمیل یافت نشد.' };
    }
    if (recipient.id === user.id) {
      return { ok: false, error: 'امکان اشتراک‌گذاری مقاله با خودتان وجود ندارد. (BR-15)' };
    }
    if (recipient.role !== 'researcher' || !recipient.is_active) {
      return {
        ok: false,
        error: 'اشتراک‌گذاری فقط با پژوهشگران فعال مجاز است (ادمین‌ها و کاربران غیرفعال مجاز نیستند). (BR-15)',
      };
    }
    if (getActiveShare(article.id, recipient.id)) {
      return { ok: false, error: 'این مقاله هم‌اکنون با این پژوهشگر اشتراک فعال دارد. (BR-16)' };
    }
    const share = {
      id: nextId('article_shares'),
      article_id: article.id,
      recipient_id: recipient.id,
      permission_level: permissionLevel,
      is_active: true,
      shared_at: PN_UTILS.nowIso(),
      revoked_at: null,
    };
    state.article_shares.push(share);
    persist();
    return { ok: true, share };
  }

  function updateSharePermission(user, shareId, newPermission) {
    const share = state.article_shares.find((s) => s.id === Number(shareId));
    if (!share || !share.is_active) {
      return { ok: false, error: 'اشتراک فعال یافت نشد.' };
    }
    const article = getArticleById(share.article_id);
    if (!article || article.owner_id !== user.id) {
      return { ok: false, error: 'فقط مالک مقاله مجاز به تغییر سطح دسترسی اشتراک است.' };
    }
    if (!PN_CONFIG.ENUMS.SHARE_PERMISSIONS.includes(newPermission)) {
      return { ok: false, error: 'سطح دسترسی نامعتبر است.' };
    }
    share.permission_level = newPermission;
    persist();
    return { ok: true, share };
  }

  function applyRevokeSideEffects(share) {
    share.is_active = false;
    share.revoked_at = PN_UTILS.nowIso();
    // BR-32: Delete recipient's ReadingRecord for this article; preserve comments, ratings, summary, attachments, personal notes
    state.reading_records = state.reading_records.filter(
      (r) => !(r.user_id === share.recipient_id && r.article_id === share.article_id)
    );
  }

  function revokeShare(user, shareId) {
    const share = state.article_shares.find((s) => s.id === Number(shareId));
    if (!share || !share.is_active) {
      return { ok: false, error: 'اشتراک فعال یافت نشد.' };
    }
    const article = getArticleById(share.article_id);
    if (!article || article.owner_id !== user.id) {
      return { ok: false, error: 'فقط مالک مقاله مجاز به لغو اشتراک است.' };
    }
    applyRevokeSideEffects(share);
    persist();
    return { ok: true };
  }

  function leaveSharedArticle(user, articleId) {
    const share = getActiveShare(articleId, user.id);
    if (!share) {
      return { ok: false, error: 'اشتراک فعالی برای خروج یافت نشد.' };
    }
    applyRevokeSideEffects(share);
    persist();
    return { ok: true };
  }

  // ==================== SUMMARIES, ATTACHMENTS & PERSONAL NOTES ====================

  function saveSummary(user, articleId, { content, is_shared_with_recipients }) {
    const access = getArticleAccess(user, articleId);
    if (access === 'none') {
      return { ok: false, error: 'دسترسی به این مقاله برای ثبت/ویرایش خلاصه وجود ندارد. (BR-32)' };
    }
    const text = String(content || '').trim();
    if (!text) return { ok: false, error: 'متن خلاصه نمی‌تواند خالی باشد.' };
    if (text.length > PN_CONFIG.LIMITS.SUMMARY_MAX) {
      return { ok: false, error: 'حداکثر طول خلاصه ۵۰۰۰ کاراکتر است. (BR-27)' };
    }
    const shareToggle = access === 'owner' ? Boolean(is_shared_with_recipients) : false;
    let sum = state.summaries.find(
      (s) => s.author_id === user.id && s.article_id === Number(articleId)
    );
    if (sum) {
      sum.content = text;
      sum.is_shared_with_recipients = shareToggle;
      sum.updated_at = PN_UTILS.nowIso();
    } else {
      sum = {
        id: nextId('summaries'),
        author_id: user.id,
        article_id: Number(articleId),
        content: text,
        is_shared_with_recipients: shareToggle,
        updated_at: PN_UTILS.nowIso(),
      };
      state.summaries.push(sum);
    }
    persist();
    return { ok: true, summary: sum };
  }

  function deleteSummary(user, summaryId) {
    const sum = state.summaries.find((s) => s.id === Number(summaryId));
    if (!sum || sum.author_id !== user.id) {
      return { ok: false, error: 'فقط نویسنده خلاصه مجاز به حذف آن است.' };
    }
    state.summary_attachments
      .filter((a) => a.summary_id === sum.id)
      .forEach((a) => enqueueOrphanFile(a.file_path, 'summary_deleted'));
    state.summary_attachments = state.summary_attachments.filter((a) => a.summary_id !== sum.id);
    state.summaries = state.summaries.filter((s) => s.id !== sum.id);
    persist();
    return { ok: true };
  }

  function addSummaryAttachment(user, summaryId, { original_filename, mime_type, file_size }) {
    const sum = state.summaries.find((s) => s.id === Number(summaryId));
    if (!sum || sum.author_id !== user.id) {
      return { ok: false, error: 'خلاصه موردنظر یافت نشد یا متعلق به شما نیست.' };
    }
    if (getArticleAccess(user, sum.article_id) === 'none') {
      return { ok: false, error: 'پس از لغو اشتراک امکان افزودن پیوست جدید وجود ندارد. (BR-32)' };
    }
    const existing = state.summary_attachments.filter((a) => a.summary_id === sum.id);
    if (existing.length >= PN_CONFIG.LIMITS.MAX_ATTACHMENTS) {
      return { ok: false, error: 'حداکثر ۳ فایل پیوست برای هر خلاصه مجاز است. (BR-28)' };
    }
    const fname = String(original_filename || '').trim();
    const ext = fname.includes('.') ? `.${fname.split('.').pop().toLowerCase()}` : '';
    if (!PN_CONFIG.LIMITS.ALLOWED_ATTACHMENT_EXT.includes(ext)) {
      return {
        ok: false,
        error: 'فرمت مجاز پیوست فقط PDF، PNG، JPG/JPEG، DOCX و TXT است. (BR-28)',
      };
    }
    if (Number(file_size) > PN_CONFIG.LIMITS.ATTACHMENT_MAX_BYTES) {
      return { ok: false, error: 'حداکثر حجم هر پیوست ۵ مگابایت است. (BR-28)' };
    }
    const att = {
      id: nextId('summary_attachments'),
      summary_id: sum.id,
      file_path: `private_media/summaries/sum_${sum.id}_${PN_UTILS.generateUuid().slice(0, 8)}${ext}`,
      original_filename: fname,
      mime_type: mime_type || 'application/octet-stream',
      file_size: Number(file_size) || 1024,
      uploaded_at: PN_UTILS.nowIso(),
    };
    state.summary_attachments.push(att);
    persist();
    return { ok: true, attachment: att };
  }

  function deleteSummaryAttachment(user, attachmentId) {
    const att = state.summary_attachments.find((a) => a.id === Number(attachmentId));
    if (!att) return { ok: false, error: 'پیوست یافت نشد.' };
    const sum = state.summaries.find((s) => s.id === att.summary_id);
    if (!sum || sum.author_id !== user.id) {
      return { ok: false, error: 'فقط نویسنده خلاصه مجاز به حذف پیوست است.' };
    }
    enqueueOrphanFile(att.file_path, 'attachment_deleted');
    state.summary_attachments = state.summary_attachments.filter((a) => a.id !== att.id);
    persist();
    return { ok: true };
  }

  function addPersonalNote(user, articleId, content) {
    if (getArticleAccess(user, articleId) === 'none') {
      return { ok: false, error: 'دسترسی به این مقاله وجود ندارد.' };
    }
    const text = String(content || '').trim();
    if (!text) return { ok: false, error: 'متن یادداشت نمی‌تواند خالی باشد.' };
    if (text.length > PN_CONFIG.LIMITS.NOTE_MAX) {
      return { ok: false, error: 'حداکثر طول یادداشت شخصی ۲۰۰۰ کاراکتر است. (BR-27)' };
    }
    const now = PN_UTILS.nowIso();
    const note = {
      id: nextId('personal_notes'),
      author_id: user.id,
      article_id: Number(articleId),
      content: text,
      created_at: now,
      updated_at: now,
    };
    state.personal_notes.push(note);
    persist();
    return { ok: true, note };
  }

  function updatePersonalNote(user, noteId, content) {
    const note = state.personal_notes.find((n) => n.id === Number(noteId));
    if (!note || note.author_id !== user.id) {
      return { ok: false, error: 'یادداشت یافت نشد.' };
    }
    if (getArticleAccess(user, note.article_id) === 'none') {
      return { ok: false, error: 'پس از لغو اشتراک امکان ویرایش یادداشت وجود ندارد. (BR-32)' };
    }
    const text = String(content || '').trim();
    if (!text || text.length > PN_CONFIG.LIMITS.NOTE_MAX) {
      return { ok: false, error: 'متن یادداشت نامعتبر است (حداکثر ۲۰۰۰ کاراکتر).' };
    }
    note.content = text;
    note.updated_at = PN_UTILS.nowIso();
    persist();
    return { ok: true, note };
  }

  function deletePersonalNote(user, noteId) {
    const note = state.personal_notes.find((n) => n.id === Number(noteId));
    if (!note || note.author_id !== user.id) {
      return { ok: false, error: 'یادداشت یافت نشد.' };
    }
    state.personal_notes = state.personal_notes.filter((n) => n.id !== note.id);
    persist();
    return { ok: true };
  }

  // ==================== COMMENTS & RATINGS (FR-21, FR-22, BR-29..BR-31) ====================

  function addComment(user, articleId, { content, section_title, page_number, quoted_text }) {
    if (!canFeedbackArticle(user, articleId)) {
      return { ok: false, error: 'شما مجوز ثبت دیدگاه روی این مقاله را ندارید. (BR-29)' };
    }
    const text = String(content || '').trim();
    if (!text) return { ok: false, error: 'متن دیدگاه الزامی است.' };
    if (text.length > PN_CONFIG.LIMITS.COMMENT_MAX) {
      return { ok: false, error: 'حداکثر طول دیدگاه ۲۰۰۰ کاراکتر است. (BR-29)' };
    }
    const sec = PN_UTILS.emptyToNull(section_title);
    const quote = PN_UTILS.emptyToNull(quoted_text);
    const pageNum = page_number ? Number(page_number) : null;
    if (sec && sec.length > PN_CONFIG.LIMITS.SECTION_TITLE_MAX) {
      return { ok: false, error: 'عنوان بخش حداکثر ۱۰۰ کاراکتر است.' };
    }
    if (quote && quote.length > PN_CONFIG.LIMITS.QUOTED_TEXT_MAX) {
      return { ok: false, error: 'متن نقل‌قول حداکثر ۳۰۰ کاراکتر است.' };
    }
    if (pageNum !== null && (!Number.isInteger(pageNum) || pageNum <= 0)) {
      return { ok: false, error: 'شماره صفحه باید عدد صحیح مثبت باشد.' };
    }
    const comment = {
      id: nextId('comments'),
      author_id: user.id,
      article_id: Number(articleId),
      content: text,
      section_title: sec,
      page_number: pageNum,
      quoted_text: quote,
      is_edited: false,
      created_at: PN_UTILS.nowIso(),
    };
    state.comments.push(comment);
    persist();
    return { ok: true, comment };
  }

  function editComment(user, commentId, { content, section_title, page_number, quoted_text }) {
    const c = state.comments.find((item) => item.id === Number(commentId));
    if (!c) return { ok: false, error: 'دیدگاه یافت نشد.' };
    if (c.author_id !== user.id || !canFeedbackArticle(user, c.article_id)) {
      return { ok: false, error: 'فقط نویسنده دیدگاه با دسترسی فعال مجاز به ویرایش آن است.' };
    }
    const text = String(content || '').trim();
    if (!text || text.length > PN_CONFIG.LIMITS.COMMENT_MAX) {
      return { ok: false, error: 'متن دیدگاه نامعتبر است (حداکثر ۲۰۰۰ کاراکتر).' };
    }
    const pageNum = page_number ? Number(page_number) : null;
    if (pageNum !== null && (!Number.isInteger(pageNum) || pageNum <= 0)) {
      return { ok: false, error: 'شماره صفحه باید عدد صحیح مثبت باشد.' };
    }
    c.content = text;
    c.section_title = PN_UTILS.emptyToNull(section_title);
    c.page_number = pageNum;
    c.quoted_text = PN_UTILS.emptyToNull(quoted_text);
    c.is_edited = true;
    persist();
    return { ok: true, comment: c };
  }

  function deleteComment(user, commentId) {
    const c = state.comments.find((item) => item.id === Number(commentId));
    if (!c) return { ok: false, error: 'دیدگاه یافت نشد.' };
    const article = getArticleById(c.article_id);
    const isAdmin = user.role === 'admin' && user.is_active;
    const isOwner = article && article.owner_id === user.id;
    const isAuthorActive = c.author_id === user.id && canFeedbackArticle(user, c.article_id);
    if (!isAdmin && !isOwner && !isAuthorActive) {
      return { ok: false, error: 'شما مجوز حذف این دیدگاه را ندارید. (BR-30)' };
    }
    state.comments = state.comments.filter((item) => item.id !== c.id);
    persist();
    return { ok: true };
  }

  function saveReviewRating(user, articleId, { novelty, methodology, clarity, relevance, comment_text }) {
    if (!canFeedbackArticle(user, articleId)) {
      return { ok: false, error: 'شما مجوز ثبت ارزیابی روی این مقاله را ندارید. (BR-31)' };
    }
    const vals = [novelty, methodology, clarity, relevance].map(Number);
    if (vals.some((v) => !Number.isInteger(v) || v < 1 || v > 5)) {
      return { ok: false, error: 'امتیاز هر ۴ معیار باید عددی صحیح بین ۱ تا ۵ باشد. (BR-31)' };
    }
    const note = PN_UTILS.emptyToNull(comment_text);
    if (note && note.length > PN_CONFIG.LIMITS.RATING_COMMENT_MAX) {
      return { ok: false, error: 'متن نقد ارزیابی حداکثر ۱۰۰۰ کاراکتر است.' };
    }
    let rec = state.review_ratings.find(
      (r) => r.author_id === user.id && r.article_id === Number(articleId)
    );
    if (rec) {
      rec.novelty = vals[0];
      rec.methodology = vals[1];
      rec.clarity = vals[2];
      rec.relevance = vals[3];
      rec.comment_text = note;
      rec.updated_at = PN_UTILS.nowIso();
    } else {
      rec = {
        id: nextId('review_ratings'),
        author_id: user.id,
        article_id: Number(articleId),
        novelty: vals[0],
        methodology: vals[1],
        clarity: vals[2],
        relevance: vals[3],
        comment_text: note,
        updated_at: PN_UTILS.nowIso(),
      };
      state.review_ratings.push(rec);
    }
    persist();
    return { ok: true, rating: rec };
  }

  function getArticleRatingStats(articleId) {
    const list = state.review_ratings.filter((r) => r.article_id === Number(articleId));
    if (!list.length) {
      return { count: 0, novelty: null, methodology: null, clarity: null, relevance: null, overall: null };
    }
    const avg = (k) => list.reduce((acc, r) => acc + r[k], 0) / list.length;
    const n = avg('novelty');
    const m = avg('methodology');
    const c = avg('clarity');
    const rel = avg('relevance');
    const overall = (n + m + c + rel) / 4;
    return {
      count: list.length,
      novelty: Number(n.toFixed(2)),
      methodology: Number(m.toFixed(2)),
      clarity: Number(c.toFixed(2)),
      relevance: Number(rel.toFixed(2)),
      overall: Number(overall.toFixed(2)),
    };
  }

  // ==================== ADMIN MANAGEMENT (FR-23..FR-26, BR-04, BR-05, BR-13) ====================

  function countActiveAdmins() {
    return state.users.filter((u) => u.role === 'admin' && u.is_active).length;
  }

  function toggleUserActive(admin, targetUserId) {
    if (!admin || admin.role !== 'admin') return { ok: false, error: 'دسترسی غیرمجاز.' };
    const target = getUserById(targetUserId);
    if (!target) return { ok: false, error: 'کاربر یافت نشد.' };
    if (target.id === admin.id) {
      return { ok: false, error: 'ادمین نمی‌تواند حساب خودش را غیرفعال کند. (BR-05)' };
    }
    if (target.role === 'admin' && target.is_active && countActiveAdmins() <= 1) {
      return { ok: false, error: 'غیرفعال‌سازی آخرین ادمین فعال سامانه مجاز نیست. (BR-05)' };
    }
    target.is_active = !target.is_active;
    persist();
    return { ok: true, user: target };
  }

  function changeUserRole(admin, targetUserId, newRole) {
    if (!admin || admin.role !== 'admin') return { ok: false, error: 'دسترسی غیرمجاز.' };
    if (!PN_CONFIG.ENUMS.ROLES.includes(newRole)) return { ok: false, error: 'نقش نامعتبر است.' };
    const target = getUserById(targetUserId);
    if (!target) return { ok: false, error: 'کاربر یافت نشد.' };
    if (target.id === admin.id) {
      return { ok: false, error: 'ادمین نمی‌تواند نقش خودش را تغییر دهد. (BR-05)' };
    }
    if (target.role === 'admin' && newRole === 'researcher' && target.is_active && countActiveAdmins() <= 1) {
      return { ok: false, error: 'تنزل نقش آخرین ادمین فعال مجاز نیست. (BR-05)' };
    }

    let revokedSharesCount = 0;
    // BR-04: Promoting researcher -> admin revokes received shares and deletes their ReadingRecords
    if (target.role === 'researcher' && newRole === 'admin') {
      const received = state.article_shares.filter(
        (s) => s.recipient_id === target.id && s.is_active
      );
      received.forEach((s) => {
        applyRevokeSideEffects(s);
        revokedSharesCount++;
      });
    }
    target.role = newRole;
    persist();
    return { ok: true, user: target, revokedSharesCount };
  }

  function createCategory(admin, name) {
    if (!admin || admin.role !== 'admin') return { ok: false, error: 'دسترسی غیرمجاز.' };
    const clean = String(name || '').trim();
    if (!clean || clean.length > 100) {
      return { ok: false, error: 'نام دسته‌بندی الزامی و حداکثر ۱۰۰ کاراکتر است.' };
    }
    if (state.categories.some((c) => c.name.trim().toLowerCase() === clean.toLowerCase())) {
      return { ok: false, error: 'دسته‌بندی با این نام قبلاً ثبت شده است.' };
    }
    const cat = {
      id: nextId('categories'),
      name: clean,
      is_active: true,
      created_at: PN_UTILS.nowIso(),
    };
    state.categories.push(cat);
    persist();
    return { ok: true, category: cat };
  }

  function updateCategory(admin, catId, { name, is_active }) {
    if (!admin || admin.role !== 'admin') return { ok: false, error: 'دسترسی غیرمجاز.' };
    const cat = getCategoryById(catId);
    if (!cat) return { ok: false, error: 'دسته‌بندی یافت نشد.' };
    if (name !== undefined) {
      const clean = String(name).trim();
      if (!clean || clean.length > 100) return { ok: false, error: 'نام دسته‌بندی نامعتبر است.' };
      if (
        state.categories.some(
          (c) => c.id !== cat.id && c.name.trim().toLowerCase() === clean.toLowerCase()
        )
      ) {
        return { ok: false, error: 'دسته‌بندی تکراری است.' };
      }
      cat.name = clean;
    }
    if (is_active !== undefined) {
      cat.is_active = Boolean(is_active);
    }
    persist();
    return { ok: true, category: cat };
  }

  function deleteCategory(admin, catId) {
    if (!admin || admin.role !== 'admin') return { ok: false, error: 'دسترسی غیرمجاز.' };
    const cat = getCategoryById(catId);
    if (!cat) return { ok: false, error: 'دسته‌بندی یافت نشد.' };
    const linked = state.articles.filter((a) => a.category_id === cat.id).length;
    if (linked > 0) {
      return {
        ok: false,
        error: `این دسته‌بندی دارای ${linked} مقاله است و طبق قاعده BR-13 (PROTECT) قابل حذف نیست؛ فقط می‌توانید آن را غیرفعال کنید.`,
      };
    }
    state.categories = state.categories.filter((c) => c.id !== cat.id);
    persist();
    return { ok: true };
  }

  // ==================== ADMIN ANALYTICAL REPORTS (FR-27: R-01..R-04) ====================

  /** R-01: Category Distribution (LEFT OUTER JOIN including 0-article categories) */
  function getReportR01({ includeInactive = true } = {}) {
    const cats = state.categories.filter((c) => includeInactive || c.is_active);
    const totalArticles = state.articles.filter((a) =>
      cats.some((c) => c.id === a.category_id)
    ).length;

    return cats
      .map((c) => {
        const count = state.articles.filter((a) => a.category_id === c.id).length;
        const pct = totalArticles > 0 ? Number(((count / totalArticles) * 100).toFixed(1)) : 0.0;
        return {
          category_id: c.id,
          name: c.name,
          is_active: c.is_active,
          article_count: count,
          percentage: pct,
        };
      })
      .sort((a, b) => b.article_count - a.article_count || a.category_id - b.category_id);
  }

  /** R-02: Reading Status, CompletionRate & AvgDays per Category */
  function getReportR02({ includeInactive = true } = {}) {
    const cats = state.categories.filter((c) => includeInactive || c.is_active);
    return cats.map((c) => {
      const catArticleIds = new Set(
        state.articles.filter((a) => a.category_id === c.id).map((a) => a.id)
      );
      const recs = state.reading_records.filter((r) => catArticleIds.has(r.article_id));
      const queued = recs.filter((r) => r.status === 'queued').length;
      const reading = recs.filter((r) => r.status === 'reading').length;
      const completedRecs = recs.filter((r) => r.status === 'completed');
      const completed = completedRecs.length;
      const total = recs.length;
      const completionRate = total > 0 ? Number(((completed / total) * 100).toFixed(1)) : 0.0;

      let avgDays = null;
      if (completed > 0) {
        const validDurations = completedRecs
          .filter((r) => r.started_at && r.finished_at)
          .map((r) => {
            const diffMs = new Date(r.finished_at).getTime() - new Date(r.started_at).getTime();
            return Math.max(0, diffMs / (1000 * 60 * 60 * 24));
          });
        if (validDurations.length > 0) {
          const mean = validDurations.reduce((a, b) => a + b, 0) / validDurations.length;
          avgDays = Number(mean.toFixed(1));
        }
      }

      return {
        category_id: c.id,
        name: c.name,
        is_active: c.is_active,
        queued,
        reading,
        completed,
        total_records: total,
        completion_rate: completionRate,
        avg_days: avgDays, // null => display "قابل محاسبه نیست"
      };
    });
  }

  /** R-03: User Activity Scorecard (without exposing private content) */
  function getReportR03({ roleFilter = 'all' } = {}) {
    return state.users
      .filter((u) => roleFilter === 'all' || u.role === roleFilter)
      .map((u) => {
        const ownedIds = new Set(state.articles.filter((a) => a.owner_id === u.id).map((a) => a.id));
        const activeSharesOut = state.article_shares.filter(
          (s) => ownedIds.has(s.article_id) && s.is_active
        ).length;
        const revokedSharesOut = state.article_shares.filter(
          (s) => ownedIds.has(s.article_id) && !s.is_active
        ).length;
        const summariesCount = state.summaries.filter((s) => s.author_id === u.id).length;
        const commentsCount = state.comments.filter((c) => c.author_id === u.id).length;
        return {
          user_id: u.id,
          username: u.username,
          display_name: u.display_name,
          role: u.role,
          is_active: u.is_active,
          articles_count: ownedIds.size,
          active_shares: activeSharesOut,
          revoked_shares: revokedSharesOut,
          summaries_count: summariesCount,
          comments_count: commentsCount,
        };
      })
      .sort((a, b) => b.articles_count - a.articles_count || a.user_id - b.user_id);
  }

  /** R-04: Top 10 Most Interactive Articles with 4-tier tie-breaker */
  function getReportR04({ categoryId = null } = {}) {
    return state.articles
      .filter((a) => !categoryId || a.category_id === Number(categoryId))
      .map((a) => {
        const activeShares = state.article_shares.filter(
          (s) => s.article_id === a.id && s.is_active
        ).length;
        const commentsCount = state.comments.filter((c) => c.article_id === a.id).length;
        const ratingStats = getArticleRatingStats(a.id);
        const interaction = activeShares + commentsCount + ratingStats.count;
        const cat = getCategoryById(a.category_id);
        const owner = getUserById(a.owner_id);
        return {
          article_id: a.id,
          title: a.title,
          category_name: cat ? cat.name : '—',
          owner_name: owner ? owner.display_name : '—',
          active_shares: activeShares,
          comments_count: commentsCount,
          ratings_count: ratingStats.count,
          interaction_score: interaction,
          overall_average: ratingStats.overall, // null => "بدون ارزیابی"
        };
      })
      .sort((a, b) => {
        if (b.interaction_score !== a.interaction_score) {
          return b.interaction_score - a.interaction_score;
        }
        if (b.ratings_count !== a.ratings_count) {
          return b.ratings_count - a.ratings_count;
        }
        // OverallAverage DESC NULLS LAST
        if (a.overall_average === null && b.overall_average !== null) return 1;
        if (a.overall_average !== null && b.overall_average === null) return -1;
        if (a.overall_average !== null && b.overall_average !== null && b.overall_average !== a.overall_average) {
          return b.overall_average - a.overall_average;
        }
        return a.article_id - b.article_id;
      })
      .slice(0, 10);
  }

  return {
    init,
    resetToSeed,
    getState,
    getUserById,
    findUserByIdentifier,
    loginUser,
    registerUser,
    updateProfile,
    changePassword,
    getArticleById,
    getCategoryById,
    getActiveShare,
    getArticleAccess,
    canCreateArticle,
    canFeedbackArticle,
    getAccessibleArticles,
    createArticle,
    updateArticle,
    getDeleteImpact,
    deleteArticle,
    getReadingRecord,
    setReadingStatus,
    shareArticle,
    updateSharePermission,
    revokeShare,
    leaveSharedArticle,
    saveSummary,
    deleteSummary,
    addSummaryAttachment,
    deleteSummaryAttachment,
    addPersonalNote,
    updatePersonalNote,
    deletePersonalNote,
    addComment,
    editComment,
    deleteComment,
    saveReviewRating,
    getArticleRatingStats,
    toggleUserActive,
    changeUserRole,
    createCategory,
    updateCategory,
    deleteCategory,
    getReportR01,
    getReportR02,
    getReportR03,
    getReportR04,
  };
})();
