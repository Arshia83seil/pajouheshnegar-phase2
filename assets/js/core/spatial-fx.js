/**
 * PajouheshNegar (پژوهش‌نگار) — Spatial 3D Interactive FX Engine
 * Lightweight, zero-dependency 3D Knowledge Constellation Canvas,
 * Scroll-Driven Reveal (IntersectionObserver), and Animated KPI Counters.
 * Strictly respects prefers-reduced-motion and falls back gracefully to CSS.
 */
window.PN_SPATIAL = (() => {
  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * Mounts a subtle 3D perspective particle & knowledge-graph constellation
   * inside hero / showcase containers. Zero external libraries, ~60fps safe.
   */
  function mountConstellation(container) {
    if (!container || container.querySelector('.spatial-canvas')) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'spatial-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.insertBefore(canvas, container.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    const NODE_COUNT = 26;
    const nodes = [];

    function resize() {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 300);
      height = Math.max(rect.height, 260);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x: (Math.random() - 0.5) * 2.2,
        y: (Math.random() - 0.5) * 1.6,
        z: Math.random() * 1.6 + 0.4,
        vx: (Math.random() - 0.5) * 0.0016,
        vy: (Math.random() - 0.5) * 0.0014,
        r: Math.random() * 2.1 + 1.4,
      });
    }

    container.addEventListener('mousemove', (e) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.18;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.18;
    });
    container.addEventListener('mouseleave', () => {
      pointerX = 0;
      pointerY = 0;
    });

    function drawFrame(animate) {
      ctx.clearRect(0, 0, width, height);
      const projected = [];

      for (const n of nodes) {
        if (animate) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x > 1.2 || n.x < -1.2) n.vx *= -1;
          if (n.y > 0.9 || n.y < -0.9) n.vy *= -1;
        }
        const depth = 1.6 / (n.z + 0.55);
        const sx = width * 0.5 + (n.x + pointerX * (2 - n.z)) * width * 0.42 * depth;
        const sy = height * 0.5 + (n.y + pointerY * (2 - n.z)) * height * 0.42 * depth;
        projected.push({ sx, sy, r: n.r * depth, alpha: Math.min(0.68, 0.25 * depth) });
      }

      // Draw connecting research-graph edges
      ctx.lineWidth = 1;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].sx - projected[j].sx;
          const dy = projected[i].sy - projected[j].sy;
          const dist = Math.hypot(dx, dy);
          if (dist < 145) {
            const op = (1 - dist / 145) * 0.22;
            ctx.strokeStyle = `rgba(148, 220, 236, ${op.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(projected[i].sx, projected[i].sy);
            ctx.lineTo(projected[j].sx, projected[j].sy);
            ctx.stroke();
          }
        }
      }

      // Draw glowing 3D nodes
      for (const p of projected) {
        ctx.fillStyle = `rgba(210, 244, 252, ${p.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    if (prefersReduced()) {
      drawFrame(false);
      return;
    }

    let rafId = null;
    const loop = () => {
      drawFrame(true);
      rafId = window.requestAnimationFrame(loop);
    };
    loop();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!document.hidden && !rafId) {
        loop();
      }
    });
  }

  /** Scroll-driven reveal using IntersectionObserver (never locks scroll) */
  function initScrollReveal() {
    const els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (prefersReduced() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    els.forEach((el) => obs.observe(el));
  }

  /** Smoothly animates pure numeric KPI values from 0 -> target */
  function animateCounters(root = document) {
    if (prefersReduced()) return;
    root.querySelectorAll('.kpi-value').forEach((el) => {
      if (el.dataset.counted) return;
      const raw = el.textContent.trim();
      if (!/^\d+(\.\d+)?$/.test(raw)) return;
      el.dataset.counted = '1';
      const target = Number(raw);
      const isFloat = raw.includes('.');
      const duration = 520;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = target * eased;
        el.textContent = isFloat ? cur.toFixed(1) : String(Math.round(cur));
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = raw;
      };
      requestAnimationFrame(step);
    });
  }

  function initAll() {
    document.querySelectorAll('.hero-surface, .auth-visual-pane').forEach(mountConstellation);
    initScrollReveal();
    setTimeout(() => animateCounters(), 120);
  }

  return { mountConstellation, initScrollReveal, animateCounters, initAll };
})();
