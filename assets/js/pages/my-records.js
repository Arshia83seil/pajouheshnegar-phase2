/**
 * PajouheshNegar — My Personal Records Controller (/my-records/ — BR-32)
 * Lists user's own summaries, attachments, and personal notes across both active and revoked articles.
 * For revoked articles: strictly read, download attachment, and delete only (NO edit or add).
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const user = PN_AUTH.enforceGuard({ requireAuth: true });
  if (!user) return;

  PN_UI.renderShell({
    activeNav: 'my-records',
    breadcrumbs: [
      { label: 'داشبورد', href: 'dashboard.html' },
      { label: 'سوابق شخصی من' },
    ],
  });

  function render() {
    const st = PN_STORE.getState();
    const summaries = st.summaries
      .filter((s) => s.author_id === user.id)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    const sumBox = document.getElementById('my-summaries-list');
    if (!summaries.length) {
      sumBox.innerHTML = '<div class="empty-state">شما هنوز خلاصه‌ای ثبت نکرده‌اید.</div>';
    } else {
      sumBox.innerHTML = summaries
        .map((s) => {
          const a = PN_STORE.getArticleById(s.article_id);
          const hasAccess = PN_STORE.getArticleAccess(user, s.article_id) !== 'none';
          const atts = st.summary_attachments.filter((att) => att.summary_id === s.id);
          return `
            <article style="padding:1rem;border:1px solid var(--pn-border);border-radius:14px;background:var(--pn-surface-solid);">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.6rem;flex-wrap:wrap;margin-bottom:0.55rem;">
                <div>
                  <div style="font-weight:800;font-size:0.96rem;">
                    ${
                      hasAccess && a
                        ? `<a href="articles/detail.html?id=${a.id}">${PN_UTILS.escapeHtml(a.title)}</a>`
                        : PN_UTILS.escapeHtml(a ? a.title : `مقاله #${s.article_id}`)
                    }
                  </div>
                  <div class="soft" style="font-size:0.78rem;">به‌روزرسانی: ${PN_UTILS.formatDateTime(s.updated_at)}</div>
                </div>
                <div style="display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;">
                  ${
                    hasAccess
                      ? '<span class="badge badge-success">دسترسی فعال</span>'
                      : '<span class="badge badge-warning">اشتراک لغوشده · فقط مشاهده/دانلود/حذف (BR-32)</span>'
                  }
                  <button type="button" class="btn btn-danger btn-sm" data-del-sum="${s.id}">حذف خلاصه</button>
                </div>
              </div>
              <p style="margin:0 0 0.7rem;white-space:pre-wrap;font-size:0.89rem;">${PN_UTILS.escapeHtml(s.content)}</p>
              ${
                atts.length
                  ? `<div style="display:flex;gap:0.45rem;flex-wrap:wrap;padding-top:0.55rem;border-top:1px solid var(--pn-border);">
                      ${atts
                        .map(
                          (att) => `
                        <div style="display:inline-flex;align-items:center;gap:0.35rem;padding:0.25rem 0.55rem;border:1px solid var(--pn-border);border-radius:8px;font-size:0.78rem;">
                          <span>${PN_UI.icon('paperclip')} ${PN_UTILS.escapeHtml(att.original_filename)}</span>
                          <button type="button" class="btn btn-ghost btn-sm" style="padding:0.15rem 0.4rem;" data-dl-att="${att.id}">دانلود</button>
                          <button type="button" class="btn btn-danger btn-sm" style="padding:0.15rem 0.4rem;" data-del-att="${att.id}">✕</button>
                        </div>`
                        )
                        .join('')}
                    </div>`
                  : ''
              }
            </article>
          `;
        })
        .join('');
    }

    const notes = st.personal_notes
      .filter((n) => n.author_id === user.id)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    const noteBox = document.getElementById('my-notes-list');
    if (!notes.length) {
      noteBox.innerHTML = '<div class="empty-state">شما هنوز یادداشت شخصی ثبت نکرده‌اید.</div>';
    } else {
      noteBox.innerHTML = notes
        .map((n) => {
          const a = PN_STORE.getArticleById(n.article_id);
          const hasAccess = PN_STORE.getArticleAccess(user, n.article_id) !== 'none';
          return `
            <article style="padding:0.9rem;border:1px solid var(--pn-border);border-radius:14px;background:var(--pn-surface-solid);">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.45rem;">
                <strong style="font-size:0.9rem;">
                  ${
                    hasAccess && a
                      ? `<a href="articles/detail.html?id=${a.id}">${PN_UTILS.escapeHtml(a.title)}</a>`
                      : PN_UTILS.escapeHtml(a ? a.title : `مقاله #${n.article_id}`)
                  }
                </strong>
                <div style="display:flex;gap:0.4rem;align-items:center;">
                  ${
                    hasAccess
                      ? '<span class="badge badge-success">دسترسی فعال</span>'
                      : '<span class="badge badge-warning">اشتراک لغوشده · فقط مشاهده/حذف (BR-32)</span>'
                  }
                  <button type="button" class="btn btn-danger btn-sm" data-del-note="${n.id}">حذف</button>
                </div>
              </div>
              <p style="margin:0;white-space:pre-wrap;font-size:0.88rem;">${PN_UTILS.escapeHtml(n.content)}</p>
            </article>
          `;
        })
        .join('');
    }

    document.querySelectorAll('[data-del-sum]').forEach((b) => {
      b.addEventListener('click', async () => {
        const ok = await PN_UI.confirmModal({
          title: 'حذف خلاصه شخصی',
          bodyHtml: 'این خلاصه و فایل‌های پیوست آن برای همیشه حذف خواهند شد.',
          confirmLabel: 'حذف',
          danger: true,
        });
        if (ok) {
          PN_STORE.deleteSummary(user, Number(b.dataset.delSum));
          PN_UI.showToast('خلاصه حذف شد.', 'info');
          render();
        }
      });
    });

    document.querySelectorAll('[data-dl-att]').forEach((b) => {
      b.addEventListener('click', () => {
        const att = PN_STORE.getState().summary_attachments.find((x) => x.id === Number(b.dataset.dlAtt));
        if (att) PN_UTILS.simulateControlledDownload(att.original_filename, att.mime_type);
      });
    });

    document.querySelectorAll('[data-del-att]').forEach((b) => {
      b.addEventListener('click', () => {
        PN_STORE.deleteSummaryAttachment(user, Number(b.dataset.delAtt));
        PN_UI.showToast('پیوست حذف شد.', 'info');
        render();
      });
    });

    document.querySelectorAll('[data-del-note]').forEach((b) => {
      b.addEventListener('click', () => {
        PN_STORE.deletePersonalNote(user, Number(b.dataset.delNote));
        PN_UI.showToast('یادداشت شخصی حذف شد.', 'info');
        render();
      });
    });
  }

  render();
});
