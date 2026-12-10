/**
 * PajouheshNegar — Admin Comment Moderation Controller (FR-26, BR-33, BR-34)
 * Strictly displays only comment text, author, date, and article title/ID (no private PDF/summary/notes).
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const admin = PN_AUTH.enforceGuard({ requireAuth: true, requireRole: 'admin' });
  if (!admin) return;

  PN_UI.renderShell({
    activeNav: 'admin-comments',
    breadcrumbs: [
      { label: 'پنل ادمین', href: 'admin-panel/reports.html' },
      { label: 'نظارت بر دیدگاه‌ها' },
    ],
  });

  const searchInput = document.getElementById('mod-cmt-search');

  function render() {
    const q = searchInput.value.trim().toLowerCase();
    const comments = PN_STORE.getState()
      .comments.filter((c) => {
        if (!q) return true;
        const author = PN_STORE.getUserById(c.author_id);
        const article = PN_STORE.getArticleById(c.article_id);
        return [c.content, author?.display_name || '', article?.title || '']
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const box = document.getElementById('admin-comments-table');
    if (!comments.length) {
      box.innerHTML = '<div class="empty-state">دیدگاهی مطابق عبارت جستجو یافت نشد.</div>';
      return;
    }

    box.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>شناسه / مقاله (فقط عنوان و ID — BR-34)</th>
            <th>نویسنده دیدگاه</th>
            <th>متن دیدگاه</th>
            <th>تاریخ ثبت</th>
            <th>عملیات</th>
          </tr>
        </thead>
        <tbody>
          ${comments
            .map((c) => {
              const author = PN_STORE.getUserById(c.author_id);
              const article = PN_STORE.getArticleById(c.article_id);
              return `
                <tr>
                  <td>
                    <span class="badge badge-muted">#${c.article_id}</span>
                    <div style="font-weight:700;font-size:0.85rem;margin-top:0.2rem;">${PN_UTILS.escapeHtml(article ? article.title : '—')}</div>
                  </td>
                  <td>
                    <strong>${PN_UTILS.escapeHtml(author ? author.display_name : '—')}</strong>
                    <div class="soft ltr" style="font-size:0.75rem;">@${PN_UTILS.escapeHtml(author ? author.username : '')}</div>
                  </td>
                  <td style="max-width:340px;">
                    <div style="font-size:0.86rem;">${PN_UTILS.escapeHtml(c.content)}</div>
                    ${c.is_edited ? '<span class="badge badge-muted" style="margin-top:0.25rem;">ویرایش‌شده</span>' : ''}
                  </td>
                  <td style="font-size:0.8rem;">${PN_UTILS.formatDateTime(c.created_at)}</td>
                  <td>
                    <button type="button" class="btn btn-danger btn-sm" data-mod-del="${c.id}">حذف قطعی</button>
                  </td>
                </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;

    box.querySelectorAll('[data-mod-del]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await PN_UI.confirmModal({
          title: 'حذف مدیریتی دیدگاه (FR-26)',
          bodyHtml: 'این دیدگاه به‌صورت قطعی (Hard Delete) از پایگاه داده حذف خواهد شد. ادامه می‌دهید؟',
          confirmLabel: 'حذف دیدگاه',
          danger: true,
        });
        if (ok) {
          const res = PN_STORE.deleteComment(admin, Number(btn.dataset.modDel));
          if (res.ok) {
            PN_UI.showToast('دیدگاه توسط مدیر سیستم حذف شد.', 'info');
            render();
          }
        }
      });
    });
  }

  searchInput.addEventListener('input', render);
  render();
});
