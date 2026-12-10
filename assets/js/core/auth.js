/**
 * PajouheshNegar (پژوهش‌نگار) — Session, Route Guards & Development Demo Role Switcher
 * Clearly separates Phase 2 demo role-switching from real Django session authentication.
 */
window.PN_AUTH = (() => {
  function getSessionUserId() {
    const raw = localStorage.getItem(PN_CONFIG.SESSION_KEY);
    if (!raw || raw === 'guest') return null;
    const id = Number(raw);
    return Number.isFinite(id) ? id : null;
  }

  function getCurrentUser() {
    const id = getSessionUserId();
    if (!id) return null;
    const user = PN_STORE.getUserById(id);
    if (!user || !user.is_active) {
      localStorage.removeItem(PN_CONFIG.SESSION_KEY);
      return null;
    }
    return user;
  }

  function setSessionUser(userId) {
    if (!userId) {
      localStorage.setItem(PN_CONFIG.SESSION_KEY, 'guest');
    } else {
      localStorage.setItem(PN_CONFIG.SESSION_KEY, String(userId));
    }
  }

  function logout(redirectTo = 'index.html') {
    setSessionUser(null);
    window.location.href = PN_UTILS.resolveUrl(redirectTo);
  }

  /**
   * Route guard:
   * - requireAuth: redirects guest to auth/login.html
   * - requireRole: 'admin' | 'researcher' (redirects mismatched role to 403.html)
   * - guestOnly: redirects authenticated user to dashboard.html or admin-panel/reports.html
   */
  function enforceGuard({ requireAuth = false, requireRole = null, guestOnly = false } = {}) {
    const user = getCurrentUser();
    if (guestOnly && user) {
      const dest = user.role === 'admin' ? 'admin-panel/reports.html' : 'dashboard.html';
      window.location.replace(PN_UTILS.resolveUrl(dest));
      return null;
    }
    if (requireAuth && !user) {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.replace(PN_UTILS.resolveUrl(`auth/login.html?next=${next}`));
      return null;
    }
    if (requireRole && (!user || user.role !== requireRole)) {
      window.location.replace(PN_UTILS.resolveUrl('403.html'));
      return null;
    }
    return user;
  }

  /** Quick demo role accounts for Phase 2 UI evaluation */
  function getDemoPresets() {
    const st = PN_STORE.getState();
    const activeUsers = (st ? st.users : []).filter((u) => u.is_active);
    return [
      { key: 'guest', label: 'مهمان (خروج از حساب)', userId: null },
      ...activeUsers.map((u) => ({
        key: String(u.id),
        label: `${u.display_name} (${PN_CONFIG.LABELS.ROLE[u.role]})`,
        userId: u.id,
      })),
    ];
  }

  return {
    getSessionUserId,
    getCurrentUser,
    setSessionUser,
    logout,
    enforceGuard,
    getDemoPresets,
  };
})();
