/* ============================================
   NOVASEC — STARTUP STUDIO · script.js
============================================ */
'use strict';

document.addEventListener('DOMContentLoaded', () => {

  const header     = document.getElementById('header');
  const navToggle  = document.getElementById('navToggle');
  const navLinks   = document.getElementById('navLinks');
  const scrollBar  = document.getElementById('scrollProgress');
  const toTop      = document.getElementById('toTop');
  const yearEl     = document.getElementById('year');
  const form       = document.getElementById('contactForm');
  const formStatus = document.getElementById('formStatus');
  const canvas     = document.getElementById('bgCanvas');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* HEADER + PROGRESS + TO-TOP */
  const onScroll = () => {
    const y = window.scrollY;
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('scrolled', y > 30);
    if (scrollBar) scrollBar.style.width = `${docH > 0 ? (y / docH) * 100 : 0}%`;
    if (toTop) toTop.classList.toggle('visible', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toTop) {
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* MENU MOBILE */
  if (navToggle && navLinks) {
    const toggleMenu = (force) => {
      const open = force ?? !navLinks.classList.contains('open');
      navLinks.classList.toggle('open', open);
      navToggle.classList.toggle('active', open);
      navToggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    navToggle.addEventListener('click', () => toggleMenu());
    navLinks.querySelectorAll('a').forEach(a =>
      a.addEventListener('click', () => toggleMenu(false))
    );
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') toggleMenu(false);
    });
  }

  /* SMOOTH SCROLL */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length <= 1) return;
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  /* SCROLL REVEAL */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add('visible'), (i % 6) * 80);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('visible'));
  }

  /* CONTADORES */
  const counters = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      el.textContent = Math.round(eased * target).toLocaleString('pt-BR');
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target.toLocaleString('pt-BR');
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window && !reduceMotion) {
    const countIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(c => countIO.observe(c));
  } else {
    counters.forEach(c => {
      c.textContent = parseInt(c.dataset.count, 10).toLocaleString('pt-BR');
    });
  }

  /* FORMULÁRIO */
  if (form) {
    const showStatus = (msg, type) => {
      formStatus.textContent = msg;
      formStatus.className = `form-status ${type}`;
    };

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name    = form.elements.name.value.trim();
      const email   = form.elements.email.value.trim();
      const message = form.elements.message.value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !email || !message) {
        showStatus('Preencha todos os campos para continuar.', 'error');
        return;
      }
      if (!emailOk) {
        showStatus('Informe um e-mail válido.', 'error');
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      const original = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'Enviando...';

      setTimeout(() => {
        showStatus(`Obrigado, ${name.split(' ')[0]}! Recebemos sua ideia e retornaremos em breve. ◆`, 'success');
        form.reset();
        btn.disabled = false;
        btn.textContent = original;
      }, 1100);
    });
  }

  /* BACKGROUND DE PARTÍCULAS */
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let dpr;
    const mouse = { x: null, y: null, radius: 140 };
    const COLORS = ['#4f7cff', '#7c5cff', '#28e0c4'];

    const initParticles = () => {
      const vw = window.innerWidth;
      const count = vw < 600 ? 32 : vw < 1100 ? 60 : 90;
      particles = Array.from({ length: count }, () => ({
        x:  Math.random() * vw,
        y:  Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r:  Math.random() * 1.8 + 0.6,
        c:  COLORS[Math.floor(Math.random() * COLORS.length)]
      }));
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width  = window.innerWidth  * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width  = window.innerWidth  + 'px';
      canvas.style.height = window.innerHeight + 'px';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      initParticles();
    };

    const draw = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      ctx.clearRect(0, 0, vw, vh);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > vw) p.vx *= -1;
        if (p.y < 0 || p.y > vh) p.vy *= -1;

        if (mouse.x !== null) {
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist < mouse.radius && dist > 0) {
            const force = (mouse.radius - dist) / mouse.radius;
            p.x += (dx / dist) * force * 1.4;
            p.y += (dy / dist) * force * 1.4;
          }
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = 0.8;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = p.c;
            ctx.globalAlpha = (1 - d / 130) * 0.18;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(draw);
    };

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 200);
    });

    resize();
    draw();
  }

  /* LOG */
  console.log('%c◆ Novasec — Startup Studio', 'color:#7c5cff;font-size:16px;font-weight:bold;');
  console.log('%cQuer co-criar com a gente? development@novasec.com', 'color:#28e0c4;font-size:12px;');

});
