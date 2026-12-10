/**
 * PajouheshNegar — Profile & Password Change Controller (FR-03, BR-01, BR-02)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const user = PN_AUTH.enforceGuard({ requireAuth: true });
  if (!user) return;

  PN_UI.renderShell({
    activeNav: 'profile',
    breadcrumbs: [
      { label: 'داشبورد', href: user.role === 'admin' ? 'admin-panel/reports.html' : 'dashboard.html' },
      { label: 'پروفایل و امنیت' },
    ],
  });

  document.getElementById('prof-username').value = user.username;
  document.getElementById('prof-display-name').value = user.display_name;
  document.getElementById('prof-email').value = user.email;
  document.getElementById('prof-meta').textContent = `نقش سیستمی: ${PN_CONFIG.LABELS.ROLE[user.role]} · تاریخ عضویت: ${PN_UTILS.formatDate(user.date_joined)}`;

  document.getElementById('profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const box = document.getElementById('profile-alert');
    box.innerHTML = '';
    const res = PN_STORE.updateProfile(user.id, {
      display_name: document.getElementById('prof-display-name').value,
      email: document.getElementById('prof-email').value,
    });
    if (!res.ok) {
      box.innerHTML = `<div class="alert alert-danger">${PN_UTILS.escapeHtml(res.error)}</div>`;
      return;
    }
    PN_UI.showToast('مشخصات پروفایل با موفقیت ذخیره شد.', 'success');
    PN_UI.renderShell({
      activeNav: 'profile',
      breadcrumbs: [
        { label: 'داشبورد', href: user.role === 'admin' ? 'admin-panel/reports.html' : 'dashboard.html' },
        { label: 'پروفایل و امنیت' },
      ],
    });
  });

  document.getElementById('pwd-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const box = document.getElementById('pwd-alert');
    box.innerHTML = '';
    const cur = document.getElementById('pwd-current').value;
    const nw = document.getElementById('pwd-new').value;
    const nw2 = document.getElementById('pwd-new2').value;
    if (nw !== nw2) {
      box.innerHTML = '<div class="alert alert-danger">رمز عبور جدید و تکرار آن یکسان نیستند.</div>';
      return;
    }
    const res = PN_STORE.changePassword(user.id, cur, nw);
    if (!res.ok) {
      box.innerHTML = `<div class="alert alert-danger">${PN_UTILS.escapeHtml(res.error)}</div>`;
      return;
    }
    document.getElementById('pwd-form').reset();
    PN_UI.showToast('رمز عبور با موفقیت تغییر یافت.', 'success');
  });
});
