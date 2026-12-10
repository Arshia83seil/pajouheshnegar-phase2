/**
 * PajouheshNegar — Lightweight Vanilla SVG Chart Renderer
 * Zero external charting libraries; crisp vector charts for Dashboard & Reports R-01..R-04.
 */
window.PN_CHARTS = (() => {
  const PALETTE = ['#17324D', '#2F6690', '#3A8D9D', '#1E7E6C', '#5B8FB9', '#B7791F', '#7B8794'];

  /** Render Donut Chart with Legend */
  function renderDonut(container, items, centerLabel = '') {
    if (!container) return;
    const total = items.reduce((acc, it) => acc + (Number(it.value) || 0), 0);
    if (total === 0) {
      container.innerHTML = '<div class="empty-state">داده‌ای برای رسم نمودار موجود نیست.</div>';
      return;
    }

    const r = 68;
    const cx = 90;
    const cy = 90;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const slices = items
      .filter((it) => it.value > 0)
      .map((it, idx) => {
        const frac = it.value / total;
        const dash = frac * circ;
        const color = it.color || PALETTE[idx % PALETTE.length];
        const seg = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="24"
          stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}"
          stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})">
          <title>${PN_UTILS.escapeHtml(it.label)}: ${it.value}</title></circle>`;
        offset += dash;
        return seg;
      })
      .join('');

    const legend = items
      .map((it, idx) => {
        const color = it.color || PALETTE[idx % PALETTE.length];
        const pct = total ? ((it.value / total) * 100).toFixed(1) : '0.0';
        return `<div style="display:flex;align-items:center;justify-content:space-between;gap:0.65rem;font-size:0.82rem;margin-bottom:0.4rem;">
          <span style="display:inline-flex;align-items:center;gap:0.45rem;">
            <span style="width:11px;height:11px;border-radius:4px;background:${color};flex-shrink:0;"></span>
            <span>${PN_UTILS.escapeHtml(it.label)}</span>
          </span>
          <strong>${it.value} <span class="soft">(${pct}%)</span></strong>
        </div>`;
      })
      .join('');

    container.innerHTML = `
      <div style="display:flex;align-items:center;gap:1.4rem;flex-wrap:wrap;justify-content:center;width:100%;">
        <svg viewBox="0 0 180 180" style="width:176px;height:176px;flex-shrink:0;" aria-label="نمودار دایره‌ای">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--pn-border)" stroke-width="24"></circle>
          ${slices}
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="currentColor" font-size="22" font-weight="900">${total}</text>
          <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="var(--pn-text-muted)" font-size="11">${PN_UTILS.escapeHtml(centerLabel)}</text>
        </svg>
        <div style="flex:1;min-width:190px;">${legend}</div>
      </div>`;
  }

  /** Render Horizontal Bar Chart */
  function renderHorizontalBars(container, items, unit = '') {
    if (!container) return;
    if (!items.length) {
      container.innerHTML = '<div class="empty-state">داده‌ای برای نمایش وجود ندارد.</div>';
      return;
    }
    const maxVal = Math.max(...items.map((i) => Number(i.value) || 0), 1);
    container.innerHTML = `<div style="width:100%;display:flex;flex-direction:column;gap:0.7rem;">
      ${items
        .map((it, idx) => {
          const pct = Math.min(100, ((Number(it.value) || 0) / maxVal) * 100);
          const color = it.color || PALETTE[idx % PALETTE.length];
          return `<div>
            <div style="display:flex;justify-content:space-between;font-size:0.83rem;margin-bottom:0.25rem;gap:0.5rem;">
              <span style="font-weight:700;">${PN_UTILS.escapeHtml(it.label)}</span>
              <span class="soft">${PN_UTILS.escapeHtml(it.displayValue ?? `${it.value}${unit}`)}</span>
            </div>
            <div class="meter-track">
              <div class="meter-fill" style="width:${pct.toFixed(1)}%;background:${color};"></div>
            </div>
          </div>`;
        })
        .join('')}
    </div>`;
  }

  return { renderDonut, renderHorizontalBars };
})();
