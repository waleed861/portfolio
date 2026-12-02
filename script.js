/* ============================================================
   PORTFOLIO SCRIPT — Waleed Ur Rehman
   ============================================================ */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ── Custom cursor ─────────────────────────────────────── */
  const cursor = $('#cursor');
  const follower = $('#cursorFollower');
  const cursorLabel = $('#cursorLabel');
  let mx = innerWidth / 2, my = innerHeight / 2, fx = mx, fy = my;

  if (finePointer && cursor && follower) {
    document.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      cursor.style.transform = `translate(${mx}px, ${my}px)`;
      document.documentElement.classList.add('has-cursor');
    }, { passive: true });
    document.addEventListener('mouseleave', () => document.documentElement.classList.remove('has-cursor'));

    (function loop() {
      fx = lerp(fx, mx, 0.16); fy = lerp(fy, my, 0.16);
      follower.style.transform = `translate(${fx}px, ${fy}px)`;
      requestAnimationFrame(loop);
    })();

    document.addEventListener('mouseover', e => {
      const labelled = e.target.closest('[data-cursor]');
      const hoverable = e.target.closest('a, button, input, textarea, .chips span');
      follower.classList.toggle('is-label', !!labelled);
      follower.classList.toggle('is-hover', !labelled && !!hoverable);
      cursorLabel.textContent = labelled ? labelled.dataset.cursor : '';
    });
  }

  /* ── Navbar: scrolled state, hide on scroll down ───────── */
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks = $('#navLinks');
  const progress = $('#scrollProgress');
  const backToTop = $('#backToTop');
  let lastY = scrollY;

  function onScroll() {
    const y = scrollY;
    navbar.classList.toggle('scrolled', y > 30);
    if (!navLinks.classList.contains('open')) {
      navbar.classList.toggle('hidden', y > lastY && y > 400);
    }
    lastY = y;
    const max = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (backToTop) backToTop.classList.toggle('visible', y > 800);
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    hamburger.classList.toggle('open', open);
    navLinks.classList.toggle('open', open);
    navbar.classList.toggle('menu-open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }
  hamburger.addEventListener('click', () => setMenu(!navLinks.classList.contains('open')));
  $$('.nav-link').forEach(l => l.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  // Active section highlight
  const sectionIds = ['about', 'experience', 'work', 'skills', 'contact'];
  const linkFor = id => $(`.nav-link[href="#${id}"]`);
  const sectionObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        $$('.nav-link').forEach(l => l.classList.remove('active'));
        linkFor(en.target.id)?.classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sectionIds.forEach(id => { const s = document.getElementById(id); if (s) sectionObs.observe(s); });

  /* ── Local time (Islamabad) ─────────────────────────────── */
  const timeEl = $('#localTime');
  function tickTime() {
    if (!timeEl) return;
    timeEl.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Karachi' }).format(new Date());
  }
  tickTime(); setInterval(tickTime, 30000);

  /* ── Theme toggle with circular reveal ──────────────────── */
  const themeToggle = $('#themeToggle');
  themeToggle?.addEventListener('click', e => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (_) { }
      const meta = $('meta[name="theme-color"]');
      if (meta) meta.content = next === 'dark' ? '#0c0c0d' : '#f4f2ed';
    };
    if (!document.startViewTransition || reduceMotion) return apply();
    const x = e.clientX || innerWidth - 60, y = e.clientY || 40;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(apply).ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  });

  /* ── Rotating role text ─────────────────────────────────── */
  const rotator = $('#typingText');
  const roles = ['Web & App Development Executive', 'MERN Stack Developer', 'UI/UX Designer', 'Frontend Engineer'];
  if (rotator && !reduceMotion) {
    let i = 0;
    setInterval(() => {
      rotator.classList.add('out');
      setTimeout(() => {
        i = (i + 1) % roles.length;
        rotator.textContent = roles[i];
        rotator.classList.remove('out');
      }, 400);
    }, 2800);
  }

  /* ── Scroll reveal ──────────────────────────────────────── */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('visible');
        revealObs.unobserve(en.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

  $$('[data-animate]').forEach(el => {
    // Stagger siblings that share a parent
    const sibs = $$(':scope > [data-animate]', el.parentElement);
    el.style.transitionDelay = `${Math.min(sibs.indexOf(el), 5) * 90}ms`;
    revealObs.observe(el);
  });

  /* ── Counters ───────────────────────────────────────────── */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, target = +el.dataset.count;
      countObs.unobserve(el);
      if (reduceMotion) { el.textContent = target; return; }
      const start = performance.now(), dur = 1800;
      (function step(now) {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(step);
      })(start);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countObs.observe(el));

  /* ── About: scroll-linked word highlight ────────────────── */
  const statement = $('#aboutStatement');
  let words = [];
  if (statement) {
    statement.innerHTML = statement.textContent.trim().split(/\s+/)
      .map(w => `<span class="w">${w}</span>`).join(' ');
    statement.classList.add('split');
    words = $$('.w', statement);
    if (reduceMotion) words.forEach(w => w.classList.add('on'));
  }
  function updateWords() {
    if (!words.length || reduceMotion) return;
    const r = statement.getBoundingClientRect();
    const start = innerHeight * 0.85, end = innerHeight * 0.35;
    const p = Math.min(Math.max((start - r.top) / (start - end + r.height * 0.6), 0), 1);
    const lit = Math.floor(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < lit));
  }

  /* ── Marquee: velocity-reactive ─────────────────────────── */
  const track = $('.marquee-track');
  let mPos = 0, velocity = 0, prevScroll = scrollY;
  function marqueeLoop() {
    if (track) {
      const dy = scrollY - prevScroll; prevScroll = scrollY;
      velocity = lerp(velocity, Math.abs(dy) * 0.6, 0.1);
      mPos -= 0.6 + velocity;
      const half = track.scrollWidth / 2;
      if (-mPos >= half) mPos += half;
      track.style.transform = `translate3d(${mPos}px,0,0) skewX(${-Math.min(velocity, 12) * 0.6}deg)`;
    }
    requestAnimationFrame(marqueeLoop);
  }
  if (!reduceMotion) marqueeLoop();

  /* ── Hero aura parallax ─────────────────────────────────── */
  const auras = $$('.aura');
  if (finePointer && !reduceMotion) {
    $('.hero')?.addEventListener('mousemove', e => {
      const x = (e.clientX / innerWidth - 0.5), y = (e.clientY / innerHeight - 0.5);
      auras.forEach((a, i) => { a.style.translate = `${x * (i ? -60 : 80)}px ${y * (i ? -40 : 60)}px`; });
    });
  }

  /* ── Experience accordion ───────────────────────────────── */
  $$('.xp-item').forEach(item => {
    $('.xp-head', item).addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      $$('.xp-item').forEach(o => { o.classList.remove('is-open'); $('.xp-head', o).setAttribute('aria-expanded', 'false'); });
      if (open) { item.classList.add('is-open'); $('.xp-head', item).setAttribute('aria-expanded', 'true'); }
    });
  });

  /* ── Magnetic buttons ───────────────────────────────────── */
  if (finePointer && !reduceMotion) {
    $$('.magnetic').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });

    /* Work cards: subtle 3D tilt */
    $$('.work-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(1200px) rotateX(${-y * 4}deg) rotateY(${x * 5}deg) translateY(-6px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });

    /* Bento spotlight */
    $$('.spot').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  /* ── Copy email ─────────────────────────────────────────── */
  const copyBtn = $('#copyEmail'), copyStatus = $('#copyStatus');
  copyBtn?.addEventListener('click', async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copyStatus.textContent = 'Copied to clipboard ✓';
      copyStatus.classList.add('ok');
    } catch (_) {
      location.href = `mailto:${email}`;
    }
    setTimeout(() => { copyStatus.textContent = 'Click to copy'; copyStatus.classList.remove('ok'); }, 2400);
  });

  /* ── Contact form (FormSubmit) ──────────────────────────── */
  const form = $('#contactForm');
  if (form) {
    const btnText = $('#btnText'), submitBtn = $('#submitBtn');
    const ok = $('#formSuccess'), err = $('#formError');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      ok.classList.remove('show'); err.classList.remove('show');
      const data = Object.fromEntries(new FormData(form));
      const valid = data.name.trim() && /\S+@\S+\.\S+/.test(data.email) && data.subject.trim() && data.message.trim();
      if (!valid) {
        form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
        return;
      }
      submitBtn.disabled = true; btnText.textContent = 'Sending…';
      try {
        const res = await fetch('https://formsubmit.co/ajax/waleedurrehman861@gmail.com', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(res.status);
        ok.classList.add('show'); form.reset();
      } catch (error) {
        console.error('Error sending message:', error);
        err.classList.add('show');
      } finally {
        submitBtn.disabled = false; btnText.textContent = 'Send message';
      }
    });
  }

  /* ── Back to top & year ─────────────────────────────────── */
  backToTop?.addEventListener('click', () => lenis ? lenis.scrollTo(0) : scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();


  /* ── Smooth scroll (Lenis) ──────────────────────────────── */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href');
      const target = id === '#' || id === '#home' ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: target === 0 ? 0 : -20 });
    });
  }

  /* ── Hero interactive dot field ─────────────────────────── */
  const field = $('#heroField');
  if (field && !reduceMotion) {
    const ctx = field.getContext('2d');
    const hero = $('.hero');
    let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2), dots = [];
    let px = -9999, py = -9999, tx = -9999, ty = -9999, visible = true;
    const GAP = 30;
    function resize() {
      W = hero.clientWidth; H = hero.clientHeight;
      field.width = W * dpr; field.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = GAP / 2; y < H; y += GAP) for (let x = GAP / 2; x < W; x += GAP) dots.push({ x, y });
    }
    resize();
    new ResizeObserver(resize).observe(hero);
    hero.addEventListener('mousemove', e => { const r = hero.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; });
    hero.addEventListener('mouseleave', () => { tx = ty = -9999; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(hero);
    const styles = getComputedStyle(document.documentElement);
    function draw(t) {
      requestAnimationFrame(draw);
      if (!visible) return;
      px = tx < -999 ? tx : lerp(px < -999 ? tx : px, tx, 0.12);
      py = ty < -999 ? ty : lerp(py < -999 ? ty : py, ty, 0.12);
      const dark = document.documentElement.dataset.theme === 'dark';
      const base = dark ? '255,255,255' : '17,17,17';
      const acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ff5a1f';
      ctx.clearRect(0, 0, W, H);
      const R = 170, time = t * 0.0006;
      for (const d of dots) {
        const wave = Math.sin(d.x * 0.012 + time * 2) * Math.cos(d.y * 0.014 + time) ;
        let x = d.x, y = d.y, s = 1 + wave * 0.35, a = 0.10 + wave * 0.05;
        const dx = d.x - px, dy = d.y - py, dist = Math.hypot(dx, dy);
        if (dist < R) {
          const f = 1 - dist / R, push = f * f * 18;
          x += (dx / (dist || 1)) * push; y += (dy / (dist || 1)) * push;
          s += f * 1.6; a += f * 0.7;
          ctx.fillStyle = acc; ctx.globalAlpha = Math.min(a, 0.9);
        } else { ctx.fillStyle = `rgb(${base})`; ctx.globalAlpha = Math.max(a, 0.04); }
        ctx.beginPath(); ctx.arc(x, y, s, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    requestAnimationFrame(draw);
  }

  /* ── Hover letters ──────────────────────────────────────── */
  $$('.hover-letters').forEach(el => {
    el.innerHTML = [...el.textContent].map(c => `<span class="ch">${c}</span>`).join('');
    $$('.ch', el).forEach((ch, i, all) => ch.addEventListener('mouseenter', () => {
      [-1, 0, 1].forEach(o => { const n = all[i + o]; if (!n) return; n.classList.add('up'); setTimeout(() => n.classList.remove('up'), 420 + Math.abs(o) * 80); });
    }));
  });

  /* ── Text scramble on section labels ────────────────────── */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*/<>+=';
  function scramble(el) {
    const final = el.dataset.final || (el.dataset.final = el.textContent);
    let frame = 0; const total = 22;
    (function step() {
      el.textContent = [...final].map((c, i) => c === ' ' ? ' ' : (frame / total > i / final.length ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
      if (frame++ < total) requestAnimationFrame(step); else el.textContent = final;
    })();
  }
  const scrObs = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { scramble(en.target); scrObs.unobserve(en.target); }
  }), { threshold: 1 });
  if (!reduceMotion) $$('[data-scramble]').forEach(el => {
    scrObs.observe(el);
    el.closest('.section-head')?.addEventListener('mouseenter', () => scramble(el));
  });

  /* ── Stacked project cards ──────────────────────────────── */
  const cards = $$('.stack-card');
  cards.forEach(c => { const d = document.createElement('div'); d.className = 'stack-dim'; $('.stack-inner', c).appendChild(d); });
  const inViewObs = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in-view'); inViewObs.unobserve(en.target); }
  }), { threshold: 0.35 });
  cards.forEach(c => inViewObs.observe(c));
  const stackable = () => innerWidth > 900 && !reduceMotion;
  function updateStack() {
    if (!stackable()) return;
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      const inner = $('.stack-inner', card), dim = $('.stack-dim', card);
      if (!next) return;
      const cr = card.getBoundingClientRect(), nr = next.getBoundingClientRect();
      const p = Math.min(Math.max(1 - (nr.top - cr.top) / cr.height, 0), 1);
      inner.style.transform = `scale(${1 - p * 0.06}) translateY(${-p * 10}px)`;
      inner.style.filter = p > 0.02 ? `blur(${p * 2}px)` : '';
      dim.style.opacity = (p * 0.45).toFixed(3);
    });
  }

  /* ── Live-ticking KPIs in the dashboard mock ───────────── */
  if (!reduceMotion) setInterval(() => {
    $$('[data-live]').forEach(el => {
      const v = +el.dataset.live + Math.round(Math.random() * 3);
      el.dataset.live = v; el.textContent = v.toLocaleString('en-US');
    });
  }, 2200);

  /* ── Shared scroll-linked updates ───────────────────────── */
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => { updateWords(); updateStack(); ticking = false; });
  }, { passive: true });
  updateWords(); updateStack();
})();
