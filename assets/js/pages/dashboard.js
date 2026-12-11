/**
 * PajouheshNegar — Dashboard Controller (dashboard.html)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const user = PN_AUTH.enforceGuard({ requireAuth: true });
  if (!user) return;

  PN_UI.renderShell({
    activeNav: 'dashboard',
    breadcrumbs: [{ label: 'داشبورد' }],
  });

  document.getElementById('dash-greeting').textContent = `سلام، ${user.display_name}`;

  const actionsEl = document.getElementById('dash-actions');
  if (PN_STORE.canCreateArticle(user)) {
    actionsEl.innerHTML = `
      <a class="btn btn-primary" href="articles/create.html">${PN_UI.icon('plus')} ثبت مقاله جدید</a>
      <a class="btn btn-secondary" href="reading-list.html">فهرست مطالعه</a>
    `;
  } else {
    actionsEl.innerHTML = `<a class="btn btn-primary" href="admin-panel/reports.html">بازگشت به گزارش‌های ادمین</a>`;
    document.getElementById('dash-role-notice').innerHTML = `
      <div class="alert alert-info">
        طبق قاعده <strong>BR-04</strong>، مدیر سیستم (ادمین) مالکیت مقالات ثبت‌شده پیش از ارتقا را حفظ می‌کند، اما مجاز به ثبت مقاله جدید یا دریافت اشتراک جدید نیست.
      </div>
    `;
  }

  const st = PN_STORE.getState();
  const accessible = PN_STORE.getAccessibleArticles(user);
  const owned = accessible.filter((a) => a.owner_id === user.id);
  const shared = accessible.filter((a) => a.owner_id !== user.id);
  const myRecords = st.reading_records.filter((r) => r.user_id === user.id);
  const queued = myRecords.filter((r) => r.status === 'queued').length;
  const reading = myRecords.filter((r) => r.status === 'reading').length;
  const completed = myRecords.filter((r) => r.status === 'completed').length;
  const mySummaries = st.summaries.filter((s) => s.author_id === user.id).length;

  document.getElementById('dash-kpis').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">مقالات ثبت‌شده من</div>
      <div class="kpi-value">${owned.length}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">اشتراک‌گذاری‌شده با من</div>
      <div class="kpi-value">${shared.length}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">مطالعه تکمیل‌شده</div>
      <div class="kpi-value">${completed}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">خلاصه‌های نوشته‌شده</div>
      <div class="kpi-value">${mySummaries}</div>
    </div>
  `;

  PN_CHARTS.renderDonut(
    document.getElementById('dash-status-chart'),
    [
      { label: 'در صف مطالعه', value: queued, color: '#6C757D' },
      { label: 'در حال مطالعه', value: reading, color: '#2F6690' },
      { label: 'تکمیل‌شده', value: completed, color: '#1E7E6C' },
    ],
    'رکورد مطالعه'
  );

  const catCounts = new Map();
  accessible.forEach((a) => {
    const cat = PN_STORE.getCategoryById(a.category_id);
    const name = cat ? cat.name : 'نامشخص';
    catCounts.set(name, (catCounts.get(name) || 0) + 1);
  });
  PN_CHARTS.renderHorizontalBars(
    document.getElementById('dash-category-chart'),
    Array.from(catCounts.entries()).map(([label, value]) => ({ label, value })),
    ' مقاله'
  );

  const recent = [...accessible]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 6);

  const listEl = document.getElementById('dash-recent-articles');
  if (!recent.length) {
    listEl.innerHTML = '<div class="empty-state" style="grid-column:1/-1;">هنوز مقاله‌ای در دسترس شما نیست. نخستین مقاله را ثبت کنید!</div>';
    return;
  }

  listEl.innerHTML = recent
    .map((a) => {
      const cat = PN_STORE.getCategoryById(a.category_id);
      const rec = PN_STORE.getReadingRecord(user.id, a.id);
      const stats = PN_STORE.getArticleRatingStats(a.id);
      const isOwner = a.owner_id === user.id;
      return `
        <article class="glass-card article-card">
          <div style="display:flex;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
            <span class="badge ${isOwner ? 'badge-primary' : 'badge-accent'}">${isOwner ? 'مالک مقاله' : 'اشتراکی'}</span>
            ${rec ? PN_UI.statusBadge(rec.status) : '<span class="badge badge-muted">بدون وضعیت مطالعه</span>'}
          </div>
          <h3 class="article-title">
            <a href="articles/detail.html?id=${a.id}">${PN_UTILS.escapeHtml(a.title)}</a>
          </h3>
          <div class="article-meta">
            <span>${PN_UTILS.escapeHtml(a.authors)}</span>
            <span>· ${a.publication_year}</span>
            <span>· ${PN_UTILS.escapeHtml(cat ? cat.name : '—')}</span>
          </div>
          <div class="article-footer">
            <span class="soft" style="font-size:0.8rem;">
              <span aria-label="${stats.overall !== null ? `امتیاز ${stats.overall} از ۵ با ${stats.count} رأی` : 'بدون ارزیابی'}">${PN_UI.icon('star')} ${stats.overall !== null ? `${stats.overall} (${stats.count})` : 'بدون ارزیابی'}</span>
            </span>
            <a class="btn btn-secondary btn-sm" href="articles/detail.html?id=${a.id}">مشاهده مقاله</a>
          </div>
        </article>
      `;
    })
    .join('');
  // Activity Timeline derived strictly from Mock JSON tables (PART 16)
  const tlEl = document.getElementById('dash-timeline');
  if (tlEl) {
    const events = [];
    myRecords.forEach((r) => {
      const art = PN_STORE.getArticleById(r.article_id);
      if (!art) return;
      const ts = r.finished_at || r.started_at || r.added_at;
      events.push({
        ts,
        text: `وضعیت مطالعه «${art.title}»: ${PN_CONFIG.LABELS.READING_STATUS[r.status] || r.status}`,
        href: `articles/detail.html?id=${art.id}`,
      });
    });
    st.summaries
      .filter((s) => s.author_id === user.id)
      .forEach((s) => {
        const art = PN_STORE.getArticleById(s.article_id);
        if (!art) return;
        events.push({
          ts: s.updated_at,
          text: `به‌روزرسانی خلاصه اختصاصی برای «${art.title}»`,
          href: `articles/detail.html?id=${art.id}`,
        });
      });
    st.review_ratings
      .filter((rr) => rr.author_id === user.id)
      .forEach((rr) => {
        const art = PN_STORE.getArticleById(rr.article_id);
        if (!art) return;
        const avg = ((rr.novelty + rr.methodology + rr.clarity + rr.relevance) / 4).toFixed(2);
        events.push({
          ts: rr.updated_at,
          text: `ثبت ارزیابی چهارمعیاره (${avg} / ۵) برای «${art.title}»`,
          href: `articles/detail.html?id=${art.id}`,
        });
      });

    events.sort((a, b) => new Date(b.ts) - new Date(a.ts));
    const topEvents = events.slice(0, 6);
    tlEl.innerHTML = topEvents.length
      ? topEvents
          .map(
            (ev) => `
          <div class="timeline-item">
            <span class="timeline-dot" aria-hidden="true"></span>
            <div style="display:flex;justify-content:space-between;gap:0.75rem;flex-wrap:wrap;align-items:center;">
              <a href="${PN_UTILS.escapeHtml(ev.href)}" style="font-weight:700;color:var(--color-text-primary);">${PN_UTILS.escapeHtml(ev.text)}</a>
              <span class="soft" style="font-size:0.76rem;">${PN_UTILS.formatDate(ev.ts)}</span>
            </div>
          </div>`
          )
          .join('')
      : '<div class="empty-state">هنوز فعالیتی ثبت نشده است.</div>';
  }

});
