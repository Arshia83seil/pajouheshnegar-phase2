/**
 * PajouheshNegar — Articles Exploration, Multi-Filter & Pagination Controller (FR-09)
 * Strictly searches DB text fields: title, authors, abstract, keywords, and user's own summary (no PDF OCR).
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const user = PN_AUTH.enforceGuard({ requireAuth: true });
  if (!user) return;

  PN_UI.renderShell({
    activeNav: 'articles',
    breadcrumbs: [
      { label: 'داشبورد', href: 'dashboard.html' },
      { label: 'مقالات من و کاوش' },
    ],
  });

  if (PN_STORE.canCreateArticle(user)) {
    document.getElementById('articles-head-actions').innerHTML =
      `<a class="btn btn-primary" href="create.html">${PN_UI.icon('plus')} ثبت مقاله جدید</a>`;
  }

  const st = PN_STORE.getState();
  const catSelect = document.getElementById('filter-category');
  st.categories.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = String(c.id);
    opt.textContent = c.is_active ? c.name : `${c.name} (غیرفعال)`;
    catSelect.appendChild(opt);
  });

  const qInput = document.getElementById('filter-q');
  const scopeSel = document.getElementById('filter-scope');
  const statusSel = document.getElementById('filter-status');
  const yearSel = document.getElementById('filter-year');
  const sortSel = document.getElementById('filter-sort');
  [...new Set(st.articles.map((a) => a.publication_year))].sort((a, b) => b - a).forEach((y) => { const o = document.createElement('option'); o.value = String(y); o.textContent = String(y); yearSel.appendChild(o); });
  const countEl = document.getElementById('articles-count-label');
  const gridEl = document.getElementById('articles-list-grid');
  const pagEl = document.getElementById('articles-pagination');

  let currentPage = 1;

  function render() {
    const query = qInput.value.trim().toLowerCase();
    const scope = scopeSel.value;
    const catVal = catSelect.value;
    const statusVal = statusSel.value;
    const sortVal = sortSel.value;

    let items = PN_STORE.getAccessibleArticles(user);

    if (scope === 'owned') items = items.filter((a) => a.owner_id === user.id);
    if (scope === 'shared') items = items.filter((a) => a.owner_id !== user.id);
    if (catVal !== 'all') items = items.filter((a) => a.category_id === Number(catVal));
    if (yearSel.value !== 'all') items = items.filter((a) => a.publication_year === Number(yearSel.value));

    if (statusVal !== 'all') {
      items = items.filter((a) => {
        const rec = PN_STORE.getReadingRecord(user.id, a.id);
        if (statusVal === 'none') return !rec;
        return rec && rec.status === statusVal;
      });
    }

    if (query) {
      items = items.filter((a) => {
        const ownSummary = st.summaries.find(
          (s) => s.article_id === a.id && s.author_id === user.id
        );
        const haystack = [
          a.title,
          a.authors,
          a.abstract || '',
          a.keywords || '',
          ownSummary ? ownSummary.content : '',
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(query);
      });
    }

    items.sort((a, b) => {
      if (sortVal === 'year_desc') return b.publication_year - a.publication_year || b.id - a.id;
      if (sortVal === 'title_asc') return a.title.localeCompare(b.title, 'fa');
      if (sortVal === 'rating_desc') {
        const ra = PN_STORE.getArticleRatingStats(a.id).overall ?? -1;
        const rb = PN_STORE.getArticleRatingStats(b.id).overall ?? -1;
        return rb - ra || b.id - a.id;
      }
      return new Date(b.created_at) - new Date(a.created_at);
    });

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / PN_CONFIG.PAGE_SIZE));
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * PN_CONFIG.PAGE_SIZE;
    const pageItems = items.slice(start, start + PN_CONFIG.PAGE_SIZE);

    countEl.textContent = `نمایش ${pageItems.length} از ${total} مقاله (صفحه ${currentPage} از ${totalPages} — ۱۰ رکورد در هر صفحه)`;

    if (!pageItems.length) {
      gridEl.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1;">مقاله‌ای مطابق فیلترهای انتخاب‌شده یافت نشد.</div>';
      pagEl.innerHTML = '';
      return;
    }

    gridEl.innerHTML = pageItems
      .map((a) => {
        const cat = PN_STORE.getCategoryById(a.category_id);
        const rec = PN_STORE.getReadingRecord(user.id, a.id);
        const stats = PN_STORE.getArticleRatingStats(a.id);
        const isOwner = a.owner_id === user.id;
        const share = !isOwner ? PN_STORE.getActiveShare(a.id, user.id) : null;
        return `
          <article class="glass-card article-card">
            <div style="display:flex;justify-content:space-between;gap:0.45rem;flex-wrap:wrap;">
              <span class="badge ${isOwner ? 'badge-primary' : 'badge-accent'}">
                ${isOwner ? 'مالک' : PN_CONFIG.LABELS.SHARE_PERMISSION[share?.permission_level || 'view_only']}
              </span>
              ${rec ? PN_UI.statusBadge(rec.status) : '<span class="badge badge-muted">بدون وضعیت</span>'}
            </div>
            <h3 class="article-title">
              <a href="detail.html?id=${a.id}">${PN_UTILS.escapeHtml(a.title)}</a>
            </h3>
            <div class="article-meta">
              <span>${PN_UTILS.escapeHtml(a.authors)}</span>
              <span>· ${a.publication_year}</span>
              <span>· ${PN_UTILS.escapeHtml(cat ? cat.name : '—')}</span>
            </div>
            ${
              a.doi
                ? `<div class="soft ltr" style="font-size:0.75rem;font-family:var(--font-mono);">DOI: ${PN_UTILS.escapeHtml(a.doi)}</div>`
                : ''
            }
            <div class="article-footer">
              <span class="soft" style="font-size:0.8rem;">
                <span aria-label="${stats.overall !== null ? `امتیاز ${stats.overall} از ۵ با ${stats.count} رأی` : 'بدون ارزیابی'}">${PN_UI.icon('star')} ${stats.overall !== null ? `${stats.overall} (${stats.count})` : 'بدون ارزیابی'}</span>
              </span>
              <div style="display:flex;gap:0.35rem;">
                <a class="btn btn-secondary btn-sm" href="detail.html?id=${a.id}">جزئیات</a>
                ${isOwner ? `<a class="btn btn-ghost btn-sm" href="edit.html?id=${a.id}">ویرایش</a>` : ''}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    PN_UI.renderPagination(pagEl, currentPage, totalPages, (nextPage) => {
      currentPage = nextPage;
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  [qInput, scopeSel, catSelect, statusSel, yearSel, sortSel].forEach((el) => {
    el.addEventListener('input', () => {
      currentPage = 1;
      render();
    });
    el.addEventListener('change', () => {
      currentPage = 1;
      render();
    });
  });

  document.getElementById('btn-clear-filters').addEventListener('click', () => {
    qInput.value = '';
    scopeSel.value = 'all';
    catSelect.value = 'all';
    statusSel.value = 'all';
    yearSel.value = 'all';
    sortSel.value = 'newest';
    currentPage = 1;
    render();
  });

  render();
});
