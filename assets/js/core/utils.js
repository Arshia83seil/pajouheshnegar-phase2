/**
 * PajouheshNegar — Shared Pure Utilities
 * Implements exact BR-08 normalization (normalizeDoi, normalizeTitle),
 * XSS-safe escaping, Persian date formatting, and path resolution.
 */
window.PN_UTILS = (() => {
  function getBasePath() {
    const depth = Number(document.documentElement.dataset.depth || 0);
    return depth > 0 ? '../'.repeat(depth) : './';
  }

  function resolveUrl(relPath) {
    return getBasePath() + relPath.replace(/^\/+/, '');
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** BR-08.1: Exact DOI normalization matching Phase 1 core/utils.py */
  function normalizeDoi(rawDoi) {
    if (!rawDoi || !String(rawDoi).trim()) return null;
    let s = String(rawDoi).replace(/\s+/g, '').toLowerCase();
    const prefixes = ['https://doi.org/', 'http://doi.org/', 'https://dx.doi.org/', 'doi:'];
    for (const prefix of prefixes) {
      if (s.startsWith(prefix)) {
        s = s.slice(prefix.length);
      }
    }
    return s || null;
  }

  /** BR-08.2: Exact Title normalization (NFKC, Persian/Arabic unify, strip diacritics) */
  function normalizeTitle(rawTitle) {
    if (!rawTitle) return '';
    let s = String(rawTitle).normalize('NFKC');
    s = s
      .replace(/ي/g, 'ی')
      .replace(/ى/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/\u200c/g, ' ');
    // Strip Unicode combining marks (diacritics)
    s = s.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g, '');
    s = s.replace(/[^\p{L}\p{N}\s_]/gu, ' ').toLowerCase();
    return s.replace(/\s+/g, ' ').trim();
  }

  /** BR-07: Convert empty/whitespace optional strings to explicit null */
  function emptyToNull(val) {
    if (val === null || val === undefined) return null;
    const trimmed = String(val).trim();
    return trimmed === '' ? null : trimmed;
  }

  /** BR-07: Strict HTTP/HTTPS URL validation */
  function isValidHttpUrl(str) {
    if (!str) return false;
    try {
      const u = new URL(str);
      return u.protocol === 'http:' || u.protocol === 'https:';
    } catch {
      return false;
    }
  }

  /** BR-02: Password >= 8 chars with at least 1 letter and 1 digit */
  function isValidPassword(pwd) {
    if (!pwd || pwd.length < 8) return false;
    return /[A-Za-z\u0600-\u06FF]/.test(pwd) && /\d/.test(pwd);
  }

  function formatDate(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return new Intl.DateTimeFormat('fa-IR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(d);
    } catch {
      return iso;
    }
  }

  function formatDateTime(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      return new Intl.DateTimeFormat('fa-IR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(d);
    } catch {
      return iso;
    }
  }

  function formatBytes(bytes) {
    if (!bytes && bytes !== 0) return '—';
    if (bytes < 1024) return `${bytes} بایت`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} کیلوبایت`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} مگابایت`;
  }

  function getQueryParam(key) {
    return new URLSearchParams(window.location.search).get(key);
  }

  function nowIso() {
    return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
  }

  function generateUuid() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  /** Simulate controlled file download (FR-28 / UC-32) without exposing direct media URLs */
  function simulateControlledDownload(filename, mimeType, metaNote) {
    const content = [
      'سامانه پژوهش‌نگار (PajouheshNegar) — فایل نمونه دریافت‌شده از مسیر کنترل‌شده (شبیه‌سازی فاز دوم)',
      `نام فایل: ${filename}`,
      `نوع MIME: ${mimeType || 'application/octet-stream'}`,
      `توضیح: ${metaNote || 'در فاز بک‌اند، این فایل پس از بررسی مجوز شیءمحور از مخزن خصوصی سرور پس از احراز مجوز ارسال می‌شود.'}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.txt') ? filename : `${filename}.preview.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    getBasePath,
    resolveUrl,
    escapeHtml,
    normalizeDoi,
    normalizeTitle,
    emptyToNull,
    isValidHttpUrl,
    sanitizeUrl: (str) => (isValidHttpUrl(str) ? String(str).trim() : ''),
    isValidPassword,
    formatDate,
    formatDateTime,
    formatBytes,
    getQueryParam,
    nowIso,
    generateUuid,
    simulateControlledDownload,
  };
})();
