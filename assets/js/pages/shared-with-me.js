/**
 * PajouheshNegar — Shared With Me Controller (FR-14, FR-15)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const user = PN_AUTH.enforceGuard({ requireAuth: true });
  if (!user) return;

  if (user.role === 'admin') {
    window.location.replace(PN_UTILS.resolveUrl('403.html'));
    return;
  }

  PN_UI.renderShell({
    activeNav: 'shared-with-me',
    breadcrumbs: [
      { label: 'داشبورد', href: 'dashboard.html' },
      { label: 'مقالات اشتراکی با من' },
    ],
  });

  function render() {
    const shares = PN_STORE.getState().article_shares.filter(
      (s) => s.recipient_id === user.id && s.is_active
    );
    const grid = document.getElementById('shared-articles-grid');

    if (!shares.length) {
      grid.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1;">در حال حاضر هیچ مقاله اشتراکی فعالی برای شما وجود ندارد.</div>';
      return;
    }

    grid.innerHTML = shares
      .map((s) => {
        const a = PN_STORE.getArticleById(s.article_id);
        if (!a) return '';
        const owner = PN_STORE.getUserById(a.owner_id);
        const cat = PN_STORE.getCategoryById(a.category_id);
        const rec = PN_STORE.getReadingRecord(user.id, a.id);
        return `
          <article class="glass-card article-card">
            <div style="display:flex;justify-content:space-between;gap:0.45rem;flex-wrap:wrap;">
              <span class="badge badge-accent">${PN_CONFIG.LABELS.SHARE_PERMISSION[s.permission_level]}</span>
              ${rec ? PN_UI.statusBadge(rec.status) : '<span class="badge badge-muted">ثبت‌نشده در فهرست مطالعه</span>'}
            </div>
            <h3 class="article-title">
              <a href="articles/detail.html?id=${a.id}">${PN_UTILS.escapeHtml(a.title)}</a>
            </h3>
            <div class="article-meta">
              <span>مالک: ${PN_UTILS.escapeHtml(owner ? owner.display_name : '—')}</span>
              <span>· ${PN_UTILS.escapeHtml(cat ? cat.name : '—')}</span>
              <span>· اشتراک از ${PN_UTILS.formatDate(s.shared_at)}</span>
            </div>
            <div class="article-footer">
              <a class="btn btn-primary btn-sm" href="articles/detail.html?id=${a.id}">باز کردن مقاله</a>
              <button type="button" class="btn btn-danger btn-sm" data-leave-id="${a.id}">خروج از اشتراک</button>
            </div>
          </article>
        `;
      })
      .join('');

    grid.querySelectorAll('[data-leave-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const ok = await PN_UI.confirmModal({
          title: 'خروج از اشتراک مقاله (BR-32)',
          bodyHtml:
            'دسترسی شما به این مقاله بسته و رکورد مطالعه آن حذف می‌شود، اما خلاصه و یادداشت‌های شخصی شما در «سوابق شخصی من» به‌صورت فقط‌خواندنی و قابل حذف باقی می‌مانند.',
          confirmLabel: 'خروج از اشتراک',
          danger: true,
        });
        if (ok) {
          const res = PN_STORE.leaveSharedArticle(user, Number(btn.dataset.leaveId));
          if (res.ok) {
            PN_UI.showToast('از اشتراک مقاله خارج شدید.', 'info');
            render();
          }
        }
      });
    });
  }

  render();
});
