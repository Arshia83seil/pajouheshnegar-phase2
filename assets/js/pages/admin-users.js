/**
 * PajouheshNegar — Admin Users Management Controller (FR-23, FR-24, BR-04, BR-05)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const admin = PN_AUTH.enforceGuard({ requireAuth: true, requireRole: 'admin' });
  if (!admin) return;

  PN_UI.renderShell({
    activeNav: 'admin-users',
    breadcrumbs: [
      { label: 'پنل ادمین', href: 'admin-panel/reports.html' },
      { label: 'مدیریت کاربران' },
    ],
  });

  function render() {
    const users = PN_STORE.getState().users;
    const box = document.getElementById('admin-users-table');
    box.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>کاربر</th>
            <th>ایمیل</th>
            <th>نقش سیستمی</th>
            <th>وضعیت</th>
            <th>تاریخ عضویت</th>
            <th>عملیات مدیریت</th>
          </tr>
        </thead>
        <tbody>
          ${users
            .map((u) => {
              const isSelf = u.id === admin.id;
              return `
                <tr>
                  <td>
                    <strong>${PN_UTILS.escapeHtml(u.display_name)}</strong>
                    ${isSelf ? '<span class="badge badge-primary" style="margin-right:0.35rem;">شما</span>' : ''}
                    <div class="soft ltr" style="font-size:0.76rem;">@${PN_UTILS.escapeHtml(u.username)}</div>
                  </td>
                  <td class="ltr" style="font-size:0.82rem;">${PN_UTILS.escapeHtml(u.email)}</td>
                  <td>
                    <span class="badge ${u.role === 'admin' ? 'badge-primary' : 'badge-accent'}">
                      ${PN_CONFIG.LABELS.ROLE[u.role]}
                    </span>
                  </td>
                  <td>
                    <span class="badge ${u.is_active ? 'badge-success' : 'badge-danger'}">
                      ${u.is_active ? 'فعال' : 'غیرفعال'}
                    </span>
                  </td>
                  <td style="font-size:0.8rem;">${PN_UTILS.formatDate(u.date_joined)}</td>
                  <td>
                    <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                      <button type="button" class="btn btn-secondary btn-sm" data-toggle-active="${u.id}" ${isSelf ? 'disabled title="قانون BR-05"' : ''}>
                        ${u.is_active ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                      </button>
                      <button type="button" class="btn btn-accent btn-sm" data-change-role="${u.id}" data-next-role="${u.role === 'admin' ? 'researcher' : 'admin'}" ${isSelf ? 'disabled title="قانون BR-05"' : ''}>
                        ${u.role === 'admin' ? 'تنزل به پژوهشگر' : 'ارتقا به ادمین'}
                      </button>
                    </div>
                  </td>
                </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;

    box.querySelectorAll('[data-toggle-active]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = PN_STORE.toggleUserActive(admin, Number(btn.dataset.toggleActive));
        if (!res.ok) return PN_UI.showToast(res.error, 'danger');
        PN_UI.showToast(
          `وضعیت کاربر «${res.user.display_name}» به ${res.user.is_active ? 'فعال' : 'غیرفعال'} تغییر یافت.`,
          'success'
        );
        render();
      });
    });

    box.querySelectorAll('[data-change-role]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const uid = Number(btn.dataset.changeRole);
        const nextRole = btn.dataset.nextRole;
        const target = PN_STORE.getUserById(uid);
        if (nextRole === 'admin') {
          const ok = await PN_UI.confirmModal({
            title: 'ارتقای پژوهشگر به ادمین (BR-04)',
            bodyHtml: `با ارتقای <strong>${PN_UTILS.escapeHtml(target.display_name)}</strong> به مدیر سیستم، تمام اشتراک‌های دریافتی فعال او لغو و رکوردهای مطالعه مربوط به مقالات اشتراکی حذف می‌شوند؛ اما مالکیت مقالات ثبت‌شده قبلی او حفظ خواهد شد.`,
            confirmLabel: 'تأیید ارتقا به ادمین',
          });
          if (!ok) return;
        }
        const res = PN_STORE.changeUserRole(admin, uid, nextRole);
        if (!res.ok) return PN_UI.showToast(res.error, 'danger');
        const extra =
          res.revokedSharesCount > 0
            ? ` (${res.revokedSharesCount} اشتراک دریافتی طبق BR-04 لغو شد)`
            : '';
        PN_UI.showToast(`نقش کاربر به‌روزرسانی شد${extra}.`, 'success');
        render();
      });
    });
  }

  render();
});
