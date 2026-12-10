/**
 * PajouheshNegar (پژوهش‌نگار) — Shared App Shell, Custom SVG Brand Identity,
 * Collapsible Sidebar, Notification Center, User Profile Menu, Theme, 3D Tilt, Modal & Toast
 */
window.PN_UI = (() => {
  const SIDEBAR_KEY = 'pajouheshnegar_sidebar_collapsed_v1';

  const LOGO_SVG = `<svg width="26" height="26" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M16 24.5C16 22.8 17.4 21.5 19.1 21.7C23.8 22.2 28.4 23.8 32 26.5C35.6 23.8 40.2 22.2 44.9 21.7C46.6 21.5 48 22.8 48 24.5V43.2C48 44.7 46.8 46 45.3 46.1C40.5 46.6 35.8 48.1 32 50.5C28.2 48.1 23.5 46.6 18.7 46.1C17.2 46 16 44.7 16 43.2V24.5Z" fill="#FFFFFF" fill-opacity="0.2" stroke="#FFFFFF" stroke-width="2.6" stroke-linejoin="round"/>
    <path d="M32 26.5V50.5" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M32 10L34.4 15.6L40 18L34.4 20.4L32 26L29.6 20.4L24 18L29.6 15.6L32 10Z" fill="#FFFFFF"/>
  </svg>`;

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
    bell: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    chevron: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
    edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
    trash: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>',
    paperclip: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>',
    globe: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
    lock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    star: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--pn-warning,#f59e0b);"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    file: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>',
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

  function buildUserNotifications(user) {
    if (!user || !window.PN_STORE) return [];
    const st = PN_STORE.getState();
    const list = [];
    if (user.role === 'admin') {
      const pendingOrphans = (st.orphaned_file_queue || []).filter((o) => o.status === 'PENDING').length;
      const inactiveUsers = (st.users || []).filter((u) => !u.is_active).length;
      list.push({
        text: `صف پاک‌سازی فایل‌های یتیم: ${pendingOrphans} مورد در انتظار بررسی`,
        href: 'admin-panel/reports.html',
      });
      list.push({
        text: `تعداد حساب‌های غیرفعال سامانه: ${inactiveUsers} کاربر`,
        href: 'admin-panel/users.html',
      });
      list.push({
        text: `کل دیدگاه‌های قابل نظارت: ${(st.comments || []).length} دیدگاه`,
        href: 'admin-panel/comments.html',
      });
    } else {
      const activeShares = (st.article_shares || []).filter((s) => s.recipient_id === user.id && s.is_active);
      activeShares.slice(0, 2).forEach((s) => {
        const art = PN_STORE.getArticleById(s.article_id);
        if (art) {
          list.push({
            text: `مقاله اشتراکی فعال: «${art.title.slice(0, 42)}...»`,
            href: `articles/detail.html?id=${art.id}`,
          });
        }
      });
      const readingCount = (st.reading_records || []).filter((r) => r.user_id === user.id && r.status === 'reading').length;
      if (readingCount > 0) {
        list.push({
          text: `${readingCount} مقاله در وضعیت «در حال مطالعه» دارید`,
          href: 'reading-list.html',
        });
      }
      const revokedShares = (st.article_shares || []).filter((s) => s.recipient_id === user.id && !s.is_active).length;
      if (revokedShares > 0) {
        list.push({
          text: `سوابق شخصی شما از ${revokedShares} اشتراک قبلی در دسترس است (BR-32)`,
          href: 'my-records.html',
        });
      }
    }
    return list;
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

  /**
   * WCAG 2.1 AA Accessible Confirmation Modal
   * Supports: focus move on open, true Tab/Shift+Tab focus trap, focus restoration,
   * Escape key (topmost modal only), aria-labelledby & aria-describedby,
   * background inertness (inert + aria-hidden), nested modal stack, zero duplicate listeners.
   */
  const activeModalStack = [];
  let modalSeq = 0;

  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null || getComputedStyle(el).visibility !== 'hidden');
  }

  function syncBackgroundInert() {
    const shell = document.querySelector('.app-shell') || document.querySelector('main');
    if (!shell) return;
    const hasOpen = activeModalStack.length > 0;
    if (hasOpen) {
      shell.setAttribute('aria-hidden', 'true');
      try { shell.inert = true; } catch { /* older browsers */ }
    } else {
      shell.removeAttribute('aria-hidden');
      try { shell.inert = false; } catch { /* older browsers */ }
    }
  }

  function handleGlobalModalKeydown(e) {
    if (!activeModalStack.length) return;
    const top = activeModalStack[activeModalStack.length - 1];
    if (e.key === 'Escape' && top.allowEscape) {
      e.preventDefault();
      top.close(false);
      return;
    }
    if (e.key === 'Tab') {
      const focusables = getFocusableElements(top.card);
      if (!focusables.length) {
        e.preventDefault();
        top.card.focus();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !top.card.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !top.card.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  }

  function confirmModal({ title, bodyHtml, confirmLabel = 'تأیید', danger = false, allowEscape = true }) {
    return new Promise((resolve) => {
      modalSeq += 1;
      const titleId = `pn-modal-title-${modalSeq}`;
      const descId = `pn-modal-desc-${modalSeq}`;
      const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop open';
      backdrop.style.zIndex = String(2000 + activeModalStack.length * 10);
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-labelledby', titleId);
      backdrop.setAttribute('aria-describedby', descId);
      backdrop.innerHTML = `
        <div class="modal-card" tabindex="-1">
          <div class="modal-header">
            <h3 id="${titleId}" style="margin:0;font-size:1.08rem;">${PN_UTILS.escapeHtml(title)}</h3>
            <button type="button" class="btn btn-ghost btn-sm" data-modal-cancel aria-label="بستن پنجره">✕</button>
          </div>
          <div id="${descId}" class="modal-body" style="font-size:0.9rem;line-height:1.85;margin-bottom:1.15rem;">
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
      const card = backdrop.querySelector('.modal-card');
      let closed = false;

      const entry = { backdrop, card, allowEscape, close: null };
      const close = (val) => {
        if (closed) return;
        closed = true;
        const idx = activeModalStack.indexOf(entry);
        if (idx !== -1) activeModalStack.splice(idx, 1);
        if (activeModalStack.length === 0) {
          document.removeEventListener('keydown', handleGlobalModalKeydown);
        }
        backdrop.remove();
        syncBackgroundInert();
        if (prevFocus && document.contains(prevFocus)) {
          try { prevFocus.focus(); } catch { /* ignore */ }
        }
        resolve(val);
      };
      entry.close = close;

      if (activeModalStack.length === 0) {
        document.addEventListener('keydown', handleGlobalModalKeydown);
      }
      activeModalStack.push(entry);
      syncBackgroundInert();

      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop && allowEscape) close(false);
      });
      backdrop.querySelectorAll('[data-modal-cancel]').forEach((b) =>
        b.addEventListener('click', () => close(false))
      );
      backdrop.querySelector('[data-modal-confirm]').addEventListener('click', () => close(true));

      // Move initial focus inside modal
      const initialTarget = backdrop.querySelector('[data-modal-confirm]') || card;
      window.requestAnimationFrame(() => {
        try { initialTarget.focus(); } catch { /* ignore */ }
      });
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
   * Renders the shared Header, Collapsible Sidebar, Notification Center,
   * User Profile Menu, Breadcrumb, Demo Role Switcher, Theme Toggle & Footer.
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
      const notifs = buildUserNotifications(user);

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
                <span class="brand-mark" aria-hidden="true">${LOGO_SVG}</span>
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

              ${
                user
                  ? `<div class="popover-wrap">
                      <button type="button" class="btn btn-secondary btn-sm" id="pn-notif-btn" aria-label="مرکز اعلان‌ها" aria-expanded="false" style="position:relative;">
                        ${ICONS.bell}
                        ${notifs.length ? '<span class="notif-dot" aria-hidden="true"></span>' : ''}
                      </button>
                      <div class="header-popover" id="pn-notif-popover" role="region" aria-label="اعلان‌های سامانه">
                        <div class="header-popover-title">
                          <span>مرکز اعلان‌ها</span>
                          <span class="badge badge-accent">${notifs.length} مورد</span>
                        </div>
                        ${
                          notifs.length
                            ? notifs
                                .map(
                                  (n) =>
                                    `<a class="notif-item" href="${PN_UTILS.resolveUrl(n.href)}">${PN_UTILS.escapeHtml(n.text)}</a>`
                                )
                                .join('')
                            : '<div class="soft" style="font-size:0.8rem;padding:0.4rem 0;">اعلان جدیدی ثبت نشده است.</div>'
                        }
                      </div>
                    </div>`
                  : ''
              }

              <button type="button" class="btn btn-secondary btn-sm" id="pn-theme-toggle" aria-pressed="${isDark}">
                ${themeButtonHtml(isDark)}
              </button>

              <button type="button" class="btn btn-ghost btn-sm" id="pn-reset-demo" title="بازنشانی داده‌های نمونه به حالت اولیه">
                ${ICONS.reset}<span>بازنشانی داده</span>
              </button>

              ${
                user
                  ? `<div class="popover-wrap">
                      <button type="button" class="btn btn-secondary btn-sm" id="pn-user-menu-btn" aria-expanded="false">
                        ${ICONS.user}<span>${PN_UTILS.escapeHtml(user.display_name.split(' ')[0])}</span>
                      </button>
                      <div class="header-popover" id="pn-user-popover" style="width:230px;">
                        <div class="header-popover-title">
                          <span>${PN_UTILS.escapeHtml(user.display_name)}</span>
                        </div>
                        <div class="user-menu-links">
                          <a class="notif-item" href="${PN_UTILS.resolveUrl('profile.html')}">پروفایل و امنیت حساب</a>
                          <a class="notif-item" href="${PN_UTILS.resolveUrl('my-records.html')}">سوابق شخصی من</a>
                          <button type="button" class="btn btn-danger btn-sm" id="pn-logout-btn" style="width:100%;margin-top:0.35rem;">
                            ${ICONS.logout}<span>خروج از حساب</span>
                          </button>
                        </div>
                      </div>
                    </div>`
                  : `<a class="btn btn-primary btn-sm" href="${PN_UTILS.resolveUrl('auth/login.html')}">ورود / ثبت‌نام</a>`
              }
            </div>
          </div>
        </header>
      `;

      document.getElementById('pn-theme-toggle')?.addEventListener('click', toggleTheme);
      document.getElementById('pn-logout-btn')?.addEventListener('click', () => PN_AUTH.logout());

      // Popover toggles (Notification Center & User Profile Menu)
      const bindPopover = (btnId, popId, otherPopId) => {
        const btn = document.getElementById(btnId);
        const pop = document.getElementById(popId);
        if (!btn || !pop) return;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const willOpen = !pop.classList.contains('open');
          document.getElementById(otherPopId)?.classList.remove('open');
          pop.classList.toggle('open', willOpen);
          btn.setAttribute('aria-expanded', String(willOpen));
        });
      };
      bindPopover('pn-notif-btn', 'pn-notif-popover', 'pn-user-popover');
      bindPopover('pn-user-menu-btn', 'pn-user-popover', 'pn-notif-popover');
      document.addEventListener('click', () => {
        document.getElementById('pn-notif-popover')?.classList.remove('open');
        document.getElementById('pn-user-popover')?.classList.remove('open');
      });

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
      const isCollapsed = localStorage.getItem(SIDEBAR_KEY) === '1';
      sidebarMount.innerHTML = `
        <div class="sidebar-backdrop" id="pn-sidebar-backdrop"></div>
        <aside class="app-sidebar ${isCollapsed ? 'collapsed' : ''}" id="pn-sidebar-drawer" aria-label="منوی اصلی سامانه">
          <div class="sidebar-top-row">
            <span class="sidebar-brand-label soft" style="font-size:0.75rem;font-weight:800;">ناوبری سامانه</span>
            <button type="button" class="btn btn-ghost btn-sm sidebar-collapse-btn" id="pn-sidebar-collapse" title="جمع یا باز کردن منوی کناری" aria-label="جمع یا باز کردن منوی کناری">
              ${ICONS.chevron}
            </button>
          </div>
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
                return `<a class="nav-link ${active}" href="${PN_UTILS.resolveUrl(it.href)}" title="${PN_UTILS.escapeHtml(it.label)}">
                  <span class="nav-ico" aria-hidden="true">${it.icon}</span>
                  <span class="nav-label">${PN_UTILS.escapeHtml(it.label)}</span>
                </a>`;
              })
              .join('')}
          </nav>
        </aside>
      `;

      const drawer = document.getElementById('pn-sidebar-drawer');
      const backdrop = document.getElementById('pn-sidebar-backdrop');
      const openBtn = document.getElementById('pn-mobile-menu-btn');
      const collapseBtn = document.getElementById('pn-sidebar-collapse');

      const toggleDrawer = (open) => {
        drawer?.classList.toggle('open', open);
        backdrop?.classList.toggle('open', open);
      };
      openBtn?.addEventListener('click', () => toggleDrawer(!drawer.classList.contains('open')));
      backdrop?.addEventListener('click', () => toggleDrawer(false));

      collapseBtn?.addEventListener('click', () => {
        const next = !drawer.classList.contains('collapsed');
        drawer.classList.toggle('collapsed', next);
        localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0');
      });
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
    if (window.PN_SPATIAL) window.PN_SPATIAL.initAll();
    if (window.PN_STORE && typeof PN_STORE.getLastRecoveryReport === 'function') {
      const rep = PN_STORE.getLastRecoveryReport();
      if (rep && rep.message && !window.__pnRecoveryShown) {
        window.__pnRecoveryShown = true;
        showToast(rep.message, rep.status === 'repaired' ? 'warning' : 'error');
      }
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

  function icon(name) { return ICONS[name] || ''; }

  return {
    icon,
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
