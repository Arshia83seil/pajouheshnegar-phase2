/**
 * PajouheshNegar (پژوهش‌نگار) — Shared App Shell, Navigation, Theme, Modal & Toast Manager
 */
window.PN_UI = (() => {
  function applySavedTheme() {
    const saved = localStorage.getItem(PN_CONFIG.THEME_KEY) || 'light';
    document.documentElement.dataset.theme = saved;
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem(PN_CONFIG.THEME_KEY, next);
    const btn = document.getElementById('pn-theme-toggle');
    if (btn) btn.setAttribute('aria-pressed', String(next === 'dark'));
    if (btn) btn.textContent = next === 'dark' ? '☀️ روشن' : '🌙 تاریک';
  }

  function ensureToastStack() {
    let stack = document.getElementById('pn-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'pn-toast-stack';
      stack.className = 'toast-stack';
      stack.setAttribute('aria-live', 'polite');
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showToast(message, type = 'info') {
    const stack = ensureToastStack();
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-6px)';
      el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3600);
  }

  /** Accessible Confirmation Modal (used for BR-12 delete cascade, revoke, reset, etc.) */
  function confirmModal({ title, bodyHtml, confirmLabel = 'تأیید', danger = false }) {
    return new Promise((resolve) => {
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop open';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.innerHTML = `
        <div class="modal-card">
          <div class="modal-header">
            <h3 style="margin:0;font-size:1.1rem;">${PN_UTILS.escapeHtml(title)}</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-modal-cancel aria-label="بستن">✕</button>
          </div>
          <div class="modal-body" style="font-size:0.9rem;line-height:1.85;margin-bottom:1.15rem;">
            ${bodyHtml}
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-modal-cancel>انصراف</button>
            <button type="button" class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-modal-confirm>
              ${PN_UTILS.escapeHtml(confirmLabel)}
            </button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);

      const close = (val) => {
        backdrop.remove();
        document.removeEventListener('keydown', onEsc);
        resolve(val);
      };
      const onEsc = (e) => {
        if (e.key === 'Escape') close(false);
      };
      document.addEventListener('keydown', onEsc);
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) close(false);
      });
      backdrop.querySelectorAll('[data-modal-cancel]').forEach((b) =>
        b.addEventListener('click', () => close(false))
      );
      backdrop.querySelector('[data-modal-confirm]').addEventListener('click', () => close(true));
    });
  }

  function getNavItems(user) {
    if (!user) {
      return [
        { key: 'landing', label: 'صفحه معرفی', href: 'index.html', icon: '🏛️' },
        { key: 'login', label: 'ورود به سامانه', href: 'auth/login.html', icon: '🔐' },
        { key: 'register', label: 'ثبت‌نام پژوهشگر', href: 'auth/register.html', icon: '✨' },
      ];
    }

    const items = [];
    if (user.role === 'researcher') {
      items.push(
        { section: 'فضای پژوهشی' },
        { key: 'dashboard', label: 'داشبورد', href: 'dashboard.html', icon: '📊' },
        { key: 'articles', label: 'مقالات من', href: 'articles/index.html', icon: '📚' },
        { key: 'create-article', label: 'ثبت مقاله جدید', href: 'articles/create.html', icon: '➕' },
        { key: 'reading-list', label: 'فهرست مطالعه من', href: 'reading-list.html', icon: '🔖' },
        { key: 'shared-with-me', label: 'مقالات اشتراکی با من', href: 'shared-with-me.html', icon: '🤝' },
        { key: 'my-records', label: 'سوابق شخصی من', href: 'my-records.html', icon: '🗂️' },
        { section: 'حساب کاربری' },
        { key: 'profile', label: 'پروفایل و امنیت', href: 'profile.html', icon: '👤' }
      );
    } else if (user.role === 'admin') {
      items.push(
        { section: 'پنل مدیریت سامانه' },
        { key: 'admin-reports', label: 'گزارش‌های تحلیلی (R-01..04)', href: 'admin-panel/reports.html', icon: '📈' },
        { key: 'admin-users', label: 'مدیریت کاربران', href: 'admin-panel/users.html', icon: '👥' },
        { key: 'admin-categories', label: 'مدیریت دسته‌بندی‌ها', href: 'admin-panel/categories.html', icon: '🏷️' },
        { key: 'admin-comments', label: 'نظارت بر دیدگاه‌ها', href: 'admin-panel/comments.html', icon: '💬' },
        { section: 'مقالات شخصی پیش از ارتقا' },
        { key: 'dashboard', label: 'داشبورد مقالات من', href: 'dashboard.html', icon: '📊' },
        { key: 'articles', label: 'مقالات ثبت‌شده من', href: 'articles/index.html', icon: '📚' },
        { key: 'reading-list', label: 'فهرست مطالعه من', href: 'reading-list.html', icon: '🔖' },
        { key: 'my-records', label: 'سوابق شخصی من', href: 'my-records.html', icon: '🗂️' },
        { section: 'حساب کاربری' },
        { key: 'profile', label: 'پروفایل و امنیت', href: 'profile.html', icon: '👤' }
      );
    }
    return items;
  }

  /**
   * Renders the shared Header, Sidebar (for authenticated pages), Breadcrumb,
   * Demo Role Switcher, Theme Toggle, Reset Data button, and Footer.
   */
  function renderShell({ activeNav = '', breadcrumbs = [], showSidebar = true } = {}) {
    applySavedTheme();
    const user = PN_AUTH.getCurrentUser();
    const isDark = document.documentElement.dataset.theme === 'dark';

    const headerMount = document.getElementById('pn-header');
    if (headerMount) {
      const presets = PN_AUTH.getDemoPresets();
      const currentKey = user ? String(user.id) : 'guest';
      const brandHref = user
        ? user.role === 'admin'
          ? 'admin-panel/reports.html'
          : 'dashboard.html'
        : 'index.html';

      headerMount.innerHTML = `
        <header class="app-header">
          <div class="header-inner">
            <div style="display:flex;align-items:center;gap:0.7rem;">
              ${
                showSidebar && user
                  ? '<button type="button" class="btn btn-ghost btn-sm mobile-menu-btn" id="pn-mobile-menu-btn" aria-label="باز کردن منو">☰</button>'
                  : ''
              }
              <a class="brand" href="${PN_UTILS.resolveUrl(brandHref)}">
                <span class="brand-mark" aria-hidden="true">پ</span>
                <span class="brand-text">
                  <span class="brand-title">پژوهش‌نگار</span>
                  <span class="brand-sub">PajouheshNegar · فاز دوم</span>
                </span>
              </a>
            </div>

            <div class="header-actions">
              <div class="demo-switcher" title="ابزار توسعه فاز دوم برای آزمایش نقش‌ها بدون بک‌اند">
                <span class="demo-tag">حالت دمو</span>
                <label for="pn-demo-role-select" class="sr-only">انتخاب نقش کاربری دمو</label>
                <select id="pn-demo-role-select">
                  ${presets
                    .map(
                      (p) =>
                        `<option value="${p.key}" ${p.key === currentKey ? 'selected' : ''}>${PN_UTILS.escapeHtml(p.label)}</option>`
                    )
                    .join('')}
                </select>
              </div>

              <button type="button" class="btn btn-secondary btn-sm" id="pn-theme-toggle" aria-pressed="${isDark}">
                ${isDark ? '☀️ روشن' : '🌙 تاریک'}
              </button>

              <button type="button" class="btn btn-ghost btn-sm" id="pn-reset-demo" title="بازنشانی داده‌های نمونه به حالت اولیه">
                ↺ بازنشانی داده
              </button>

              ${
                user
                  ? `<button type="button" class="btn btn-ghost btn-sm" id="pn-logout-btn">خروج</button>`
                  : `<a class="btn btn-primary btn-sm" href="${PN_UTILS.resolveUrl('auth/login.html')}">ورود / ثبت‌نام</a>`
              }
            </div>
          </div>
        </header>
      `;

      document.getElementById('pn-theme-toggle')?.addEventListener('click', toggleTheme);
      document.getElementById('pn-logout-btn')?.addEventListener('click', () => PN_AUTH.logout());
      document.getElementById('pn-reset-demo')?.addEventListener('click', async () => {
        const ok = await confirmModal({
          title: 'بازنشانی داده‌های نمونه',
          bodyHtml:
            'تمام تغییرات محلی ذخیره شده در مرورگر پاک شده و ۱۱ جدول نمونه فاز اول به وضعیت اولیه بازمی‌گردند. ادامه می‌دهید؟',
          confirmLabel: 'بله، بازنشانی شود',
          danger: true,
        });
        if (ok) {
          await PN_STORE.resetToSeed();
          showToast('داده‌های نمونه با موفقیت بازنشانی شدند.', 'success');
          setTimeout(() => window.location.reload(), 350);
        }
      });

      document.getElementById('pn-demo-role-select')?.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'guest') {
          PN_AUTH.setSessionUser(null);
          window.location.href = PN_UTILS.resolveUrl('index.html');
        } else {
          PN_AUTH.setSessionUser(Number(val));
          const switched = PN_STORE.getUserById(Number(val));
          const dest = switched && switched.role === 'admin' ? 'admin-panel/reports.html' : 'dashboard.html';
          window.location.href = PN_UTILS.resolveUrl(dest);
        }
      });
    }

    const sidebarMount = document.getElementById('pn-sidebar');
    if (sidebarMount && showSidebar && user) {
      const items = getNavItems(user);
      sidebarMount.innerHTML = `
        <div class="sidebar-backdrop" id="pn-sidebar-backdrop"></div>
        <aside class="app-sidebar" id="pn-sidebar-drawer" aria-label="منوی اصلی سامانه">
          <div class="glass-card" style="padding:0.85rem 1rem;margin-bottom:0.85rem;">
            <div style="font-weight:800;font-size:0.93rem;">${PN_UTILS.escapeHtml(user.display_name)}</div>
            <div class="soft ltr" style="font-size:0.78rem;">@${PN_UTILS.escapeHtml(user.username)}</div>
            <div style="margin-top:0.45rem;">
              <span class="badge ${user.role === 'admin' ? 'badge-primary' : 'badge-accent'}">
                ${PN_CONFIG.LABELS.ROLE[user.role]}
              </span>
            </div>
          </div>
          <nav>
            ${items
              .map((it) => {
                if (it.section) {
                  return `<div class="sidebar-section-title">${PN_UTILS.escapeHtml(it.section)}</div>`;
                }
                const active = it.key === activeNav ? 'active' : '';
                return `<a class="nav-link ${active}" href="${PN_UTILS.resolveUrl(it.href)}">
                  <span aria-hidden="true">${it.icon}</span>
                  <span>${PN_UTILS.escapeHtml(it.label)}</span>
                </a>`;
              })
              .join('')}
          </nav>
        </aside>
      `;

      const drawer = document.getElementById('pn-sidebar-drawer');
      const backdrop = document.getElementById('pn-sidebar-backdrop');
      const openBtn = document.getElementById('pn-mobile-menu-btn');
      const toggleDrawer = (open) => {
        drawer?.classList.toggle('open', open);
        backdrop?.classList.toggle('open', open);
      };
      openBtn?.addEventListener('click', () => toggleDrawer(!drawer.classList.contains('open')));
      backdrop?.addEventListener('click', () => toggleDrawer(false));
    }

    const bcMount = document.getElementById('pn-breadcrumbs');
    if (bcMount && breadcrumbs.length) {
      bcMount.innerHTML = `<nav class="breadcrumbs" aria-label="مسیر صفحه">
        ${breadcrumbs
          .map((b, i) => {
            const sep = i > 0 ? '<span class="sep">/</span>' : '';
            if (b.href && i < breadcrumbs.length - 1) {
              return `${sep}<a href="${PN_UTILS.resolveUrl(b.href)}">${PN_UTILS.escapeHtml(b.label)}</a>`;
            }
            return `${sep}<span aria-current="page">${PN_UTILS.escapeHtml(b.label)}</span>`;
          })
          .join('')}
      </nav>`;
    }

    const footerMount = document.getElementById('pn-footer');
    if (footerMount) {
      footerMount.innerHTML = `
        <footer class="app-footer">
          <div class="footer-inner">
            <span>پژوهش‌نگار — سامانه مطالعه، خلاصه‌نویسی و ارزیابی مقالات علمی (فاز دوم: فرانت‌اند و قرارداد داده JSON)</span>
            <span>عرشیا سیل‌سپور · ۴۰۲۱۰۳۲۰۳ · HTML5 / CSS3 / Vanilla JS (آماده اتصال به Django MVT)</span>
          </div>
        </footer>
      `;
    }
  }

  function statusBadge(status) {
    const label = PN_CONFIG.LABELS.READING_STATUS[status] || status;
    return `<span class="badge badge-${PN_UTILS.escapeHtml(status)}">${PN_UTILS.escapeHtml(label)}</span>`;
  }

  function renderPagination(container, currentPage, totalPages, onPageChange) {
    if (!container) return;
    if (totalPages <= 1) {
      container.innerHTML = '';
      return;
    }
    let html = `<button type="button" class="page-btn" data-p="${currentPage - 1}" ${currentPage === 1 ? 'disabled' : ''}>قبلی</button>`;
    for (let i = 1; i <= totalPages; i++) {
      html += `<button type="button" class="page-btn ${i === currentPage ? 'active' : ''}" data-p="${i}">${i}</button>`;
    }
    html += `<button type="button" class="page-btn" data-p="${currentPage + 1}" ${currentPage === totalPages ? 'disabled' : ''}>بعدی</button>`;
    container.innerHTML = html;
    container.querySelectorAll('[data-p]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = Number(btn.dataset.p);
        if (p >= 1 && p <= totalPages && p !== currentPage) onPageChange(p);
      });
    });
  }

  return {
    applySavedTheme,
    toggleTheme,
    showToast,
    confirmModal,
    renderShell,
    statusBadge,
    renderPagination,
  };
})();
