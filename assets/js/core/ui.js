/**
 * PajouheshNegar (پژوهش‌نگار) — Shared App Shell, SVG Icons, Navigation, Theme,
 * 3D Spatial Tilt, Modal & Toast Manager
 */
window.PN_UI = (() => {
  const ICONS = {
    home: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/></svg>',
    login: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>',
    register: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>',
    dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>',
    articles: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
    bookmark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>',
    share: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    archive: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="21 8 21 21 3 21 3 8"/><rect x="1" y="3" width="22" height="5" rx="1"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
    user: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    reports: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    tag: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
    comment: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    sun: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>',
    moon: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    reset: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>',
    menu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
    logout: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>',
  };

  function applySavedTheme() {
    const saved = localStorage.getItem(PN_CONFIG.THEME_KEY) || 'light';
    document.documentElement.dataset.theme = saved;
  }

  function themeButtonHtml(isDark) {
    return isDark
      ? `${ICONS.sun}<span>حالت روشن</span>`
      : `${ICONS.moon}<span>حالت تاریک</span>`;
  }

  function toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem(PN_CONFIG.THEME_KEY, next);
    const btn = document.getElementById('pn-theme-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(next === 'dark'));
      btn.innerHTML = themeButtonHtml(next === 'dark');
    }
  }

  function initSpatialTilt() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.hero-3d-card, .feature-card').forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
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
            <h3 style="margin:0;font-size:1.08rem;">${PN_UTILS.escapeHtml(title)}</h3>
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
        { key: 'landing', label: 'صفحه معرفی', href: 'index.html', icon: ICONS.home },
        { key: 'login', label: 'ورود به سامانه', href: 'auth/login.html', icon: ICONS.login },
        { key: 'register', label: 'ثبت‌نام پژوهشگر', href: 'auth/register.html', icon: ICONS.register },
      ];
    }

    const items = [];
    if (user.role === 'researcher') {
      items.push(
        { section: 'فضای پژوهشی' },
        { key: 'dashboard', label: 'داشبورد', href: 'dashboard.html', icon: ICONS.dashboard },
        { key: 'articles', label: 'مقالات من', href: 'articles/index.html', icon: ICONS.articles },
        { key: 'create-article', label: 'ثبت مقاله جدید', href: 'articles/create.html', icon: ICONS.plus },
        { key: 'reading-list', label: 'فهرست مطالعه من', href: 'reading-list.html', icon: ICONS.bookmark },
        { key: 'shared-with-me', label: 'مقالات اشتراکی با من', href: 'shared-with-me.html', icon: ICONS.share },
        { key: 'my-records', label: 'سوابق شخصی من', href: 'my-records.html', icon: ICONS.archive },
        { section: 'حساب کاربری' },
        { key: 'profile', label: 'پروفایل و امنیت', href: 'profile.html', icon: ICONS.user }
      );
    } else if (user.role === 'admin') {
      items.push(
        { section: 'پنل مدیریت سامانه' },
        { key: 'admin-reports', label: 'گزارش‌های تحلیلی (R-01..04)', href: 'admin-panel/reports.html', icon: ICONS.reports },
        { key: 'admin-users', label: 'مدیریت کاربران', href: 'admin-panel/users.html', icon: ICONS.users },
        { key: 'admin-categories', label: 'مدیریت دسته‌بندی‌ها', href: 'admin-panel/categories.html', icon: ICONS.tag },
        { key: 'admin-comments', label: 'نظارت بر دیدگاه‌ها', href: 'admin-panel/comments.html', icon: ICONS.comment },
        { section: 'مقالات شخصی پیش از ارتقا' },
        { key: 'dashboard', label: 'داشبورد مقالات من', href: 'dashboard.html', icon: ICONS.dashboard },
        { key: 'articles', label: 'مقالات ثبت‌شده من', href: 'articles/index.html', icon: ICONS.articles },
        { key: 'reading-list', label: 'فهرست مطالعه من', href: 'reading-list.html', icon: ICONS.bookmark },
        { key: 'my-records', label: 'سوابق شخصی من', href: 'my-records.html', icon: ICONS.archive },
        { section: 'حساب کاربری' },
        { key: 'profile', label: 'پروفایل و امنیت', href: 'profile.html', icon: ICONS.user }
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
            <div class="header-start">
              ${
                showSidebar && user
                  ? `<button type="button" class="btn btn-secondary btn-sm mobile-menu-btn" id="pn-mobile-menu-btn" aria-label="باز کردن منو">${ICONS.menu}</button>`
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
                ${themeButtonHtml(isDark)}
              </button>

              <button type="button" class="btn btn-ghost btn-sm" id="pn-reset-demo" title="بازنشانی داده‌های نمونه به حالت اولیه">
                ${ICONS.reset}<span>بازنشانی داده</span>
              </button>

              ${
                user
                  ? `<button type="button" class="btn btn-ghost btn-sm" id="pn-logout-btn">${ICONS.logout}<span>خروج</span></button>`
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
          <div class="sidebar-profile">
            <div class="sidebar-profile-name">${PN_UTILS.escapeHtml(user.display_name)}</div>
            <div class="sidebar-profile-handle ltr">@${PN_UTILS.escapeHtml(user.username)}</div>
            <div style="margin-top:0.5rem;">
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
                  <span class="nav-ico" aria-hidden="true">${it.icon}</span>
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

    initSpatialTilt();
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
    initSpatialTilt,
  };
})();
