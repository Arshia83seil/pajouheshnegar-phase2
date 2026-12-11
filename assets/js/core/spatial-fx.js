/**
 * PajouheshNegar (پژوهش‌نگار) — Performance-Hardened Spatial & Motion FX Engine
 * Uses HTML5 Canvas 2D perspective math (not WebGL), CSS 3D transforms, and IntersectionObserver.
 *
 * Performance & Accessibility Safeguards:
 * 1. Pauses Canvas 2D requestAnimationFrame automatically when scrolled off-screen (IntersectionObserver)
 *    OR when the browser tab is hidden (visibilitychange) OR when prefers-reduced-motion is active.
 * 2. Uses ResizeObserver (with window.resize fallback) without duplicate listeners.
 * 3. Uses Pointer Events and disables 3D tilt on touch/coarse-pointer devices so scrolling/tapping is never janky.
 * 4. Progressive Scroll-Driven Reveal: content stays visible if JS is disabled (html.js-reveal-ready gate).
 * 5. Exposes PN_SPATIAL.getPerfState() for automated performance/motion verification.
 */
window.PN_SPATIAL = (() => {
  const prefersReduced = () =>
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const isCoarsePointer = () =>
    Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  const perfState = {
    ambientScrollBound: false,
    constellationsMounted: 0,
    activeRafCount: 0,
    pausedOffscreenCount: 0,
    touchTiltDisabled: isCoarsePointer(),
    reducedMotion: prefersReduced(),
    resizeObserverUsed: typeof ResizeObserver !== 'undefined',
    usesResizeObserver: typeof ResizeObserver !== 'undefined',
    usesIntersectionObserver: typeof IntersectionObserver !== 'undefined',
  };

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

    if (!prefersReduced() && !perfState.ambientScrollBound) {
      perfState.ambientScrollBound = true;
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

  /** 2. 2D Canvas Perspective Particle Constellation (pauses offscreen, hidden tab, & reduced motion) */
  function mountConstellation(container) {
    if (!container || container.querySelector('.spatial-canvas')) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'spatial-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    container.insertBefore(canvas, container.firstChild);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    perfState.constellationsMounted += 1;
    let width = 0;
    let height = 0;
    let pointerX = 0;
    let pointerY = 0;
    let isVisibleInViewport = true;
    let rafId = null;

    // Adaptive particle budget for lower-end / mobile devices
    const isSmall = (window.innerWidth || 1280) < 768;
    const nodeCount = isSmall ? 18 : 34;
    const nodes = Array.from({ length: nodeCount }, () => ({
      x: (Math.random() - 0.5) * 900,
      y: (Math.random() - 0.5) * 520,
      z: Math.random() * 620 + 120,
      vx: (Math.random() - 0.5) * 0.24,
      vy: (Math.random() - 0.5) * 0.22,
      vz: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.8 + 1.1,
    }));

    function resize() {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => resize());
      ro.observe(container);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }

    if (!isCoarsePointer()) {
      container.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType === 'touch') return;
          const rect = container.getBoundingClientRect();
          pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 28;
          pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 20;
        },
        { passive: true }
      );
    }

    function drawFrame(animate) {
      ctx.clearRect(0, 0, width, height);
      const isDark = document.documentElement.dataset.theme !== 'light';
      const dotColor = isDark ? 'rgba(94, 211, 226, 0.55)' : 'rgba(23, 50, 77, 0.32)';
      const lineBase = isDark ? 'rgba(94, 211, 226,' : 'rgba(47, 102, 144,';

      const fov = 480;
      const projected = [];
      for (const n of nodes) {
        if (animate) {
          n.x += n.vx;
          n.y += n.vy;
          n.z += n.vz;
          if (n.x < -480 || n.x > 480) n.vx *= -1;
          if (n.y < -280 || n.y > 280) n.vy *= -1;
          if (n.z < 120 || n.z > 740) n.vz *= -1;
        }
        const scale = fov / (fov + n.z);
        const sx = width / 2 + (n.x + pointerX * 2) * scale;
        const sy = height / 2 + (n.y + pointerY * 2) * scale;
        projected.push({ sx, sy, scale, r: n.r * scale });
      }

      ctx.lineWidth = 0.8;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            const alpha = ((1 - dist / 130) * (isDark ? 0.22 : 0.14)).toFixed(3);
            ctx.strokeStyle = `${lineBase} ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }

      ctx.fillStyle = dotColor;
      for (const p of projected) {
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(0.8, p.r), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function startLoop() {
      if (rafId || prefersReduced() || document.hidden || !isVisibleInViewport) return;
      perfState.activeRafCount += 1;
      const loop = () => {
        if (document.hidden || !isVisibleInViewport || prefersReduced()) {
          stopLoop();
          return;
        }
        drawFrame(true);
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    function stopLoop() {
      if (!rafId) return;
      cancelAnimationFrame(rafId);
      rafId = null;
      perfState.activeRafCount = Math.max(0, perfState.activeRafCount - 1);
    }

    resize();
    if (prefersReduced()) {
      drawFrame(false);
      return;
    }

    if ('IntersectionObserver' in window) {
      const visObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisibleInViewport = entry.isIntersecting;
            if (isVisibleInViewport && !document.hidden) {
              startLoop();
            } else {
              if (rafId) perfState.pausedOffscreenCount += 1;
              stopLoop();
            }
          });
        },
        { threshold: 0.01 }
      );
      visObs.observe(container);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopLoop();
      else if (isVisibleInViewport) startLoop();
    });

    startLoop();
  }

  /** 3. Interactive Pointer-Tracking Specular Spotlight + Touch-Safe Subtle 3D Tilt */
  function initInteractive3DCards() {
    if (prefersReduced()) return;
    const coarse = isCoarsePointer();
    perfState.touchTiltDisabled = coarse;
    const tiltSelectors = '.kpi-card, .feature-card, .hero-3d-card';
    const spotlightSelectors = '.glass-card, .kpi-card, .feature-card, .hero-3d-card, .article-card, .card';

    document.querySelectorAll(spotlightSelectors).forEach((card) => {
      if (card.dataset.spatialBound) return;
      card.dataset.spatialBound = '1';
      const allowTilt = !coarse && card.matches(tiltSelectors);

      card.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType === 'touch') return;
          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          card.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
          card.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
          if (allowTilt) {
            const rx = (((y / Math.max(1, rect.height)) - 0.5) * -6).toFixed(2);
            const ry = (((x / Math.max(1, rect.width)) - 0.5) * 6).toFixed(2);
            card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
          }
        },
        { passive: true }
      );

      card.addEventListener('pointerleave', () => {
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

  function getPerfState() {
    return { ...perfState };
  }

  function initAll() {
    perfState.reducedMotion = prefersReduced();
    mountAmbientStage();
    document.querySelectorAll('.hero-surface, .auth-visual-pane').forEach(mountConstellation);
    initInteractive3DCards();
    initScrollReveal();
    window.requestAnimationFrame(() => {
      animateCounters(document);
      initInteractive3DCards();
      initScrollReveal();
    });
  }

  return { initAll, animateCounters, mountConstellation, initScrollReveal, initInteractive3DCards, getPerfState };
})();
