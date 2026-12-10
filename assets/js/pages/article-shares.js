/**
 * PajouheshNegar — Article Sharing & Recipient Progress Controller (FR-10..13, BR-15..19, BR-24)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const user = PN_AUTH.enforceGuard({ requireAuth: true });
  if (!user) return;

  const articleId = Number(PN_UTILS.getQueryParam('id'));
  const access = PN_STORE.getArticleAccess(user, articleId);
  if (access === 'none') {
    window.location.replace(PN_UTILS.resolveUrl('404.html'));
    return;
  }
  if (access !== 'owner') {
    window.location.replace(PN_UTILS.resolveUrl('403.html'));
    return;
  }

  const article = PN_STORE.getArticleById(articleId);
  PN_UI.renderShell({
    activeNav: 'articles',
    breadcrumbs: [
      { label: 'داشبورد', href: 'dashboard.html' },
      { label: 'مقالات', href: 'articles/index.html' },
      { label: article.title, href: `articles/detail.html?id=${article.id}` },
      { label: 'مدیریت اشتراک‌ها' },
    ],
  });

  document.getElementById('shares-page-title').textContent = `اشتراک‌گذاری: ${article.title}`;
  document.getElementById('shares-back-link').href = `detail.html?id=${article.id}`;

  // Populate datalist of active researchers (excluding owner)
  const dl = document.getElementById('active-researchers-list');
  PN_STORE.getState()
    .users.filter((u) => u.role === 'researcher' && u.is_active && u.id !== user.id)
    .forEach((u) => {
      const opt = document.createElement('option');
      opt.value = u.username;
      opt.label = `${u.display_name} (${u.email})`;
      dl.appendChild(opt);
    });

  function renderTables() {
    const shares = PN_STORE.getState().article_shares.filter((s) => s.article_id === articleId);
    const active = shares.filter((s) => s.is_active);
    const revoked = shares.filter((s) => !s.is_active);

    const activeBox = document.getElementById('active-shares-table');
    if (!active.length) {
      activeBox.innerHTML = '<div class="empty-state">این مقاله هم‌اکنون با هیچ پژوهشگری اشتراک فعال ندارد.</div>';
    } else {
      activeBox.innerHTML = `
        <table>
          <thead>
            <tr>
              <th>گیرنده</th>
              <th>سطح دسترسی</th>
              <th>وضعیت مطالعه گیرنده (BR-24)</th>
              <th>تاریخ اشتراک</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            ${active
              .map((s) => {
                const recUser = PN_STORE.getUserById(s.recipient_id);
                const rRec = PN_STORE.getReadingRecord(s.recipient_id, articleId);
                return `
                  <tr>
                    <td>
                      <strong>${PN_UTILS.escapeHtml(recUser ? recUser.display_name : '—')}</strong>
                      <div class="soft ltr" style="font-size:0.76rem;">@${PN_UTILS.escapeHtml(recUser ? recUser.username : '')}</div>
                    </td>
                    <td>
                      <select aria-label="انتخاب وضعیت یا سطح دسترسی" class="form-control" style="min-width:170px;padding:0.35rem 0.6rem;font-size:0.82rem;" data-perm-select="${s.id}">
                        <option value="view_feedback" ${s.permission_level === 'view_feedback' ? 'selected' : ''}>مشاهده و ثبت بازخورد</option>
                        <option value="view_only" ${s.permission_level === 'view_only' ? 'selected' : ''}>فقط مشاهده</option>
                      </select>
                    </td>
                    <td>
                      ${rRec ? PN_UI.statusBadge(rRec.status) : '<span class="badge badge-muted">ثبت نشده در فهرست مطالعه</span>'}
                    </td>
                    <td>${PN_UTILS.formatDate(s.shared_at)}</td>
                    <td>
                      <button type="button" class="btn btn-danger btn-sm" data-revoke-share="${s.id}">لغو اشتراک</button>
                    </td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      `;

      activeBox.querySelectorAll('[data-perm-select]').forEach((sel) => {
        sel.addEventListener('change', () => {
          const res = PN_STORE.updateSharePermission(user, Number(sel.dataset.permSelect), sel.value);
          if (res.ok) PN_UI.showToast('سطح دسترسی گیرنده به‌روزرسانی شد.', 'success');
          else PN_UI.showToast(res.error, 'danger');
        });
      });

      activeBox.querySelectorAll('[data-revoke-share]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const ok = await PN_UI.confirmModal({
            title: 'لغو اشتراک مقاله (BR-32)',
            bodyHtml:
              'دسترسی این پژوهشگر به مقاله قطع و رکورد مطالعه او حذف می‌شود. دیدگاه‌ها و امتیازات قبلی روی مقاله باقی مانده و خلاصه و یادداشت‌های شخصی او در حالت فقط‌خواندنی در «سوابق شخصی من» محفوظ می‌مانند.',
            confirmLabel: 'لغو اشتراک',
            danger: true,
          });
          if (ok) {
            const res = PN_STORE.revokeShare(user, Number(btn.dataset.revokeShare));
            if (res.ok) {
              PN_UI.showToast('اشتراک لغو شد و در تاریخچه ثبت گردید.', 'info');
              renderTables();
            }
          }
        });
      });
    }

    const revokedBox = document.getElementById('revoked-shares-table');
    if (!revoked.length) {
      revokedBox.innerHTML = '<div class="empty-state">سابقه اشتراک لغوشده‌ای برای این مقاله وجود ندارد.</div>';
    } else {
      revokedBox.innerHTML = `
        <table>
          <thead>
            <tr>
              <th>گیرنده سابق</th>
              <th>سطح دسترسی پیشین</th>
              <th>تاریخ شروع اشتراک</th>
              <th>تاریخ لغو (revoked_at)</th>
            </tr>
          </thead>
          <tbody>
            ${revoked
              .map((s) => {
                const recUser = PN_STORE.getUserById(s.recipient_id);
                return `
                  <tr>
                    <td><strong>${PN_UTILS.escapeHtml(recUser ? recUser.display_name : '—')}</strong> <span class="soft ltr">@${PN_UTILS.escapeHtml(recUser ? recUser.username : '')}</span></td>
                    <td><span class="badge badge-muted">${PN_CONFIG.LABELS.SHARE_PERMISSION[s.permission_level]}</span></td>
                    <td>${PN_UTILS.formatDateTime(s.shared_at)}</td>
                    <td>${PN_UTILS.formatDateTime(s.revoked_at)}</td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>
      `;
    }
  }

  document.getElementById('share-add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const alertBox = document.getElementById('share-form-alert');
    alertBox.innerHTML = '';
    const recipient = document.getElementById('share-recipient').value;
    const perm = document.getElementById('share-permission').value;
    const res = PN_STORE.shareArticle(user, articleId, recipient, perm);
    if (!res.ok) {
      alertBox.innerHTML = `<div class="alert alert-danger">${PN_UTILS.escapeHtml(res.error)}</div>`;
      return;
    }
    document.getElementById('share-recipient').value = '';
    PN_UI.showToast('اشتراک جدید با موفقیت ثبت شد.', 'success');
    renderTables();
  });

  renderTables();
});
