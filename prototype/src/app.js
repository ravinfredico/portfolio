/* Page motion and interactions. Motion IDs refer to DESIGN.md section 5. */
(function () {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(min-width: 1024px)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } })();
  const motion = !reduce && webgl && !!window.gsap;

  root.classList.toggle('is-desktop', desktop);
  root.classList.add(motion ? 'is-motion' : 'is-static');
  if (motion) root.classList.add('js-anim');

  /* Stack bento: real logos from icons.js */
  document.querySelectorAll('.cell').forEach((cell) => {
    const h = document.createElement('h3'); h.textContent = cell.dataset.group; cell.appendChild(h);
    const ul = document.createElement('ul'); ul.className = 'icons';
    cell.dataset.icons.split(',').forEach((slug) => {
      const ic = window.ICONS[slug]; if (!ic) return;
      const li = document.createElement('li'); li.className = 'icon';
      li.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ic.path}"/></svg><span>${ic.name}</span>`;
      ul.appendChild(li);
    });
    cell.appendChild(ul);
    if (cell.dataset.extra) { const p = document.createElement('p'); p.className = 'extra'; p.textContent = 'Also: ' + cell.dataset.extra; cell.appendChild(p); }
  });

  /* Email copy + toast (M11) */
  const toast = document.getElementById('toast');
  let toastTimer;
  function showToast(msg) {
    toast.innerHTML = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="#4ADE80" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    toast.appendChild(document.createTextNode(msg));
    toast.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-on'), 2200);
  }
  document.getElementById('copy-email').addEventListener('click', async (e) => {
    const email = e.currentTarget.dataset.email;
    try { await navigator.clipboard.writeText(email); showToast('Email copied'); }
    catch (err) { location.href = 'mailto:' + email; }
  });

  /* Nav state (M14) + active link */
  const nav = document.getElementById('nav');
  const links = [...document.querySelectorAll('.nav-links a')];
  function onScrollNav() { nav.classList.toggle('is-scrolled', window.scrollY > 40); }
  addEventListener('scroll', onScrollNav, { passive: true }); onScrollNav();
  const secObs = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['projects', 'experience', 'stack', 'work', 'contact'].forEach((id) => secObs.observe(document.getElementById(id)));

  /* Text decode on the name (M5) */
  const nameEl = document.querySelector('[data-decode]');
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_';
  const finalName = nameEl.textContent;
  nameEl.setAttribute('aria-label', finalName);
  let slots = null, decoding = false;
  function makeSlots() {                                // one fixed-width span per letter: no line shift while decoding
    nameEl.innerHTML = [...finalName].map((c) => `<span class="ch" aria-hidden="true">${c === ' ' ? '&nbsp;' : c}</span>`).join('');
    slots = [...nameEl.children];
    slots.forEach((s) => { s.style.width = s.getBoundingClientRect().width + 'px'; });
  }
  function decode(duration) {
    if (decoding) return;
    if (!slots) makeSlots();
    decoding = true;
    const len = finalName.length, start = performance.now();
    let last = 0;
    (function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      if (now - last > 28 || p === 1) {
        last = now;
        const solved = Math.floor(p * len * 1.15);
        for (let i = 0; i < len; i++) {
          if (finalName[i] === ' ') continue;
          slots[i].textContent = i < solved ? finalName[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
      }
      if (p < 1) requestAnimationFrame(tick);
      else { slots.forEach((s, i) => { if (finalName[i] !== ' ') s.textContent = finalName[i]; }); decoding = false; }
    })(start);
  }

  /* Demo videos: play only while on screen, never under reduced motion (poster stays) */
  if (!reduce) {
    const vio = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: 0.35 });
    document.querySelectorAll('video[data-autoplay]').forEach((v) => { v.preload = 'auto'; vio.observe(v); });
  }

  /* Static mode: draw the face once and stop */
  const faceStatic = document.getElementById('static-face');
  const particlesCanvas = document.getElementById('particles');
  if (!motion) {
    particlesCanvas.hidden = true; faceStatic.hidden = false;
    window.Particles.drawStatic(faceStatic, !desktop);
    return;
  }

  /* Smooth scroll (M13), desktop only */
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (desktop && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href'); if (id.length < 2) return;
      const el = document.querySelector(id); if (!el) return;
      e.preventDefault(); lenis.scrollTo(el, { offset: id === '#top' ? 0 : -68, duration: 1.1 });
    }));
  }

  /* Hero entrance (M4) + decode (M5) */
  document.fonts.ready.then(() => decode(900));
  gsap.to('[data-enter]', { opacity: 1, y: 0, duration: 0.7, ease: 'power4.out', stagger: 0.06, delay: 0.25 });
  if (finePointer) nameEl.addEventListener('mouseenter', () => decode(600));

  /* Particles (M1-M3) */
  const stage = document.getElementById('stage');
  window.Particles.init({ canvas: particlesCanvas, stage, mobile: !desktop }).then((ps) => {
    if (!ps) return;
    window.__particles = ps;
    ScrollTrigger.create({ trigger: stage, start: 'top top', end: 'bottom bottom', onUpdate: (s) => ps.setProgress(s.progress) });
    const hint = document.querySelector('.scroll-hint');
    ScrollTrigger.create({ trigger: stage, start: 'top top', end: '+=120', onLeave: () => gsap.to(hint, { opacity: 0, duration: 0.2 }), onEnterBack: () => gsap.to(hint, { opacity: 1, duration: 0.2 }) });
  });

  /* Cursor spotlight on the stage grid (M6), desktop pointers only */
  if (finePointer && desktop) {
    const spot = document.getElementById('spot');
    let mx = innerWidth / 2, my = innerHeight / 2, x = mx, y = my, on = false;
    addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (!on) { on = true; root.classList.add('has-pointer'); } }, { passive: true });
    gsap.ticker.add((t, dt) => {
      const k = 1 - Math.exp(-dt / 1000 * 8);           // frame-rate independent follow
      x += (mx - x) * k; y += (my - y) * k;
      spot.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`;
      spot.style.backgroundPosition = `${-(x - 260)}px ${-(y - 260)}px`;   // keeps the dot grid fixed to the page
    });
  }

  /* Section reveals (M9) and bento (M10) */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.to(el, { opacity: 1, y: 0, duration: 0.6, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
  });
  gsap.set('.cell', { opacity: 0.001, y: 16 });
  ScrollTrigger.create({ trigger: '#bento', start: 'top 80%', once: true, onEnter: () => gsap.to('.cell', { opacity: 1, y: 0, duration: 0.5, ease: 'power4.out', stagger: 0.04 }) });

  /* Projects: pinned horizontal track (M7), desktop only */
  const track = document.getElementById('track');
  const bar = document.getElementById('proj-bar');
  const idx = document.getElementById('proj-idx');
  const cards = [...track.children];
  if (desktop) {
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.projects', start: 'top top', end: () => '+=' + dist(), pin: '.projects-pin', scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: (s) => { bar.style.transform = `scaleX(${s.progress})`; },
      },
    });
    // keyboard: focusing a card scrolls it into view along the track
    cards.forEach((card, i) => card.addEventListener('focusin', () => {
      const st = ScrollTrigger.getAll().find((t) => t.pin && t.trigger.classList.contains('projects'));
      if (!st) return;
      const p = i / (cards.length - 1), y = st.start + (st.end - st.start) * p;
      lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y);
    }));
  } else {
    gsap.utils.toArray('.card').forEach((c) => gsap.from(c, { opacity: 0.001, y: 16, duration: 0.6, ease: 'power4.out', scrollTrigger: { trigger: c, start: 'top 90%', once: true } }));
  }
  idx.textContent = cards.length;

  addEventListener('load', () => ScrollTrigger.refresh());
})();
