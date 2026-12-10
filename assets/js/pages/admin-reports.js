/**
 * PajouheshNegar — Admin Analytical Reports Controller (FR-27: R-01, R-02, R-03, R-04)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const admin = PN_AUTH.enforceGuard({ requireAuth: true, requireRole: 'admin' });
  if (!admin) return;

  PN_UI.renderShell({
    activeNav: 'admin-reports',
    breadcrumbs: [
      { label: 'پنل ادمین' },
      { label: 'گزارش‌های تحلیلی (R-01 تا R-04)' },
    ],
  });

  const st = PN_STORE.getState();
  const catFilter = document.getElementById('r04-cat-filter');
  st.categories.forEach((c) => {
    const opt = document.createElement('option');
    opt.value = String(c.id);
    opt.textContent = c.is_active ? c.name : `${c.name} (غیرفعال)`;
    catFilter.appendChild(opt);
  });

  const includeInactiveCb = document.getElementById('rep-include-inactive');
  const roleFilterSel = document.getElementById('r03-role-filter');

  function renderAll() {
    const curState = PN_STORE.getState();
    const activeUsers = curState.users.filter((u) => u.is_active).length;
    const activeShares = curState.article_shares.filter((s) => s.is_active).length;
    const completedReadings = curState.reading_records.filter((r) => r.status === 'completed').length;

    document.getElementById('rep-kpis').innerHTML = `
      <div class="kpi-card">
        <div class="kpi-label">کل مقالات سامانه</div>
        <div class="kpi-value">${curState.articles.length}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">کاربران فعال / کل</div>
        <div class="kpi-value">${activeUsers} <span class="soft" style="font-size:1rem;">/ ${curState.users.length}</span></div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">اشتراک‌های فعال</div>
        <div class="kpi-value">${activeShares}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">مطالعات تکمیل‌شده</div>
        <div class="kpi-value">${completedReadings}</div>
      </div>
    `;

    const incInactive = includeInactiveCb.checked;

    // R-01
    const r01 = PN_STORE.getReportR01({ includeInactive: incInactive });
    PN_CHARTS.renderDonut(
      document.getElementById('r01-chart'),
      r01.map((row) => ({ label: row.name, value: row.article_count })),
      'کل مقالات'
    );
    document.getElementById('r01-table').innerHTML = `
      <table>
        <thead>
          <tr><th>دسته‌بندی</th><th>وضعیت</th><th>تعداد مقاله</th><th>سهم (%)</th></tr>
        </thead>
        <tbody>
          ${r01
            .map(
              (r) => `
            <tr>
              <td><strong>${PN_UTILS.escapeHtml(r.name)}</strong></td>
              <td><span class="badge ${r.is_active ? 'badge-success' : 'badge-warning'}">${r.is_active ? 'فعال' : 'غیرفعال'}</span></td>
              <td>${r.article_count}</td>
              <td><strong>${r.percentage.toFixed(1)}%</strong></td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;

    // R-02
    const r02 = PN_STORE.getReportR02({ includeInactive: incInactive });
    PN_CHARTS.renderHorizontalBars(
      document.getElementById('r02-chart'),
      r02.map((row) => ({
        label: row.name,
        value: row.completion_rate,
        displayValue: `${row.completion_rate.toFixed(1)}% (${row.avg_days !== null ? `${row.avg_days} روز` : 'قابل محاسبه نیست'})`,
      }))
    );
    document.getElementById('r02-table').innerHTML = `
      <table>
        <thead>
          <tr>
            <th>دسته‌بندی</th>
            <th>صف</th>
            <th>در حال</th>
            <th>تکمیل</th>
            <th>نرخ تکمیل</th>
            <th>میانگین روز</th>
          </tr>
        </thead>
        <tbody>
          ${r02
            .map(
              (r) => `
            <tr>
              <td><strong>${PN_UTILS.escapeHtml(r.name)}</strong></td>
              <td>${r.queued}</td>
              <td>${r.reading}</td>
              <td>${r.completed}</td>
              <td><strong>${r.completion_rate.toFixed(1)}%</strong></td>
              <td>${r.avg_days !== null ? `${r.avg_days} روز` : '<span class="soft">قابل محاسبه نیست</span>'}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;

    // R-03
    const r03 = PN_STORE.getReportR03({ roleFilter: roleFilterSel.value });
    document.getElementById('r03-table').innerHTML = `
      <table>
        <thead>
          <tr>
            <th>کاربر</th>
            <th>نقش</th>
            <th>مقالات ثبت‌شده</th>
            <th>اشتراک فعال</th>
            <th>اشتراک لغوشده</th>
            <th>خلاصه‌ها</th>
            <th>دیدگاه‌ها</th>
          </tr>
        </thead>
        <tbody>
          ${r03
            .map(
              (r) => `
            <tr>
              <td>
                <strong>${PN_UTILS.escapeHtml(r.display_name)}</strong>
                <div class="soft ltr" style="font-size:0.75rem;">@${PN_UTILS.escapeHtml(r.username)}</div>
              </td>
              <td><span class="badge ${r.role === 'admin' ? 'badge-primary' : 'badge-accent'}">${PN_CONFIG.LABELS.ROLE[r.role]}</span></td>
              <td><strong>${r.articles_count}</strong></td>
              <td>${r.active_shares}</td>
              <td>${r.revoked_shares}</td>
              <td>${r.summaries_count}</td>
              <td>${r.comments_count}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    `;

    // R-04
    const r04 = PN_STORE.getReportR04({ categoryId: catFilter.value || null });
    document.getElementById('r04-table').innerHTML = r04.length
      ? `
        <table>
          <thead>
            <tr>
              <th>رتبه</th>
              <th>عنوان مقاله (بدون لینک محتوای خصوصی)</th>
              <th>دسته‌بندی</th>
              <th>اشتراک فعال</th>
              <th>دیدگاه</th>
              <th>ارزیابی</th>
              <th>شاخص تعامل</th>
              <th>میانگین کل</th>
            </tr>
          </thead>
          <tbody>
            ${r04
              .map(
                (r, idx) => `
              <tr>
                <td><span class="badge badge-primary">#${idx + 1}</span></td>
                <td>
                  <strong>${PN_UTILS.escapeHtml(r.title)}</strong>
                  <div class="soft" style="font-size:0.75rem;">ID: ${r.article_id} · مالک: ${PN_UTILS.escapeHtml(r.owner_name)}</div>
                </td>
                <td>${PN_UTILS.escapeHtml(r.category_name)}</td>
                <td>${r.active_shares}</td>
                <td>${r.comments_count}</td>
                <td>${r.ratings_count}</td>
                <td><strong>${r.interaction_score}</strong></td>
                <td>${r.overall_average !== null ? `<span aria-label="امتیاز ${r.overall_average.toFixed(2)} از ۵">${PN_UI.icon('star')} ${r.overall_average.toFixed(2)}</span>` : '<span class="soft">بدون ارزیابی</span>'}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>`
      : '<div class="empty-state">مقاله‌ای در این دسته‌بندی یافت نشد.</div>';

    // Table 11: OrphanedFileQueue
    const orphans = curState.orphaned_file_queue;
    document.getElementById('orphan-queue-table').innerHTML = orphans.length
      ? `
        <table>
          <thead>
            <tr><th>ID</th><th>مسیر فایل</th><th>علت</th><th>وضعیت</th><th>تلاش‌ها</th><th>تاریخ ایجاد</th></tr>
          </thead>
          <tbody>
            ${orphans
              .map(
                (o) => `
              <tr>
                <td>#${o.id}</td>
                <td class="ltr" style="font-family:var(--font-mono);font-size:0.78rem;">${PN_UTILS.escapeHtml(o.file_path)}</td>
                <td>${PN_UTILS.escapeHtml(o.reason)}</td>
                <td><span class="badge badge-muted">${PN_UTILS.escapeHtml(o.status)}</span></td>
                <td>${o.retry_count} / ${o.max_retries}</td>
                <td style="font-size:0.8rem;">${PN_UTILS.formatDateTime(o.created_at)}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>`
      : '<div class="empty-state">صف پاک‌سازی خالی است.</div>';
  }

  includeInactiveCb.addEventListener('change', renderAll);
  roleFilterSel.addEventListener('change', renderAll);
  catFilter.addEventListener('change', renderAll);

  renderAll();
});
