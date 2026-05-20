/* ===========================
   PORTFOLIO SCRIPT
   Cybersecurity Portfolio
=========================== */

(function () {
  'use strict';

  /* ─── NAV SCROLL STATE ─────────────────────────────────────────── */
  const nav = document.getElementById('nav');

  function handleNavScroll() {
    if (window.scrollY > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll();

  /* ─── MOBILE NAV ───────────────────────────────────────────────── */
  const navToggle   = document.getElementById('navToggle');
  const mobileMenu  = document.getElementById('mobileMenu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  navToggle.addEventListener('click', () => {
    const open = mobileMenu.classList.toggle('open');
    navToggle.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    navToggle.classList.remove('open');
    document.body.style.overflow = '';
  }

  mobileLinks.forEach(link => link.addEventListener('click', closeMobileMenu));

  /* ─── SMOOTH SCROLL (for links that jump to sections) ─────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = parseInt(getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-h')) || 68;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ─── REVEAL ON SCROLL ─────────────────────────────────────────── */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          // Stagger siblings
          const siblings = Array.from(
            entry.target.parentElement.querySelectorAll('.reveal')
          );
          const idx = siblings.indexOf(entry.target);
          entry.target.style.transitionDelay = `${idx * 80}ms`;
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ─── SKILL BARS ───────────────────────────────────────────────── */
  const barObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const fills = entry.target.querySelectorAll('.skill-fill');
          fills.forEach((fill, i) => {
            const width = fill.dataset.width;
            setTimeout(() => {
              fill.style.width = width + '%';
            }, i * 120 + 200);
          });
          barObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  document.querySelectorAll('.skill-group').forEach(g => barObserver.observe(g));

  /* ─── HERO CANVAS GRID ─────────────────────────────────────────── */
  const canvas = document.getElementById('gridCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let W, H, cols, rows, dots;
    const CELL = 48;
    const DOT_R = 1.2;
    const ACCENT = '#4af0a4';

    function initCanvas() {
      W = canvas.width  = canvas.offsetWidth;
      H = canvas.height = canvas.offsetHeight;
      cols = Math.ceil(W / CELL) + 1;
      rows = Math.ceil(H / CELL) + 1;

      // Build dot grid
      dots = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          dots.push({
            x: c * CELL,
            y: r * CELL,
            baseX: c * CELL,
            baseY: r * CELL,
            phase: Math.random() * Math.PI * 2,
            speed: 0.3 + Math.random() * 0.4,
            amp: 1.5 + Math.random() * 2
          });
        }
      }
    }

    let t = 0;
    let mouseX = W / 2, mouseY = H / 2;
    const MOUSE_RADIUS = 140;

    canvas.closest('section').addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    });

    function draw() {
      ctx.clearRect(0, 0, W, H);
      t += 0.008;

      dots.forEach(dot => {
        // Subtle float
        dot.x = dot.baseX + Math.sin(t * dot.speed + dot.phase) * dot.amp;
        dot.y = dot.baseY + Math.cos(t * dot.speed * 0.7 + dot.phase) * dot.amp * 0.8;

        // Mouse proximity
        const dx = dot.x - mouseX;
        const dy = dot.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const proximity = Math.max(0, 1 - dist / MOUSE_RADIUS);

        // Draw dot
        const alpha = 0.15 + proximity * 0.65;
        const radius = DOT_R + proximity * 2.5;
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);

        if (proximity > 0.05) {
          ctx.fillStyle = ACCENT;
          ctx.globalAlpha = alpha;
        } else {
          ctx.fillStyle = '#4a5168';
          ctx.globalAlpha = 0.35;
        }
        ctx.fill();
        ctx.globalAlpha = 1;

        // Draw lines to nearby dots (only when close to mouse)
        if (proximity > 0.2) {
          dots.forEach(other => {
            if (other === dot) return;
            const ldx = dot.x - other.x;
            const ldy = dot.y - other.y;
            const ld = Math.sqrt(ldx * ldx + ldy * ldy);
            if (ld < CELL * 1.6) {
              const lAlpha = proximity * 0.15 * (1 - ld / (CELL * 1.6));
              ctx.beginPath();
              ctx.moveTo(dot.x, dot.y);
              ctx.lineTo(other.x, other.y);
              ctx.strokeStyle = ACCENT;
              ctx.globalAlpha = lAlpha;
              ctx.lineWidth = 0.6;
              ctx.stroke();
              ctx.globalAlpha = 1;
            }
          });
        }
      });

      requestAnimationFrame(draw);
    }

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(initCanvas, 200);
    });

    initCanvas();
    draw();
  }

  /* ─── CONTACT FORM ─────────────────────────────────────────────── */
  const form        = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const btn = form.querySelector('.btn-submit');
      const btnText = btn.querySelector('.btn-text');

      // Basic validation
      const fields = ['name', 'email', 'message'];
      let valid = true;
      fields.forEach(id => {
        const el = document.getElementById(id);
        if (!el.value.trim()) {
          el.style.borderColor = '#f04a6a';
          valid = false;
          el.addEventListener('input', () => {
            el.style.borderColor = '';
          }, { once: true });
        }
      });
      if (!valid) return;

      // Simulate send
      btnText.textContent = 'Sending…';
      btn.disabled = true;

      setTimeout(() => {
        form.reset();
        formSuccess.classList.add('show');
        btnText.textContent = 'Send Message';
        btn.disabled = false;
        setTimeout(() => formSuccess.classList.remove('show'), 5000);
      }, 1200);
    });
  }

  /* ─── ACTIVE NAV LINK (scroll spy) ────────────────────────────── */
  const sections  = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a');
  const navH = parseInt(
    getComputedStyle(document.documentElement).getPropertyValue('--nav-h')
  ) || 68;

  const spyObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navAnchors.forEach(a => a.classList.remove('active'));
          const active = document.querySelector(
            `.nav-links a[href="#${entry.target.id}"]`
          );
          if (active) active.classList.add('active');
        }
      });
    },
    { rootMargin: `-${navH}px 0px -55% 0px`, threshold: 0 }
  );

  sections.forEach(s => spyObserver.observe(s));

  /* ─── ACTIVE NAV STYLES (injected) ─────────────────────────────── */
  const styleTag = document.createElement('style');
  styleTag.textContent = `
    .nav-links a.active {
      color: var(--text) !important;
    }
    .nav-links a.active::after {
      transform: scaleX(1) !important;
    }
  `;
  document.head.appendChild(styleTag);

})();
