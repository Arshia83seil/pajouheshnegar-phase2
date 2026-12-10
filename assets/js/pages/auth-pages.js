/**
 * PajouheshNegar — Login & Registration Page Controller (UC-01, UC-02)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const isLogin = Boolean(document.getElementById('login-form'));
  PN_AUTH.enforceGuard({ guestOnly: true });
  PN_UI.renderShell({ activeNav: isLogin ? 'login' : 'register', showSidebar: false });

  document.querySelectorAll('[data-toggle-pwd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.togglePwd);
      if (!target) return;
      target.type = target.type === 'password' ? 'text' : 'password';
    });
  });

  if (isLogin) {
    const form = document.getElementById('login-form');
    const alertBox = document.getElementById('login-alert');
    const idInput = document.getElementById('login-identifier');
    const pwdInput = document.getElementById('login-password');

    document.querySelectorAll('[data-fill-login]').forEach((btn) => {
      btn.addEventListener('click', () => {
        idInput.value = btn.dataset.fillLogin;
        pwdInput.value = 'Pass1234';
        alertBox.innerHTML = '';
        idInput.focus();
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      alertBox.innerHTML = '';
      const res = PN_STORE.loginUser(idInput.value, pwdInput.value);
      if (!res.ok) {
        alertBox.innerHTML = `<div class="alert alert-danger">${PN_UTILS.escapeHtml(res.error)}</div>`;
        return;
      }
      PN_AUTH.setSessionUser(res.user.id);
      PN_UI.showToast(`خوش آمدید، ${res.user.display_name}!`, 'success');
      const dest = res.user.role === 'admin' ? 'admin-panel/reports.html' : 'dashboard.html';
      setTimeout(() => {
        window.location.href = PN_UTILS.resolveUrl(dest);
      }, 300);
    });
  } else {
    const form = document.getElementById('register-form');
    const alertBox = document.getElementById('register-alert');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      alertBox.innerHTML = '';
      const pwd = document.getElementById('reg-password').value;
      const pwd2 = document.getElementById('reg-password2').value;
      if (pwd !== pwd2) {
        alertBox.innerHTML = '<div class="alert alert-danger">رمز عبور و تکرار آن یکسان نیستند.</div>';
        return;
      }
      const res = PN_STORE.registerUser({
        display_name: document.getElementById('reg-display-name').value,
        username: document.getElementById('reg-username').value,
        email: document.getElementById('reg-email').value,
        password: pwd,
      });
      if (!res.ok) {
        alertBox.innerHTML = `<div class="alert alert-danger">${PN_UTILS.escapeHtml(res.error)}</div>`;
        return;
      }
      PN_AUTH.setSessionUser(res.user.id);
      PN_UI.showToast('ثبت‌نام با موفقیت انجام شد. در حال انتقال به داشبورد...', 'success');
      setTimeout(() => {
        window.location.href = PN_UTILS.resolveUrl('dashboard.html');
      }, 350);
    });
  }
});
