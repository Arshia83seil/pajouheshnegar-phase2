/**
 * PajouheshNegar — Article Create & Edit Form Controller (FR-04, FR-06, BR-07..BR-11)
 */
document.addEventListener('DOMContentLoaded', async () => {
  await PN_STORE.init();
  const user = PN_AUTH.enforceGuard({ requireAuth: true });
  if (!user) return;

  const mode = document.body.dataset.mode || 'create';
  const st = PN_STORE.getState();

  let editingArticle = null;
  if (mode === 'create') {
    if (!PN_STORE.canCreateArticle(user)) {
      window.location.replace(PN_UTILS.resolveUrl('403.html'));
      return;
    }
    PN_UI.renderShell({
      activeNav: 'create-article',
      breadcrumbs: [
        { label: 'داشبورد', href: 'dashboard.html' },
        { label: 'مقالات', href: 'articles/index.html' },
        { label: 'ثبت مقاله جدید' },
      ],
    });
  } else {
    const id = Number(PN_UTILS.getQueryParam('id'));
    const access = PN_STORE.getArticleAccess(user, id);
    if (access === 'none') {
      window.location.replace(PN_UTILS.resolveUrl('404.html'));
      return;
    }
    if (access !== 'owner') {
      window.location.replace(PN_UTILS.resolveUrl('403.html'));
      return;
    }
    editingArticle = PN_STORE.getArticleById(id);
    PN_UI.renderShell({
      activeNav: 'articles',
      breadcrumbs: [
        { label: 'داشبورد', href: 'dashboard.html' },
        { label: 'مقالات', href: 'articles/index.html' },
        { label: editingArticle.title, href: `articles/detail.html?id=${editingArticle.id}` },
        { label: 'ویرایش' },
      ],
    });
    const detailHref = `detail.html?id=${editingArticle.id}`;
    document.getElementById('btn-back-detail').href = detailHref;
    document.getElementById('btn-cancel-edit').href = detailHref;
  }

  const titleEl = document.getElementById('art-title');
  const authorsEl = document.getElementById('art-authors');
  const yearEl = document.getElementById('art-year');
  const catEl = document.getElementById('art-category');
  const doiEl = document.getElementById('art-doi');
  const kwEl = document.getElementById('art-keywords');
  const absEl = document.getElementById('art-abstract');
  const urlEl = document.getElementById('art-source-url');
  const pdfInput = document.getElementById('art-pdf-input');
  const pdfStatus = document.getElementById('art-pdf-status');
  const alertBox = document.getElementById('article-form-alert');

  yearEl.max = String(PN_CONFIG.CURRENT_YEAR);

  // Populate categories (only active, plus current assigned inactive category in edit mode)
  st.categories.forEach((c) => {
    if (c.is_active || (editingArticle && editingArticle.category_id === c.id)) {
      const opt = document.createElement('option');
      opt.value = String(c.id);
      opt.textContent = c.is_active ? c.name : `${c.name} (غیرفعال - فعلی)`;
      catEl.appendChild(opt);
    }
  });

  let selectedPdfPath = editingArticle ? editingArticle.pdf_file : null;

  if (editingArticle) {
    titleEl.value = editingArticle.title;
    authorsEl.value = editingArticle.authors;
    yearEl.value = editingArticle.publication_year;
    catEl.value = String(editingArticle.category_id);
    doiEl.value = editingArticle.doi || '';
    kwEl.value = editingArticle.keywords || '';
    absEl.value = editingArticle.abstract || '';
    urlEl.value = editingArticle.source_url || '';
    if (editingArticle.pdf_file) {
      pdfStatus.innerHTML = `فایل فعلی (ذخیره‌سازی خصوصی): <code class="ltr">${PN_UTILS.escapeHtml(editingArticle.pdf_file.split('/').pop())}</code>`;
    }
  }

  function updateLivePreview() {
    const tNorm = PN_UTILS.normalizeTitle(titleEl.value);
    const dNorm = PN_UTILS.normalizeDoi(doiEl.value);
    document.getElementById('preview-title-norm').textContent = tNorm || '—';
    document.getElementById('preview-doi-norm').textContent = dNorm || 'null';
  }
  titleEl.addEventListener('input', updateLivePreview);
  doiEl.addEventListener('input', updateLivePreview);
  updateLivePreview();

  pdfInput.addEventListener('change', () => {
    const file = pdfInput.files[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      PN_UI.showToast('فقط فایل با پسوند PDF مجاز است. (BR-09)', 'danger');
      pdfInput.value = '';
      return;
    }
    if (file.size > PN_CONFIG.LIMITS.PDF_MAX_BYTES) {
      PN_UI.showToast('حداکثر حجم مجاز فایل PDF برابر ۱۰ مگابایت است. (BR-09)', 'danger');
      pdfInput.value = '';
      return;
    }
    selectedPdfPath = `private_media/articles/art_${PN_UTILS.generateUuid().slice(0, 8)}_${file.name.replace(/\s+/g, '_')}`;
    pdfStatus.innerHTML = `فایل انتخاب‌شده: <strong>${PN_UTILS.escapeHtml(file.name)}</strong> (${PN_UTILS.formatBytes(file.size)})`;
  });

  document.getElementById('article-form').addEventListener('submit', (e) => {
    e.preventDefault();
    alertBox.innerHTML = '';
    const payload = {
      title: titleEl.value,
      authors: authorsEl.value,
      publication_year: yearEl.value,
      category_id: catEl.value,
      doi: doiEl.value,
      keywords: kwEl.value,
      abstract: absEl.value,
      source_url: urlEl.value,
      pdf_file: selectedPdfPath,
    };

    const res =
      mode === 'create'
        ? PN_STORE.createArticle(user, payload)
        : PN_STORE.updateArticle(user, editingArticle.id, payload);

    if (!res.ok) {
      alertBox.innerHTML = `<div class="alert alert-danger">${PN_UTILS.escapeHtml(res.error)}</div>`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    PN_UI.showToast(
      mode === 'create'
        ? 'مقاله با موفقیت ثبت شد و به فهرست مطالعه افزوده شد.'
        : 'تغییرات مقاله با موفقیت ذخیره شد.',
      'success'
    );
    setTimeout(() => {
      window.location.href = `detail.html?id=${res.article.id}`;
    }, 350);
  });
});
