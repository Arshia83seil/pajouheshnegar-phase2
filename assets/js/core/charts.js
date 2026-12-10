/**
 * PajouheshNegar — Animated Vanilla SVG Chart Renderer (Theme-Aware & Motion-Ready)
 * Zero external charting libraries; crisp vector charts for Dashboard & Reports R-01..R-04.
 */
window.PN_CHARTS = (() => {
  const PALETTE = ['#2F6690', '#3A8D9D', '#1E8E76', '#4E89B8', '#D18B26', '#6F8BA4', '#17324D'];

  /** Render Animated Donut Chart with Interactive Hover Slices & Legend */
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
        const seg = `<circle class="donut-slice" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="24"
          stroke-dasharray="${dash.toFixed(2)} ${(circ - dash).toFixed(2)}"
          stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"
          style="animation-delay:${(idx * 65)}ms">
          <title>${PN_UTILS.escapeHtml(it.label)}: ${it.value}</title></circle>`;
        offset += dash;
        return seg;
      })
      .join('');

    const legend = items
      .map((it, idx) => {
        const color = it.color || PALETTE[idx % PALETTE.length];
        const pct = total ? ((it.value / total) * 100).toFixed(1) : '0.0';
        return `<div class="chart-legend-row">
          <span style="display:inline-flex;align-items:center;gap:0.5rem;color:var(--color-text-secondary);">
            <span style="width:11px;height:11px;border-radius:4px;background:${color};box-shadow:0 0 8px ${color}66;flex-shrink:0;"></span>
            <span>${PN_UTILS.escapeHtml(it.label)}</span>
          </span>
          <strong style="color:var(--color-text-primary);">${it.value} <span class="soft">(${pct}%)</span></strong>
        </div>`;
      })
      .join('');

    container.innerHTML = `
      <div style="display:flex;align-items:center;gap:1.5rem;flex-wrap:wrap;justify-content:center;width:100%;">
        <svg class="pn-donut-svg" viewBox="0 0 180 180" style="width:180px;height:180px;flex-shrink:0;" aria-label="نمودار دایره‌ای">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--color-border)" stroke-width="24" opacity="0.45"></circle>
          ${slices}
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" fill="var(--color-text-primary)" font-size="22" font-weight="900">${total}</text>
          <text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="var(--color-text-muted)" font-size="11">${PN_UTILS.escapeHtml(centerLabel)}</text>
        </svg>
        <div style="flex:1;min-width:190px;">${legend}</div>
      </div>`;
  }

  /** Render Animated Horizontal Bar Chart (RTL Grow-In + Luminous Glow) */
  function renderHorizontalBars(container, items, unit = '') {
    if (!container) return;
    if (!items.length) {
      container.innerHTML = '<div class="empty-state">داده‌ای برای نمایش وجود ندارد.</div>';
      return;
    }
    const maxVal = Math.max(...items.map((i) => Number(i.value) || 0), 1);
    container.innerHTML = `<div style="width:100%;display:flex;flex-direction:column;gap:0.8rem;">
      ${items
        .map((it, idx) => {
          const pct = Math.min(100, ((Number(it.value) || 0) / maxVal) * 100);
          const color = it.color || PALETTE[idx % PALETTE.length];
          return `<div>
            <div style="display:flex;justify-content:space-between;font-size:0.83rem;margin-bottom:0.32rem;gap:0.5rem;">
              <span style="font-weight:700;color:var(--color-text-primary);">${PN_UTILS.escapeHtml(it.label)}</span>
              <span class="soft">${PN_UTILS.escapeHtml(it.displayValue ?? `${it.value}${unit}`)}</span>
            </div>
            <div class="meter-track">
              <div class="meter-fill meter-fill-animated" style="width:${pct.toFixed(1)}%;background:linear-gradient(90deg, ${color}, ${color}dd);box-shadow:0 0 12px ${color}55;animation-delay:${idx * 70}ms;"></div>
            </div>
          </div>`;
        })
        .join('')}
    </div>`;
  }

  return { renderDonut, renderHorizontalBars };
})();
