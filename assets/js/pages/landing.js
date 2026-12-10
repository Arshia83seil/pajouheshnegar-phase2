/**
 * PajouheshNegar — Guest Landing Page Logic (index.html)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  PN_UI.renderShell({ activeNav: 'landing', showSidebar: false });

  const st = PN_STORE.getState();
  const statsEl = document.getElementById('landing-live-stats');
  if (statsEl && st) {
    const activeResearchers = st.users.filter((u) => u.role === 'researcher' && u.is_active).length;
    const activeShares = st.article_shares.filter((s) => s.is_active).length;
    statsEl.innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">مقالات ثبت‌شده در داده نمونه</div>
        <div class="kpi-value">${st.articles.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">پژوهشگران فعال</div>
        <div class="kpi-value">${activeResearchers}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">اشتراک‌های فعال</div>
        <div class="kpi-value">${activeShares}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">خلاصه‌ها و دیدگاه‌ها</div>
        <div class="kpi-value">${st.summaries.length + st.comments.length}</div>
      </div>
    `;
  }

  document.getElementById('btn-quick-researcher')?.addEventListener('click', () => {
    PN_AUTH.setSessionUser(1); // arshia_s
    window.location.href = PN_UTILS.resolveUrl('dashboard.html');
  });

  document.getElementById('btn-quick-admin')?.addEventListener('click', () => {
    PN_AUTH.setSessionUser(6); // admin_pn
    window.location.href = PN_UTILS.resolveUrl('admin-panel/reports.html');
  });
});
