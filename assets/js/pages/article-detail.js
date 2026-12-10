/**
 * PajouheshNegar — Full Article Detail & Research Interactions Controller
 * Covers FR-05, FR-07, FR-15, FR-16..22, FR-28 and BR-12, BR-21, BR-25..32.
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const user = PN_AUTH.enforceGuard({ requireAuth: true });
  if (!user) return;

  const articleId = Number(PN_UTILS.getQueryParam('id'));
  const access = PN_STORE.getArticleAccess(user, articleId);
  if (access === 'none') {
    window.location.replace(PN_UTILS.resolveUrl('404.html'));
    return;
  }

  let article = PN_STORE.getArticleById(articleId);
  const isOwner = access === 'owner';
  const canFeedback = access === 'owner' || access === 'share_feedback';

  PN_UI.renderShell({
    activeNav: isOwner ? 'articles' : 'shared-with-me',
    breadcrumbs: [
      { label: 'داشبورد', href: 'dashboard.html' },
      { label: isOwner ? 'مقالات من' : 'مقالات اشتراکی', href: isOwner ? 'articles/index.html' : 'shared-with-me.html' },
      { label: article.title },
    ],
  });

  // Tab switching
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      document.getElementById(`panel-${btn.dataset.tab}`)?.classList.add('active');
    });
  });

  function renderHeaderAndMeta() {
    article = PN_STORE.getArticleById(articleId);
    const cat = PN_STORE.getCategoryById(article.category_id);
    const owner = PN_STORE.getUserById(article.owner_id);
    const share = !isOwner ? PN_STORE.getActiveShare(articleId, user.id) : null;

    document.getElementById('detail-header-card').innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;flex-wrap:wrap;">
        <div style="flex:1;min-width:260px;">
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;margin-bottom:0.6rem;">
            <span class="badge ${isOwner ? 'badge-primary' : 'badge-accent'}">
              ${isOwner ? 'مالک مقاله' : `گیرنده اشتراک (${PN_CONFIG.LABELS.SHARE_PERMISSION[share.permission_level]})`}
            </span>
            <span class="badge badge-muted">${PN_UTILS.escapeHtml(cat ? cat.name : '—')}</span>
            <span class="badge badge-muted">سال ${article.publication_year}</span>
          </div>
          <h1 style="font-size:1.55rem;margin-bottom:0.45rem;">${PN_UTILS.escapeHtml(article.title)}</h1>
          <div class="soft" style="font-size:0.9rem;">
            نویسندگان: <strong>${PN_UTILS.escapeHtml(article.authors)}</strong>
            · ثبت‌شده توسط: <strong>${PN_UTILS.escapeHtml(owner ? owner.display_name : '—')}</strong>
            · تاریخ ثبت: ${PN_UTILS.formatDate(article.created_at)}
          </div>
          ${
            article.doi
              ? `<div style="margin-top:0.5rem;font-size:0.82rem;">شناسه DOI: <code class="ltr" style="font-family:var(--font-mono);">${PN_UTILS.escapeHtml(article.doi)}</code></div>`
              : ''
          }
        </div>
        <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          ${
            isOwner
              ? `
                <a class="btn btn-secondary btn-sm" href="edit.html?id=${article.id}">${PN_UI.icon('edit')} ویرایش</a>
                <a class="btn btn-accent btn-sm" href="shares.html?id=${article.id}">${PN_UI.icon('share')} مدیریت اشتراک‌ها</a>
                <button type="button" class="btn btn-danger btn-sm" id="btn-delete-article">${PN_UI.icon('trash')} حذف مقاله</button>
              `
              : `<button type="button" class="btn btn-danger btn-sm" id="btn-leave-share">خروج از اشتراک (FR-15)</button>`
          }
        </div>
      </div>
    `;

    document.getElementById('btn-delete-article')?.addEventListener('click', async () => {
      const impact = PN_STORE.getDeleteImpact(article.id);
      const ok = await PN_UI.confirmModal({
        title: 'تأیید حذف کامل مقاله (BR-12)',
        bodyHtml: `
          <p>آیا از حذف مقاله <strong>«${PN_UTILS.escapeHtml(article.title)}»</strong> اطمینان دارید؟ این عملیات غیرقابل بازگشت است و موارد زیر به‌صورت آبشاری حذف می‌شوند:</p>
          <ul style="margin:0.65rem 0 0;padding-right:1.25rem;">
            <li>گیرندگان فعال اشتراک: <strong>${impact.activeRecipientsCount}</strong> نفر</li>
            <li>تعداد دیدگاه‌ها: <strong>${impact.commentsCount}</strong> دیدگاه</li>
            <li>تعداد ارزیابی‌ها: <strong>${impact.ratingsCount}</strong> ارزیابی</li>
            <li>تعداد خلاصه‌ها: <strong>${impact.summariesCount}</strong> خلاصه</li>
          </ul>
        `,
        confirmLabel: 'حذف قطعی مقاله',
        danger: true,
      });
      if (ok) {
        const res = PN_STORE.deleteArticle(user, article.id);
        if (res.ok) {
          PN_UI.showToast('مقاله و تمام رکوردهای وابسته با موفقیت حذف شدند.', 'success');
          setTimeout(() => (window.location.href = 'index.html'), 350);
        } else {
          PN_UI.showToast(res.error, 'danger');
        }
      }
    });

    document.getElementById('btn-leave-share')?.addEventListener('click', async () => {
      const ok = await PN_UI.confirmModal({
        title: 'خروج از اشتراک مقاله (BR-32)',
        bodyHtml:
          'با خروج از اشتراک، دسترسی شما به این مقاله بسته می‌شود و رکورد مطالعه شما حذف می‌گردد؛ اما خلاصه، پیوست‌ها و یادداشت‌های شخصی شما به‌صورت «فقط خواندنی و قابل حذف» در صفحه «سوابق شخصی من» باقی می‌مانند.',
        confirmLabel: 'خروج از اشتراک',
        danger: true,
      });
      if (ok) {
        const res = PN_STORE.leaveSharedArticle(user, article.id);
        if (res.ok) {
          PN_UI.showToast('از اشتراک مقاله خارج شدید.', 'info');
          setTimeout(() => (window.location.href = PN_UTILS.resolveUrl('shared-with-me.html')), 350);
        }
      }
    });

    const keywordsHtml = article.keywords
      ? article.keywords
          .split(/[,،]/)
          .map((k) => k.trim())
          .filter(Boolean)
          .map((k) => `<span class="badge badge-muted">${PN_UTILS.escapeHtml(k)}</span>`)
          .join(' ')
      : '<span class="soft">کلیدواژه‌ای ثبت نشده است.</span>';

    document.getElementById('detail-abstract-card').innerHTML = `
      <h2 style="font-size:1.05rem;margin-bottom:0.6rem;">چکیده و کلیدواژه‌ها</h2>
      <p style="font-size:0.92rem;line-height:1.9;margin-bottom:0.85rem;">
        ${article.abstract ? PN_UTILS.escapeHtml(article.abstract) : '<span class="soft">چکیده‌ای برای این مقاله ثبت نشده است.</span>'}
      </p>
      <div style="display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;">
        <span class="soft" style="font-size:0.82rem;">کلیدواژه‌ها:</span>
        ${keywordsHtml}
      </div>
    `;

    document.getElementById('detail-files-card').innerHTML = `
      <h3 style="font-size:1rem;margin-bottom:0.75rem;">فایل مقاله و منبع (FR-28)</h3>
      <div style="display:flex;flex-direction:column;gap:0.65rem;">
        ${
          article.pdf_file
            ? `<button type="button" class="btn btn-primary btn-sm" id="btn-download-pdf">${PN_UI.icon('file')} دریافت کنترل‌شده PDF</button>
               <div class="soft ltr" style="font-size:0.75rem;word-break:break-all;">${PN_UTILS.escapeHtml(article.pdf_file.split('/').pop())}</div>`
            : '<div class="soft" style="font-size:0.84rem;">فایل PDF بارگذاری نشده است.</div>'
        }
        ${
          (article.source_url && PN_UTILS.isValidHttpUrl(article.source_url))
            ? `<a class="btn btn-secondary btn-sm" href="${PN_UTILS.escapeHtml(article.source_url)}" target="_blank" rel="noopener noreferrer">${PN_UI.icon('globe')} باز کردن لینک منبع آنلاین</a>`
            : ''
        }
      </div>
    `;

    document.getElementById('btn-download-pdf')?.addEventListener('click', () => {
      const fname = article.pdf_file.split('/').pop();
      PN_UTILS.simulateControlledDownload(fname, 'application/pdf');
      PN_UI.showToast('درخواست دریافت کنترل‌شده فایل PDF ثبت شد (شبیه‌سازی مسیر خصوصی FR-28).', 'info');
    });
  }

  function renderReadingPanel() {
    const rec = PN_STORE.getReadingRecord(user.id, articleId);
    const current = rec ? rec.status : null;
    let durationText = '—';
    if (rec && rec.started_at && rec.finished_at) {
      const days = Math.max(
        0,
        (new Date(rec.finished_at).getTime() - new Date(rec.started_at).getTime()) / (1000 * 60 * 60 * 24)
      );
      durationText = `${days.toFixed(1)} روز`;
    }

    document.getElementById('detail-reading-card').innerHTML = `
      <h3 style="font-size:1rem;margin-bottom:0.65rem;">وضعیت مطالعه من (BR-25/26)</h3>
      <div style="display:flex;flex-direction:column;gap:0.45rem;margin-bottom:0.9rem;">
        ${['queued', 'reading', 'completed']
          .map(
            (stKey) => `
            <button type="button" class="btn ${current === stKey ? 'btn-primary' : 'btn-secondary'} btn-sm" data-set-status="${stKey}" style="justify-content:space-between;">
              <span>${PN_CONFIG.LABELS.READING_STATUS[stKey]}</span>
              <span>${current === stKey ? '✓ فعال' : ''}</span>
            </button>`
          )
          .join('')}
      </div>
      <div style="font-size:0.8rem;display:flex;flex-direction:column;gap:0.35rem;border-top:1px solid var(--pn-border);padding-top:0.65rem;">
        <div style="display:flex;justify-content:space-between;"><span class="soft">افزودن به صف:</span><span>${rec ? PN_UTILS.formatDateTime(rec.added_at) : 'ثبت نشده'}</span></div>
        <div style="display:flex;justify-content:space-between;"><span class="soft">شروع (<span class="ltr">started_at</span>):</span><span>${rec ? PN_UTILS.formatDateTime(rec.started_at) : '—'}</span></div>
        <div style="display:flex;justify-content:space-between;"><span class="soft">پایان (<span class="ltr">finished_at</span>):</span><span>${rec ? PN_UTILS.formatDateTime(rec.finished_at) : '—'}</span></div>
        <div style="display:flex;justify-content:space-between;"><span class="soft">مدت مطالعه:</span><strong>${durationText}</strong></div>
      </div>
    `;

    document.querySelectorAll('[data-set-status]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = PN_STORE.setReadingStatus(user, articleId, btn.dataset.setStatus);
        if (res.ok) {
          PN_UI.showToast(`وضعیت مطالعه به «${PN_CONFIG.LABELS.READING_STATUS[btn.dataset.setStatus]}» تغییر یافت.`, 'success');
          renderReadingPanel();
        } else {
          PN_UI.showToast(res.error, 'danger');
        }
      });
    });
  }

  function renderRatingSummaryCard() {
    const stats = PN_STORE.getArticleRatingStats(articleId);
    const box = document.getElementById('detail-rating-summary-card');
    if (stats.count === 0) {
      box.innerHTML = `
        <h3 style="font-size:1rem;margin-bottom:0.5rem;">میانگین ارزیابی (FR-22)</h3>
        <div class="empty-state" style="padding:1rem;">بدون ارزیابی</div>
      `;
      return;
    }
    const rows = [
      ['نوآوری (Novelty)', stats.novelty],
      ['روش‌شناسی (Methodology)', stats.methodology],
      ['وضوح (Clarity)', stats.clarity],
      ['ارتباط (Relevance)', stats.relevance],
    ];
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">
        <h3 style="font-size:1rem;margin:0;">میانگین ارزیابی</h3>
        <span class="badge badge-primary" aria-label="میانگین امتیاز ${stats.overall} از ۵ بر اساس ${stats.count} رأی">${PN_UI.icon('star')} ${stats.overall} / ۵ (${stats.count} رأی)</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:0.55rem;">
        ${rows
          .map(
            ([lbl, val]) => `
            <div>
              <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:0.2rem;">
                <span>${lbl}</span><strong>${val}</strong>
              </div>
              <div class="meter-track"><div class="meter-fill" style="width:${(val / 5) * 100}%;"></div></div>
            </div>`
          )
          .join('')}
      </div>
    `;
  }

  function renderSummaryTab() {
    const st = PN_STORE.getState();
    const mySummary = st.summaries.find((s) => s.article_id === articleId && s.author_id === user.id) || null;
    const ownerSummary = !isOwner
      ? st.summaries.find((s) => s.article_id === articleId && s.author_id === article.owner_id && s.is_shared_with_recipients)
      : null;

    let ownerBlock = '';
    if (ownerSummary) {
      const ownerAtts = st.summary_attachments.filter((a) => a.summary_id === ownerSummary.id);
      ownerBlock = `
        <div class="alert alert-info" style="margin-bottom:1.1rem;">
          <div style="font-weight:800;margin-bottom:0.4rem;">خلاصه اشتراک‌گذاری‌شده توسط مالک مقاله (فقط خواندنی):</div>
          <p style="margin:0 0 0.5rem;white-space:pre-wrap;">${PN_UTILS.escapeHtml(ownerSummary.content)}</p>
          ${
            ownerAtts.length
              ? `<div style="display:flex;gap:0.45rem;flex-wrap:wrap;">${ownerAtts
                  .map(
                    (a) =>
                      `<button type="button" class="btn btn-secondary btn-sm" data-dl-att="${a.id}">${PN_UI.icon('paperclip')} ${PN_UTILS.escapeHtml(a.original_filename)}</button>`
                  )
                  .join('')}</div>`
              : ''
          }
        </div>
      `;
    }

    const myAtts = mySummary ? st.summary_attachments.filter((a) => a.summary_id === mySummary.id) : [];

    document.getElementById('panel-summary').innerHTML = `
      ${ownerBlock}
      <form id="summary-form">
        <div class="form-group">
          <label class="form-label" for="summary-content">خلاصه علمی شما (حداکثر ۵۰۰۰ کاراکتر — FR-14)</label>
          <textarea class="form-control" id="summary-content" rows="6" maxlength="5000" placeholder="یافته‌های کلیدی، روش پژوهش و نتیجه‌گیری خود را بنویسید...">${mySummary ? PN_UTILS.escapeHtml(mySummary.content) : ''}</textarea>
          <div class="form-hint" id="summary-counter">${mySummary ? mySummary.content.length : 0} / 5000 کاراکتر</div>
        </div>
        ${
          isOwner
            ? `<label style="display:flex;align-items:center;gap:0.5rem;font-size:0.86rem;margin-bottom:0.9rem;cursor:pointer;">
                <input type="checkbox" id="summary-share-toggle" ${mySummary?.is_shared_with_recipients ? 'checked' : ''}>
                <span>نمایش این خلاصه (و پیوست‌های آن) به‌صورت فقط‌خواندنی برای گیرندگان اشتراک</span>
              </label>`
            : ''
        }
        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary btn-sm">ذخیره خلاصه</button>
          ${mySummary ? '<button type="button" class="btn btn-danger btn-sm" id="btn-delete-summary">حذف خلاصه من</button>' : ''}
        </div>
      </form>

      <div style="margin-top:1.3rem;padding-top:1rem;border-top:1px solid var(--pn-border);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.65rem;flex-wrap:wrap;gap:0.5rem;">
          <h4 style="margin:0;font-size:0.94rem;">فایل‌های پیوست خلاصه (${myAtts.length} از ۳ — حداکثر ۵ مگابایت، BR-28)</h4>
          ${
            mySummary && myAtts.length < 3
              ? `<label class="btn btn-secondary btn-sm" style="cursor:pointer;">
                  ${PN_UI.icon('plus')} افزودن پیوست
                  <input type="file" id="att-file-input" accept=".pdf,.png,.jpg,.jpeg,.docx,.txt" style="display:none;">
                </label>`
              : !mySummary
                ? '<span class="soft" style="font-size:0.8rem;">برای افزودن پیوست ابتدا خلاصه را ذخیره کنید.</span>'
                : '<span class="badge badge-warning">سقف ۳ پیوست تکمیل است</span>'
          }
        </div>
        ${
          myAtts.length
            ? `<div style="display:flex;flex-direction:column;gap:0.5rem;">
                ${myAtts
                  .map(
                    (a) => `
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:0.6rem;padding:0.55rem 0.75rem;border:1px solid var(--pn-border);border-radius:10px;background:var(--pn-surface-solid);">
                    <div>
                      <strong style="font-size:0.85rem;">${PN_UI.icon('paperclip')} ${PN_UTILS.escapeHtml(a.original_filename)}</strong>
                      <span class="soft" style="font-size:0.78rem;"> (${PN_UTILS.formatBytes(a.file_size)})</span>
                    </div>
                    <div style="display:flex;gap:0.35rem;">
                      <button type="button" class="btn btn-ghost btn-sm" data-dl-att="${a.id}">دانلود</button>
                      <button type="button" class="btn btn-danger btn-sm" data-del-att="${a.id}">حذف</button>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>`
            : '<div class="soft" style="font-size:0.84rem;">پیوستی ثبت نشده است.</div>'
        }
      </div>
    `;

    const textarea = document.getElementById('summary-content');
    textarea?.addEventListener('input', () => {
      document.getElementById('summary-counter').textContent = `${textarea.value.length} / 5000 کاراکتر`;
    });

    document.getElementById('summary-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = PN_STORE.saveSummary(user, articleId, {
        content: textarea.value,
        is_shared_with_recipients: document.getElementById('summary-share-toggle')?.checked || false,
      });
      if (!res.ok) return PN_UI.showToast(res.error, 'danger');
      PN_UI.showToast('خلاصه با موفقیت ذخیره شد.', 'success');
      renderSummaryTab();
    });

    document.getElementById('btn-delete-summary')?.addEventListener('click', async () => {
      const ok = await PN_UI.confirmModal({
        title: 'حذف خلاصه',
        bodyHtml: 'خلاصه شما و تمام فایل‌های پیوست آن حذف خواهند شد. ادامه می‌دهید؟',
        confirmLabel: 'حذف',
        danger: true,
      });
      if (ok) {
        PN_STORE.deleteSummary(user, mySummary.id);
        PN_UI.showToast('خلاصه حذف شد.', 'info');
        renderSummaryTab();
      }
    });

    document.getElementById('att-file-input')?.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file || !mySummary) return;
      const res = PN_STORE.addSummaryAttachment(user, mySummary.id, {
        original_filename: file.name,
        mime_type: file.type,
        file_size: file.size,
      });
      if (!res.ok) return PN_UI.showToast(res.error, 'danger');
      PN_UI.showToast('فایل پیوست با موفقیت اضافه شد.', 'success');
      renderSummaryTab();
    });

    document.querySelectorAll('[data-dl-att]').forEach((b) => {
      b.addEventListener('click', () => {
        const att = PN_STORE.getState().summary_attachments.find((x) => x.id === Number(b.dataset.dlAtt));
        if (att) PN_UTILS.simulateControlledDownload(att.original_filename, att.mime_type);
      });
    });

    document.querySelectorAll('[data-del-att]').forEach((b) => {
      b.addEventListener('click', () => {
        const res = PN_STORE.deleteSummaryAttachment(user, Number(b.dataset.delAtt));
        if (res.ok) {
          PN_UI.showToast('پیوست حذف شد.', 'info');
          renderSummaryTab();
        }
      });
    });
  }

  function renderNotesTab() {
    const notes = PN_STORE.getState()
      .personal_notes.filter((n) => n.article_id === articleId && n.author_id === user.id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    document.getElementById('panel-notes').innerHTML = `
      <div class="alert alert-info">
        ${PN_UI.icon('lock')} یادداشت‌های شخصی (FR-20) کاملاً خصوصی هستند و برای مالک مقاله، گیرندگان دیگر و حتی مدیر سامانه قابل مشاهده نیستند.
      </div>
      <form id="note-form" style="margin-bottom:1.1rem;">
        <div class="form-group">
          <label class="form-label" for="note-content">یادداشت جدید (حداکثر ۲۰۰۰ کاراکتر)</label>
          <textarea class="form-control" id="note-content" rows="3" maxlength="2000" placeholder="نکته‌ای برای مطالعه بعدی یا ایده‌ای برای پایان‌نامه..."></textarea>
        </div>
        <button type="submit" class="btn btn-primary btn-sm">افزودن یادداشت شخصی</button>
      </form>
      <div style="display:flex;flex-direction:column;gap:0.75rem;">
        ${
          notes.length
            ? notes
                .map(
                  (n) => `
              <div style="padding:0.85rem;border:1px solid var(--pn-border);border-radius:12px;background:var(--pn-surface-solid);">
                <p style="margin:0 0 0.55rem;white-space:pre-wrap;font-size:0.9rem;">${PN_UTILS.escapeHtml(n.content)}</p>
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;">
                  <span class="soft">${PN_UTILS.formatDateTime(n.updated_at)}</span>
                  <button type="button" class="btn btn-danger btn-sm" data-del-note="${n.id}">حذف</button>
                </div>
              </div>`
                )
                .join('')
            : '<div class="empty-state">هنوز یادداشت شخصی روی این مقاله ثبت نکرده‌اید.</div>'
        }
      </div>
    `;

    document.getElementById('note-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const ta = document.getElementById('note-content');
      const res = PN_STORE.addPersonalNote(user, articleId, ta.value);
      if (!res.ok) return PN_UI.showToast(res.error, 'danger');
      PN_UI.showToast('یادداشت شخصی ثبت شد.', 'success');
      renderNotesTab();
    });

    document.querySelectorAll('[data-del-note]').forEach((b) => {
      b.addEventListener('click', () => {
        PN_STORE.deletePersonalNote(user, Number(b.dataset.delNote));
        PN_UI.showToast('یادداشت حذف شد.', 'info');
        renderNotesTab();
      });
    });
  }

  function renderCommentsTab() {
    const comments = PN_STORE.getState()
      .comments.filter((c) => c.article_id === articleId)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    const composer = canFeedback
      ? `
        <form id="comment-form" style="margin-bottom:1.25rem;padding-bottom:1.1rem;border-bottom:1px solid var(--pn-border);">
          <div class="form-group">
            <label class="form-label" for="cmt-content">متن دیدگاه جدید (حداکثر ۲۰۰۰ کاراکتر — FR-21) <span class="req">*</span></label>
            <textarea class="form-control" id="cmt-content" rows="3" maxlength="2000" placeholder="تحلیل، نقد یا پرسش علمی خود را بنویسید..."></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="cmt-section">عنوان بخش (اختیاری، حداکثر ۱۰۰ کاراکتر)</label>
              <input class="form-control" type="text" id="cmt-section" maxlength="100" placeholder="مثلاً: Section 3.2 - Methodology">
            </div>
            <div class="form-group">
              <label class="form-label" for="cmt-page">شماره صفحه (اختیاری، عدد مثبت)</label>
              <input class="form-control ltr" type="number" id="cmt-page" min="1" placeholder="4">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="cmt-quote">متن نقل‌قول (اختیاری، حداکثر ۳۰۰ کاراکتر)</label>
            <input class="form-control" type="text" id="cmt-quote" maxlength="300" placeholder="عبارت دقیق نقل‌قول‌شده از مقاله...">
          </div>
          <button type="submit" class="btn btn-primary btn-sm">ثبت دیدگاه</button>
        </form>`
      : '<div class="alert alert-warning">سطح دسترسی اشتراک شما «فقط مشاهده» (<span class="ltr">view_only</span>) است؛ امکان ثبت دیدگاه جدید ندارید.</div>';

    document.getElementById('panel-comments').innerHTML = `
      ${composer}
      <div style="display:flex;flex-direction:column;gap:0.85rem;">
        ${
          comments.length
            ? comments
                .map((c) => {
                  const author = PN_STORE.getUserById(c.author_id);
                  const canEdit = c.author_id === user.id && canFeedback;
                  const canDel = isOwner || canEdit;
                  const hasAnchor = c.section_title || c.page_number || c.quoted_text;
                  return `
                    <article style="padding:0.95rem;border:1px solid var(--pn-border);border-radius:14px;background:var(--pn-surface-solid);">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.45rem;">
                        <div>
                          <strong>${PN_UTILS.escapeHtml(author ? author.display_name : 'کاربر')}</strong>
                          <span class="soft" style="font-size:0.78rem;"> · ${PN_UTILS.formatDateTime(c.created_at)}</span>
                          ${c.is_edited ? '<span class="badge badge-muted" style="margin-right:0.35rem;">ویرایش‌شده</span>' : ''}
                        </div>
                        <div style="display:flex;gap:0.35rem;">
                          ${canEdit ? `<button type="button" class="btn btn-ghost btn-sm" data-edit-cmt="${c.id}">ویرایش</button>` : ''}
                          ${canDel ? `<button type="button" class="btn btn-danger btn-sm" data-del-cmt="${c.id}">حذف</button>` : ''}
                        </div>
                      </div>
                      ${
                        hasAnchor
                          ? `<div style="font-size:0.8rem;padding:0.45rem 0.65rem;border-right:3px solid var(--pn-accent);background:var(--pn-bg);border-radius:8px;margin-bottom:0.55rem;">
                              ${c.section_title ? `<span>بخش: <strong>${PN_UTILS.escapeHtml(c.section_title)}</strong></span> ` : ''}
                              ${c.page_number ? `<span>· صفحه <strong>${c.page_number}</strong></span>` : ''}
                              ${c.quoted_text ? `<div class="soft" style="margin-top:0.25rem;">«${PN_UTILS.escapeHtml(c.quoted_text)}»</div>` : ''}
                            </div>`
                          : ''
                      }
                      <p style="margin:0;white-space:pre-wrap;font-size:0.9rem;">${PN_UTILS.escapeHtml(c.content)}</p>
                    </article>`;
                })
                .join('')
            : '<div class="empty-state">هنوز دیدگاهی برای این مقاله ثبت نشده است.</div>'
        }
      </div>
    `;

    document.getElementById('comment-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = PN_STORE.addComment(user, articleId, {
        content: document.getElementById('cmt-content').value,
        section_title: document.getElementById('cmt-section').value,
        page_number: document.getElementById('cmt-page').value,
        quoted_text: document.getElementById('cmt-quote').value,
      });
      if (!res.ok) return PN_UI.showToast(res.error, 'danger');
      PN_UI.showToast('دیدگاه شما ثبت شد.', 'success');
      renderCommentsTab();
    });

    document.querySelectorAll('[data-edit-cmt]').forEach((b) => {
      b.addEventListener('click', () => {
        const c = PN_STORE.getState().comments.find((x) => x.id === Number(b.dataset.editCmt));
        if (!c) return;
        const updated = window.prompt('متن جدید دیدگاه را وارد کنید:', c.content);
        if (updated === null) return;
        const res = PN_STORE.editComment(user, c.id, {
          content: updated,
          section_title: c.section_title,
          page_number: c.page_number,
          quoted_text: c.quoted_text,
        });
        if (!res.ok) return PN_UI.showToast(res.error, 'danger');
        PN_UI.showToast('دیدگاه ویرایش شد.', 'success');
        renderCommentsTab();
      });
    });

    document.querySelectorAll('[data-del-cmt]').forEach((b) => {
      b.addEventListener('click', async () => {
        const ok = await PN_UI.confirmModal({
          title: 'حذف دیدگاه (Hard Delete)',
          bodyHtml: 'آیا از حذف قطعی این دیدگاه اطمینان دارید؟',
          confirmLabel: 'حذف دیدگاه',
          danger: true,
        });
        if (ok) {
          const res = PN_STORE.deleteComment(user, Number(b.dataset.delCmt));
          if (res.ok) {
            PN_UI.showToast('دیدگاه حذف شد.', 'info');
            renderCommentsTab();
          } else {
            PN_UI.showToast(res.error, 'danger');
          }
        }
      });
    });
  }

  function renderRatingsTab() {
    const ratings = PN_STORE.getState().review_ratings.filter((r) => r.article_id === articleId);
    const mine = ratings.find((r) => r.author_id === user.id) || null;

    const formHtml = canFeedback
      ? `
        <form id="rating-form" style="margin-bottom:1.25rem;padding-bottom:1.1rem;border-bottom:1px solid var(--pn-border);">
          <h4 style="margin-bottom:0.7rem;font-size:0.95rem;">${mine ? 'ویرایش ارزیابی چهارمعیاره شما' : 'ثبت ارزیابی چهارمعیاره شما (FR-22)'}</h4>
          <div class="form-row">
            ${[
              ['novelty', 'نوآوری (Novelty)', mine?.novelty || 4],
              ['methodology', 'روش‌شناسی (Methodology)', mine?.methodology || 4],
              ['clarity', 'وضوح (Clarity)', mine?.clarity || 4],
              ['relevance', 'ارتباط (Relevance)', mine?.relevance || 4],
            ]
              .map(
                ([k, lbl, val]) => `
                <div class="form-group">
                  <label class="form-label" for="rate-${k}">${lbl} (۱ تا ۵)</label>
                  <select class="form-control" id="rate-${k}">
                    ${[5, 4, 3, 2, 1]
                      .map((n) => `<option value="${n}" ${val === n ? 'selected' : ''}>${n} ستاره</option>`)
                      .join('')}
                  </select>
                </div>`
              )
              .join('')}
          </div>
          <div class="form-group">
            <label class="form-label" for="rate-comment">توضیح نقد ارزیابی (اختیاری، حداکثر ۱۰۰۰ کاراکتر)</label>
            <textarea class="form-control" id="rate-comment" rows="2" maxlength="1000" placeholder="جمع‌بندی نقد علمی خود را بنویسید...">${mine?.comment_text ? PN_UTILS.escapeHtml(mine.comment_text) : ''}</textarea>
          </div>
          <button type="submit" class="btn btn-primary btn-sm">ذخیره ارزیابی</button>
        </form>`
      : '<div class="alert alert-warning">با سطح دسترسی «فقط مشاهده» امکان ثبت امتیازدهی وجود ندارد.</div>';

    document.getElementById('panel-ratings').innerHTML = `
      ${formHtml}
      <div style="display:flex;flex-direction:column;gap:0.75rem;">
        ${
          ratings.length
            ? ratings
                .map((r) => {
                  const author = PN_STORE.getUserById(r.author_id);
                  const avg = ((r.novelty + r.methodology + r.clarity + r.relevance) / 4).toFixed(2);
                  return `
                    <div style="padding:0.85rem;border:1px solid var(--pn-border);border-radius:12px;background:var(--pn-surface-solid);">
                      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.4rem;">
                        <strong>${PN_UTILS.escapeHtml(author ? author.display_name : 'پژوهشگر')}</strong>
                        <span class="badge badge-primary">میانگین: ${avg} / ۵</span>
                      </div>
                      <div class="soft" style="font-size:0.8rem;margin-bottom:0.4rem;">
                        نوآوری: ${r.novelty} · روش‌شناسی: ${r.methodology} · وضوح: ${r.clarity} · ارتباط: ${r.relevance}
                      </div>
                      ${r.comment_text ? `<p style="margin:0;font-size:0.88rem;">${PN_UTILS.escapeHtml(r.comment_text)}</p>` : ''}
                    </div>`;
                })
                .join('')
            : '<div class="empty-state">هنوز ارزیابی‌ای برای این مقاله ثبت نشده است.</div>'
        }
      </div>
    `;

    document.getElementById('rating-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = PN_STORE.saveReviewRating(user, articleId, {
        novelty: document.getElementById('rate-novelty').value,
        methodology: document.getElementById('rate-methodology').value,
        clarity: document.getElementById('rate-clarity').value,
        relevance: document.getElementById('rate-relevance').value,
        comment_text: document.getElementById('rate-comment').value,
      });
      if (!res.ok) return PN_UI.showToast(res.error, 'danger');
      PN_UI.showToast('ارزیابی چهارمعیاره ذخیره شد.', 'success');
      renderRatingSummaryCard();
      renderRatingsTab();
    });
  }

  renderHeaderAndMeta();
  renderReadingPanel();
  renderRatingSummaryCard();
  renderSummaryTab();
  renderNotesTab();
  renderCommentsTab();
  renderRatingsTab();
});
