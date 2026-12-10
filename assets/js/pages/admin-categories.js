/**
 * PajouheshNegar — Admin Categories Management Controller (FR-25, BR-13, BR-14)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const admin = PN_AUTH.enforceGuard({ requireAuth: true, requireRole: 'admin' });
  if (!admin) return;

  PN_UI.renderShell({
    activeNav: 'admin-categories',
    breadcrumbs: [
      { label: 'پنل ادمین', href: 'admin-panel/reports.html' },
      { label: 'مدیریت دسته‌بندی‌ها' },
    ],
  });

  function render() {
    const st = PN_STORE.getState();
    const box = document.getElementById('admin-categories-table');
    box.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>نام دسته‌بندی</th>
            <th>تعداد مقالات متصل</th>
            <th>وضعیت</th>
            <th>تاریخ ایجاد</th>
            <th>عملیات</th>
          </tr>
        </thead>
        <tbody>
          ${st.categories
            .map((c) => {
              const count = st.articles.filter((a) => a.category_id === c.id).length;
              return `
                <tr>
                  <td><strong>${PN_UTILS.escapeHtml(c.name)}</strong></td>
                  <td><span class="badge badge-muted">${count} مقاله</span></td>
                  <td>
                    <span class="badge ${c.is_active ? 'badge-success' : 'badge-warning'}">
                      ${c.is_active ? 'فعال' : 'غیرفعال'}
                    </span>
                  </td>
                  <td style="font-size:0.8rem;">${PN_UTILS.formatDate(c.created_at)}</td>
                  <td>
                    <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                      <button type="button" class="btn btn-secondary btn-sm" data-rename-cat="${c.id}">تغییر نام</button>
                      <button type="button" class="btn btn-ghost btn-sm" data-toggle-cat="${c.id}">
                        ${c.is_active ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                      </button>
                      <button type="button" class="btn btn-danger btn-sm" data-del-cat="${c.id}" ${count > 0 ? 'title="طبق BR-13 قابل حذف نیست"' : ''}>
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>`;
            })
            .join('')}
        </tbody>
      </table>
    `;

    box.querySelectorAll('[data-rename-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = PN_STORE.getCategoryById(Number(btn.dataset.renameCat));
        if (!c) return;
        const name = window.prompt('نام جدید دسته‌بندی را وارد کنید:', c.name);
        if (name === null) return;
        const res = PN_STORE.updateCategory(admin, c.id, { name });
        if (!res.ok) return PN_UI.showToast(res.error, 'danger');
        PN_UI.showToast('نام دسته‌بندی ویرایش شد.', 'success');
        render();
      });
    });

    box.querySelectorAll('[data-toggle-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const c = PN_STORE.getCategoryById(Number(btn.dataset.toggleCat));
        if (!c) return;
        const res = PN_STORE.updateCategory(admin, c.id, { is_active: !c.is_active });
        if (res.ok) {
          PN_UI.showToast('وضعیت دسته‌بندی تغییر یافت.', 'success');
          render();
        }
      });
    });

    box.querySelectorAll('[data-del-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = PN_STORE.deleteCategory(admin, Number(btn.dataset.delCat));
        if (!res.ok) return PN_UI.showToast(res.error, 'danger');
        PN_UI.showToast('دسته‌بندی بدون مقاله با موفقیت حذف شد.', 'info');
        render();
      });
    });
  }

  document.getElementById('cat-add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const alertBox = document.getElementById('cat-form-alert');
    alertBox.innerHTML = '';
    const input = document.getElementById('cat-name-input');
    const res = PN_STORE.createCategory(admin, input.value);
    if (!res.ok) {
      alertBox.innerHTML = `<div class="alert alert-danger">${PN_UTILS.escapeHtml(res.error)}</div>`;
      return;
    }
    input.value = '';
    PN_UI.showToast('دسته‌بندی جدید ثبت شد.', 'success');
    render();
  });

  render();
});
