/**
 * PajouheshNegar — Personal Reading List Controller (FR-16..18, BR-25, BR-26)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const user = PN_AUTH.enforceGuard({ requireAuth: true });
  if (!user) return;

  PN_UI.renderShell({
    activeNav: 'reading-list',
    breadcrumbs: [
      { label: 'داشبورد', href: 'dashboard.html' },
      { label: 'فهرست مطالعه من' },
    ],
  });

  let activeFilter = 'all';

  function render() {
    const records = PN_STORE.getState()
      .reading_records.filter((r) => r.user_id === user.id)
      .filter((r) => activeFilter === 'all' || r.status === activeFilter)
      .sort((a, b) => new Date(b.added_at) - new Date(a.added_at));

    const box = document.getElementById('reading-list-table');
    if (!records.length) {
      box.innerHTML = '<div class="empty-state">رکوردی در این وضعیت مطالعه ثبت نشده است.</div>';
      return;
    }

    box.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>عنوان مقاله</th>
            <th>دسته‌بندی</th>
            <th>وضعیت فعلی</th>
            <th>تغییر وضعیت (BR-25/26)</th>
            <th>شروع / پایان</th>
          </tr>
        </thead>
        <tbody>
          ${records
            .map((r) => {
              const a = PN_STORE.getArticleById(r.article_id);
              if (!a) return '';
              const cat = PN_STORE.getCategoryById(a.category_id);
              return `
                <tr>
                  <td>
                    <a href="articles/detail.html?id=${a.id}" style="font-weight:700;">${PN_UTILS.escapeHtml(a.title)}</a>
                    <div class="soft" style="font-size:0.78rem;">${PN_UTILS.escapeHtml(a.authors)} · ${a.publication_year}</div>
                  </td>
                  <td><span class="badge badge-muted">${PN_UTILS.escapeHtml(cat ? cat.name : '—')}</span></td>
                  <td>${PN_UI.statusBadge(r.status)}</td>
                  <td>
                    <select aria-label="انتخاب وضعیت یا سطح دسترسی" class="form-control" style="min-width:155px;padding:0.35rem 0.6rem;font-size:0.82rem;" data-rl-status="${a.id}">
                      <option value="queued" ${r.status === 'queued' ? 'selected' : ''}>در صف مطالعه</option>
                      <option value="reading" ${r.status === 'reading' ? 'selected' : ''}>در حال مطالعه</option>
                      <option value="completed" ${r.status === 'completed' ? 'selected' : ''}>تکمیل‌شده</option>
                    </select>
                  </td>
                  <td style="font-size:0.78rem;">
                    <div>شروع: ${PN_UTILS.formatDate(r.started_at)}</div>
                    <div>پایان: ${PN_UTILS.formatDate(r.finished_at)}</div>
                  </td>
                </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;

    box.querySelectorAll('[data-rl-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const res = PN_STORE.setReadingStatus(user, Number(sel.dataset.rlStatus), sel.value);
        if (res.ok) {
          PN_UI.showToast('وضعیت مطالعه به‌روزرسانی شد.', 'success');
          render();
        } else {
          PN_UI.showToast(res.error, 'danger');
        }
      });
    });
  }

  document.querySelectorAll('[data-rl-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.rlFilter;
      document.querySelectorAll('[data-rl-filter]').forEach((b) => {
        b.className = b === btn ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm';
      });
      render();
    });
  });

  render();
});
