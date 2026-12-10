/**
 * PajouheshNegar (پژوهش‌نگار) — Immersive 3D Spatial & Motion FX Engine (v4)
 * Features:
 * 1. Global Cinematic Spatial Ambient Stage (3 organic light orbs + subtle scroll parallax)
 * 2. 3D Perspective Knowledge Constellation Canvas for Hero & Auth panes
 * 3. Pointer-Tracking Specular Glass Spotlight (--spot-x / --spot-y) + Real CSS 3D Tilt
 * 4. Scroll-Driven Reveal via IntersectionObserver (Zero scroll-lock)
 * 5. Smooth Animated KPI Counters
 * Strictly respects prefers-reduced-motion and falls back gracefully to CSS.
 */
window.PN_SPATIAL = (() => {
  const prefersReduced = () =>
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** 1. Mount Global Spatial Ambient Stage behind app-shell on every page */
  function mountAmbientStage() {
    if (document.getElementById('pn-ambient-stage')) return;
    const stage = document.createElement('div');
    stage.id = 'pn-ambient-stage';
    stage.className = 'pn-ambient-stage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = `
      <div class="pn-ambient-grid"></div>
      <div class="pn-orb pn-orb-1" data-parallax="0.06"></div>
      <div class="pn-orb pn-orb-2" data-parallax="-0.05"></div>
      <div class="pn-orb pn-orb-3" data-parallax="0.03"></div>
    `;
    document.body.insertBefore(stage, document.body.firstChild);

    if (!prefersReduced()) {
      let ticking = false;
      const orbs = stage.querySelectorAll('.pn-orb');
      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          const y = window.scrollY || 0;
          orbs.forEach((orb) => {
            const speed = Number(orb.dataset.parallax || 0.04);
            orb.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
          });
          ticking = false;
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  /** 2. 3D Perspective Particle & Knowledge Constellation Canvas */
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
    const NODE_COUNT = 30;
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
        vx: (Math.random() - 0.5) * 0.0018,
        vy: (Math.random() - 0.5) * 0.0015,
        r: Math.random() * 2.2 + 1.5,
      });
    }

    container.addEventListener('mousemove', (e) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.22;
      pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.22;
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
        const depth = 1.65 / (n.z + 0.52);
        const sx = width * 0.5 + (n.x + pointerX * (2 - n.z)) * width * 0.42 * depth;
        const sy = height * 0.5 + (n.y + pointerY * (2 - n.z)) * height * 0.42 * depth;
        projected.push({ sx, sy, r: n.r * depth, alpha: Math.min(0.75, 0.28 * depth) });
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].sx - projected[j].sx;
          const dy = projected[i].sy - projected[j].sy;
          const dist = Math.hypot(dx, dy);
          if (dist < 155) {
            const op = (1 - dist / 155) * 0.26;
            ctx.strokeStyle = `rgba(148, 224, 240, ${op.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(projected[i].sx, projected[i].sy);
            ctx.lineTo(projected[j].sx, projected[j].sy);
            ctx.stroke();
          }
        }
      }

      for (const p of projected) {
        ctx.fillStyle = `rgba(218, 248, 255, ${p.alpha.toFixed(3)})`;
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

  /** 3. Interactive Pointer-Tracking Specular Spotlight + Subtle 3D Tilt */
  function initInteractive3DCards() {
    if (prefersReduced()) return;
    const tiltSelectors = '.kpi-card, .feature-card, .hero-3d-card';
    const spotlightSelectors = '.glass-card, .kpi-card, .feature-card, .hero-3d-card, .article-card, .card';

    document.querySelectorAll(spotlightSelectors).forEach((card) => {
      if (card.dataset.spatialBound) return;
      card.dataset.spatialBound = '1';
      const allowTilt = card.matches(tiltSelectors);

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
        card.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
        if (allowTilt) {
          const rx = (((y / rect.height) - 0.5) * -7).toFixed(2);
          const ry = (((x / rect.width) - 0.5) * 7).toFixed(2);
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`;
        }
      });

      card.addEventListener('mouseleave', () => {
        if (allowTilt) {
          card.style.transform = '';
        }
      });
    });
  }

  /** 4. Progressive Scroll-driven reveal across all pages via single IntersectionObserver */
  let sharedRevealObserver = null;
  function initScrollReveal() {
    if (prefersReduced() || !('IntersectionObserver' in window)) {
      document.documentElement.classList.remove('js-reveal-ready');
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
      return;
    }
    document.documentElement.classList.add('js-reveal-ready');
    // Auto-enhance major cards/panels across inner pages without hiding above-the-fold content
    const vh = window.innerHeight || 900;
    document.querySelectorAll('main .kpi-card, main .glass-card, main .article-card, main .feature-card').forEach((el, idx) => {
      if (el.dataset.revealInit) return;
      el.dataset.revealInit = '1';
      el.classList.add('reveal');
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.95) {
        el.classList.add('is-visible');
      } else {
        el.style.transitionDelay = `${Math.min((idx % 4) * 45, 135)}ms`;
      }
    });

    if (!sharedRevealObserver) {
      sharedRevealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              sharedRevealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05, rootMargin: '0px 0px -16px 0px' }
      );
    }
    document.querySelectorAll('.reveal:not(.is-visible)').forEach((el) => sharedRevealObserver.observe(el));
  }

  /** 5. Smoothly animates pure numeric KPI values from 0 -> target */
  function animateCounters(root = document) {
    if (prefersReduced()) return;
    root.querySelectorAll('.kpi-value').forEach((el) => {
      if (el.dataset.counted) return;
      const raw = el.textContent.trim();
      if (!/^\d+(\.\d+)?$/.test(raw)) return;
      el.dataset.counted = '1';
      const target = Number(raw);
      const isFloat = raw.includes('.');
      const duration = 580;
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
    mountAmbientStage();
    document.querySelectorAll('.hero-surface, .auth-visual-pane').forEach(mountConstellation);
    initInteractive3DCards();
    initScrollReveal();
    setTimeout(() => {
      animateCounters(document);
      initInteractive3DCards();
      initScrollReveal();
    }, 140);
  }

  return { initAll, animateCounters, mountConstellation, initScrollReveal, initInteractive3DCards };
})();
