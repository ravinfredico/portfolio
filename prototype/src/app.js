/* Page motion and interactions. Motion IDs refer to DESIGN.md section 5. */
(function () {
  'use strict';
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Side-by-side hero needs a wide, landscape screen; keep in sync with styles.css and particles.js
  const STACKED_QUERY = '(max-width: 859px), (max-aspect-ratio: 6/5)';
  const lowPower = matchMedia('(max-width: 859px), (pointer: coarse) and (max-width: 1279px)').matches;   // fewer particles
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const webgl = (() => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } })();
  const motion = !reduce && webgl && !!window.gsap;

  // The head script already set js-anim (entrance styles) when motion is allowed; drop it if this run is static.
  root.classList.add(motion ? 'is-motion' : 'is-static');
  root.classList.toggle('js-anim', motion);
  window.__appStarted = true;

  /* Tech stack rows (M10): one marquee row per group; the loop copy is hidden from assistive tech */
  const lum = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255)
    .map((v) => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((a, v, k) => a + v * [.2126, .7152, .0722][k], 0);
  {
    const rows = [['AI & ML', 'pytorch,huggingface,scikitlearn,tensorflow,googlegemini,openai', 52], ['Languages', 'python,php,typescript,javascript,openjdk,cplusplus,mysql', 60],
      ['Frameworks', 'laravel,nodedotjs,react,nextdotjs,flask,tailwindcss', 56], ['Tools', 'git,github,claude,figma,supabase,auth0', 50]];
    const tiles = (list, hide) => list.split(',').map((sl) => { const ic = window.ICONS[sl]; const c = lum(ic.hex) < .08 ? '#E6ECE7' : ic.hex;
      return `<span class="tile" style="--c:${c}"${hide ? ' aria-hidden="true"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ic.path}"/></svg>${ic.name}</span>`; }).join('');
    document.getElementById('stack-rows').innerHTML = rows.map(([g, list, d], k) =>
      `<div class="srow"><h3>${g}</h3><div class="mq${k % 2 ? ' rev' : ''}" style="--dur:${d}s"><div class="mq-track">${tiles(list)}${tiles(list, true)}${tiles(list, true)}${tiles(list, true)}</div></div></div>`).join('');
    // Leadership photo strip: blank frames until Ravin's photos arrive
    const frame = (k, hide) => `<div class="pframe"${hide ? ' aria-hidden="true"' : ''}><div><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2h5L16 6"/></svg>Photo ${k + 1}</div></div>`;
    const six = (hide) => Array.from({ length: 6 }, (_, k) => frame(k, hide)).join('');
    document.getElementById('photo-track').innerHTML = six(false) + six(true);
  }

  /* Projects carousel (M7). Drag or swipe tracks 1:1; release snaps on the drawer curve.
     A long drag OR a quick flick advances. Trackpad swipes and keyboard arrows work too. */
  {
    const P = window.PROJECTS, N = P.length;
    const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const status = (p) => `<span class="status ${p.st[1]}"><i></i>${esc(p.st[0])}</span>`;
    const media = (p) => {
      if (!p.media) return '<div class="ph">Screenshot coming once Aivion approves</div>';
      if (p.media === 'video') return `<video src="../media/agent-orchestra.mp4" poster="../media/agent-orchestra.webp" muted loop playsinline preload="none" aria-label="Agent Orchestra demo: the orchestrator plans a task and creates its own agents"></video>`;
      const img = `<img src="../media/${p.media}.webp" alt="${esc(p.t)} screenshot" width="1280" height="800" loading="lazy" decoding="async">`;
      return p.wip ? `<div class="wip">${img}</div><div class="wip-label"><strong>In progress</strong><span>Still being built</span></div>` : img;
    };
    const info = (p) => `<div class="pinfo" id="pi-${p.slug}" role="tabpanel"><div class="pi-a"><p class="pmeta">${esc(p.meta)}</p><h3>${esc(p.t)}</h3><p class="blurb">${esc(p.blurb)}</p></div>
      <div class="pi-b"><ul class="hl">${p.hl.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><ul class="tags">${p.tags.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <p class="plinks">${p.cs ? `<a class="cs-link" href="case/${p.slug}.html">Read the case study →</a>` : ''}${p.links.map(([l, u]) => u ? `<a href="${u}" target="_blank" rel="noopener">${esc(l)}</a>` : `<span>${esc(l)}</span>`).join('')}</p></div></div>`;
    const track = document.getElementById('car-track'), pick = document.getElementById('car-pick'), infoBox = document.getElementById('car-info');
    track.innerHTML = P.map((p) => `<div class="slide" data-slug="${p.slug}"><div class="screen"><div class="chrome"><div class="dots"><i></i><i></i><i></i></div><div class="url">${esc(p.url)}</div>${status(p)}</div><div class="view">${media(p)}</div></div></div>`).join('');
    pick.innerHTML = P.map((p) => `<button role="tab" aria-controls="pi-${p.slug}" aria-current="false">${esc(p.t)}</button>`).join('');
    infoBox.innerHTML = P.map(info).join('');
    const slides = [...track.children], chips = [...pick.children], infos = [...infoBox.children];
    let i = 1, drag = null, onScreen = false;
    const wrap = (d) => { while (d > N / 2) d -= N; while (d < -N / 2) d += N; return d; };
    function layout(pos) {
      slides.forEach((el, k) => {
        const d = wrap(k - pos), a = Math.abs(d), c = Math.min(a, 1);
        el.style.transform = `translateX(calc(-50% + ${d * 64}%)) scale(${1 - c * .2}) rotateY(${Math.max(-1, Math.min(1, -d)) * 16}deg)`;
        el.style.opacity = a <= 1 ? 1 : Math.max(0, 1 - (a - 1) * 2);
        el.style.zIndex = String(100 - Math.round(a * 10));
        el.style.setProperty('--dim', String(c * .55));
      });
    }
    const playActive = () => slides.forEach((el, k) => { const v = el.querySelector('video'); if (!v) return;
      if (k === i && onScreen && !reduce) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); });
    function go(n) {
      i = ((n % N) + N) % N;
      layout(i);
      slides.forEach((el, k) => el.setAttribute('aria-hidden', String(k !== i)));
      chips.forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
      pick.scrollTo({ left: chips[i].offsetLeft - pick.clientWidth / 2 + chips[i].offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
      infos.forEach((el, k) => el.classList.toggle('on', k === i));
      document.getElementById('car-count').textContent = `${i + 1} / ${N}`;
      playActive();
    }
    const fitHeight = () => { track.style.height = slides[i].offsetHeight + 'px'; };   // the track is exactly one screen tall
    new ResizeObserver(fitHeight).observe(slides[0]);
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; playActive(); }, { threshold: .35 }).observe(track);
    go(i);
    chips.forEach((b, k) => { b.onclick = () => go(k); });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    });
    // pointer drag (mouse and touch)
    track.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      drag = { x0: e.clientX, x: e.clientX, t: performance.now(), v: 0, w: slides[0].offsetWidth * .64, moved: false, target: e.target.closest('.slide') };
      track.setPointerCapture(e.pointerId);
    });
    track.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const now = performance.now(), dx = e.clientX - drag.x0;
      drag.v = (e.clientX - drag.x) / Math.max(1, now - drag.t); drag.x = e.clientX; drag.t = now;
      if (!drag.moved && Math.abs(dx) > 4) { drag.moved = true; track.classList.add('dragging'); }
      if (drag.moved) layout(i - dx / drag.w);
    });
    const end = () => {
      if (!drag) return;
      const d = drag, dx = d.x - d.x0; drag = null; track.classList.remove('dragging');
      if (!d.moved) { const k = slides.indexOf(d.target); if (k >= 0 && k !== i) go(k); return; }   // tap a side screen to bring it forward
      const steps = Math.abs(dx) > d.w * .35 || Math.abs(d.v) > .45 ? Math.max(1, Math.round(Math.abs(dx) / d.w)) * -Math.sign(dx) : 0;
      go(i + steps);
    };
    track.addEventListener('pointerup', end);
    track.addEventListener('pointercancel', end);
    // trackpad two-finger swipe / shift+wheel: one project per gesture
    let wheelAcc = 0, wheelLock = 0;
    track.addEventListener('wheel', (e) => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx) return;
      e.preventDefault();
      const now = performance.now();
      if (now < wheelLock) return;
      wheelAcc += dx;
      if (Math.abs(wheelAcc) > 60) { go(i + Math.sign(wheelAcc)); wheelAcc = 0; wheelLock = now + 450; }
    }, { passive: false });
  }

  /* GitHub panel: calendar of the last 53 weeks + latest commits (snapshot now, hourly API fetch in phase 2) */
  if (window.GH) {
    const GH = window.GH, end = new Date(GH.snapshot + 'T00:00:00'), start = new Date(end);
    start.setDate(start.getDate() - 7 * 52 - end.getDay());
    const cells = []; let total = 0;
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const k = d.toISOString().slice(0, 10), n = GH.days[k] || 0; total += n;
      cells.push(`<i data-l="${n === 0 ? 0 : n < 6 ? 1 : n < 16 ? 2 : n < 31 ? 3 : 4}" title="${n} contribution${n === 1 ? '' : 's'} on ${k}"></i>`);
    }
    document.getElementById('gh-cal').innerHTML = cells.join('');
    const hs = document.querySelector('.heat-scroll'); hs.scrollLeft = hs.scrollWidth;   // phones: start at the recent end
    document.getElementById('gh-total').innerHTML = `${(GH.total || total).toLocaleString('en-US')} contributions in the last year<span>, including private work</span>`;
    const escH = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    document.getElementById('gh-feed').innerHTML = GH.feed.map((f) => `<li><time datetime="${f.date}">${new Date(f.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</time><span class="msg" title="${escH(f.msg)}">${escH(f.msg)}</span><span class="repo">${escH(f.repo)}</span></li>`).join('');
  }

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
    // a real space between words lets the name wrap on small phones; slots[i] is null for spaces
    nameEl.innerHTML = [...finalName].map((c) => c === ' ' ? ' ' : `<span class="ch" aria-hidden="true">${c}</span>`).join('');
    const spans = [...nameEl.children]; let k = 0;
    slots = [...finalName].map((c) => c === ' ' ? null : spans[k++]);
    spans.forEach((sp) => { sp.style.width = sp.getBoundingClientRect().width + 'px'; });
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

  /* Static mode: draw the face once and stop */
  const faceStatic = document.getElementById('static-face');
  const particlesCanvas = document.getElementById('particles');
  if (!motion) {
    particlesCanvas.hidden = true; faceStatic.hidden = false;
    window.Particles.drawStatic(faceStatic, lowPower, STACKED_QUERY);
    return;
  }

  /* Smooth scroll (M13), desktop only */
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (finePointer && window.Lenis) {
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
  window.Particles.init({ canvas: particlesCanvas, stage, copy: document.querySelector('.hero-copy'), mobile: lowPower, stackedQuery: STACKED_QUERY }).then((ps) => {
    if (!ps) {                                          // WebGL or three.js failed: fall back to the still face
      particlesCanvas.hidden = true; faceStatic.hidden = false;
      window.Particles.drawStatic(faceStatic, lowPower, STACKED_QUERY);
      return;
    }
    window.__particles = ps;
    ScrollTrigger.create({ trigger: stage, start: 'top top', end: 'bottom bottom', onUpdate: (s) => ps.setProgress(s.progress) });
    const hint = document.querySelector('.scroll-hint');
    ScrollTrigger.create({ trigger: stage, start: 'top top', end: '+=120', onLeave: () => gsap.to(hint, { opacity: 0, duration: 0.2 }), onEnterBack: () => gsap.to(hint, { opacity: 1, duration: 0.2 }) });
  });

  /* Cursor spotlight on the stage grid (M6), desktop pointers only */
  if (finePointer && !matchMedia(STACKED_QUERY).matches) {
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


  addEventListener('load', () => ScrollTrigger.refresh());
})();
