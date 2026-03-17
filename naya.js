/* ============================================================
   naya.js  –  Love effects: floating hearts, sparkles on click,
               scroll reveal, heart-burst on photo hover
               + mobile/touch support
   ============================================================ */

(function () {
  'use strict';

  /* ── DETECT MOBILE / TOUCH ───────────────────────────────── */
  const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
  const isLowPower    = navigator.hardwareConcurrency <= 2;

  /* ── 1. FLOATING HEARTS (background ambience) ────────────── */
  const HEARTS    = ['♥','❤','💕','💖','💗','💓','🌸','✿'];
  // Reduce particles on mobile/low-power for better performance
  const NUM_BG    = isTouchDevice || isLowPower ? 10 : 18;
  const MIN_DUR   = 6;
  const MAX_DUR   = 14;

  function randBetween(a, b) { return a + Math.random() * (b - a); }

  function spawnFloatingHeart () {
    const el = document.createElement('span');
    el.className  = 'heart-particle';
    el.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];

    const left = randBetween(0, 96);
    const dur  = randBetween(MIN_DUR, MAX_DUR);
    const size = randBetween(14, 32);
    const delay = randBetween(0, 4);

    el.style.cssText = `
      left:${left}vw;
      bottom:-60px;
      font-size:${size}px;
      animation-duration:${dur}s;
      animation-delay:${delay}s;
      color:hsl(${randBetween(320,355)},80%,${randBetween(60,75)}%);
    `;

    document.body.appendChild(el);
    el.addEventListener('animationend', () => el.remove());
  }

  for (let i = 0; i < NUM_BG; i++) spawnFloatingHeart();

  setInterval(() => {
    if (document.querySelectorAll('.heart-particle').length < NUM_BG) {
      spawnFloatingHeart();
    }
  }, 800);


  /* ── 2. SPARKLE BURST on click / tap ─────────────────────── */
  const SPARKLES = ['✦','✧','★','✿','♥','❤','💖'];

  function spawnSparkle (x, y) {
    // Fewer sparkles on touch/low-power devices
    const count = isTouchDevice || isLowPower ? 4 : 6;
    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      el.className  = 'sparkle';
      el.textContent = SPARKLES[Math.floor(Math.random() * SPARKLES.length)];

      const angle  = (360 / count) * i + randBetween(-15, 15);
      const dist   = randBetween(30, 70);
      const rad    = (angle * Math.PI) / 180;
      const tx     = Math.cos(rad) * dist;
      const ty     = Math.sin(rad) * dist;
      const size   = randBetween(14, 22);

      el.style.cssText = `
        left:${x}px;
        top:${y}px;
        font-size:${size}px;
        color:hsl(${randBetween(320,355)},80%,65%);
        transform-origin:center;
        position:fixed;
        pointer-events:none;
        z-index:999;
      `;

      document.body.appendChild(el);

      let start = null;
      const dur = 700;
      function frame (ts) {
        if (!start) start = ts;
        const p = Math.min((ts - start) / dur, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        el.style.transform = `translate(${tx * ease}px, ${ty * ease}px) scale(${1 - p}) rotate(${360 * p}deg)`;
        el.style.opacity   = String(1 - p);
        if (p < 1) requestAnimationFrame(frame);
        else el.remove();
      }
      requestAnimationFrame(frame);
    }
  }

  // Support both click (desktop) and touchend (mobile)
  document.addEventListener('click', e => spawnSparkle(e.clientX, e.clientY));

  if (isTouchDevice) {
    document.addEventListener('touchend', e => {
      const t = e.changedTouches[0];
      if (t) spawnSparkle(t.clientX, t.clientY);
    }, { passive: true });
  }


  /* ── 3. HEART BURST on photo hover / tap ─────────────────── */
  function heartBurst (frame) {
    const rect = frame.getBoundingClientRect();
    const cx   = rect.left + rect.width / 2;
    const cy   = rect.top  + rect.height / 2;
    const burstCount = isTouchDevice ? 5 : 8;
    for (let i = 0; i < burstCount; i++) {
      setTimeout(() => spawnSparkle(cx, cy), i * 60);
    }
  }

  function attachHeartFrameEvents () {
    document.querySelectorAll('.heart-frame').forEach(f => {
      if (f.dataset.burstBound) return;
      f.dataset.burstBound = '1';
      // hover for desktop
      f.addEventListener('mouseenter', () => heartBurst(f));
      // tap for mobile
      if (isTouchDevice) {
        f.addEventListener('touchstart', () => heartBurst(f), { passive: true });
      }
    });
  }
  attachHeartFrameEvents();

  new MutationObserver(attachHeartFrameEvents)
    .observe(document.body, { childList: true, subtree: true });


  /* ── 4. SCROLL REVEAL ─────────────────────────────────────── */
  const observer = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    }),
    { threshold: 0.12 }  // slightly lower threshold works better on mobile
  );

  function observeReveal () {
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observeReveal);
  } else {
    observeReveal();
  }


  /* ── 5. CURSOR TRAIL (desktop only, pointer:fine) ────────────
     Skipped entirely on touch devices                          */
  if (!isTouchDevice && window.matchMedia('(pointer:fine)').matches) {
    let lastX = -999, lastY = -999;

    document.addEventListener('mousemove', e => {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.sqrt(dx*dx + dy*dy) < 20) return;
      lastX = e.clientX;
      lastY = e.clientY;

      const el = document.createElement('span');
      el.className  = 'sparkle';
      el.textContent = Math.random() > .5 ? '♥' : '✿';
      el.style.cssText = `
        left:${e.clientX}px;
        top:${e.clientY}px;
        font-size:${randBetween(10,16)}px;
        color:hsl(${randBetween(320,350)},75%,68%);
        position:fixed;
        pointer-events:none;
        z-index:999;
      `;
      document.body.appendChild(el);

      let start = null;
      const dur = 600;
      function frame (ts) {
        if (!start) start = ts;
        const p = Math.min((ts - start) / dur, 1);
        el.style.transform = `translateY(${-20 * p}px) scale(${1 - p})`;
        el.style.opacity   = String(1 - p);
        if (p < 1) requestAnimationFrame(frame);
        else el.remove();
      }
      requestAnimationFrame(frame);
    });
  }


  /* ── 6. SMOOTH SCROLL for anchor links (mobile fix) ─────────
     iOS Safari sometimes needs help with smooth scroll         */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });


  /* ── 7. LOVE CONFETTI on page load (one-shot) ───────────────*/
  window.addEventListener('load', () => {
    let count = 0;
    // Fewer confetti on mobile
    const max = isTouchDevice || isLowPower ? 20 : 40;
    const interval = setInterval(() => {
      if (count++ >= max) { clearInterval(interval); return; }
      const el = document.createElement('span');
      el.className  = 'heart-particle';
      el.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];
      el.style.cssText = `
        left:${randBetween(5, 95)}vw;
        bottom:-60px;
        font-size:${randBetween(18,36)}px;
        animation-duration:${randBetween(3,6)}s;
        animation-delay:0s;
        color:hsl(${randBetween(320,355)},80%,65%);
      `;
      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove());
    }, isTouchDevice ? 120 : 80);
  });

})();
