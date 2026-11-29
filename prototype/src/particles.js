/* Particle hero: brain -> face -> stack logos (DESIGN.md section 6, motion M1-M3).
   One THREE.Points draw call. Every particle has three targets; the vertex shader mixes them
   from the scroll progress uP. The face state is flat and front-facing (no tilt, by request). */
(function () {
  'use strict';

  const PORTRAIT = '../assets/portrait.jpg';          // rewritten to a data URI by the build
  const THREE_SRC = '../vendor/three.min.js';         // rewritten by the build; loaded only when the WebGL path runs
  const STACK_LOGOS = ['python', 'pytorch', 'huggingface', 'laravel', 'react', 'typescript', 'nextdotjs', 'claude'];

  // Seeded random so every load looks the same (stable screenshots, stable morph).
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }

  // Stacked hero: fit the shape into the free band between the nav and the top of the hero copy,
  // so it never sits under the nav (short phones) or leaves a hole above the copy (tablets).
  function stackedBand(w, h, copy) {
    const NAV = 72, GAP = 16;
    let copyTop = h * 0.55;
    if (copy) { const sticky = copy.closest('.hero-sticky') || document.body; copyTop = copy.getBoundingClientRect().top - sticky.getBoundingClientRect().top; }
    const band = Math.max(120, copyTop - GAP - NAV);
    const size = Math.min(band, w * 0.8, 560);           // shape is about 1 unit tall and 1.05 wide
    return { size, center: NAV + band / 2 };
  }

  function loadImage(src) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  }

  // Sample the portrait: drop the light grey backdrop, keep x/y and luminance.
  function sampleFace(img, step) {
    const W = img.naturalWidth, H = img.naturalHeight;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, W, H).data, pts = [];
    for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
      const i = ((y | 0) * W + (x | 0)) * 4, R = px[i], G = px[i + 1], B = px[i + 2];
      const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
      if (mn > 185 && mx - mn < 16) continue;
      pts.push({ x: (x - W / 2) / H, y: -(y - H / 2) / H, lum: (0.3 * R + 0.59 * G + 0.11 * B) / 255 });
    }
    return { pts, W, H };
  }

  // Procedural brain: two folded hemispheres (long axis front-to-back), cerebellum, stem.
  function brainPoints(n, rand) {
    const out = [];
    const fold = (x, y, z) => Math.sin(13 * y + 3 * Math.sin(9 * z)) * Math.sin(11 * z + 4 * Math.sin(7 * x));
    while (out.length < n) {
      const r = rand();
      let x, y, z, shade = 0;
      if (r < 0.84) {                                   // cerebrum
        const u = rand() * 2 - 1, th = rand() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        let dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
        const h = rand() < 0.5 ? -1 : 1;
        const f = fold(dx, dy, dz); shade = f;
        if (f < -0.15 && rand() > 0.22) continue;       // thin out the sulci so folds read as ridges
        const k = 1 + 0.055 * f;
        x = h * 0.012 + dx * 0.2 * k + h * 0.17;        // half width, left/right of the midline
        y = dy * 0.33 * k + 0.06;
        z = dz * 0.48 * k;
        if (x * h < 0.012) x = h * (0.012 + Math.abs(dx) * 0.02);  // flat medial wall
        if (y < -0.12) y = -0.12 + (y + 0.12) * 0.45;   // flatter base
      } else if (r < 0.95) {                            // cerebellum, back and below
        const u = rand() * 2 - 1, th = rand() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        const dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
        const k = 1 + 0.06 * Math.sin(dy * 40);
        shade = Math.sin(dy * 40);
        x = dx * 0.26 * k; y = -0.2 + dy * 0.1 * k; z = -0.3 + dz * 0.15 * k;
      } else if (r < 0.975) {                           // stem
        const t = rand(), a = rand() * Math.PI * 2;
        x = Math.cos(a) * 0.05; y = -0.18 - t * 0.16; z = -0.1 + Math.sin(a) * 0.05 - t * 0.03;
      }
      else continue;
      const K = 0.84;                                   // brain sits a little smaller than the face
      out.push({ x: z * K, y: y * K + 0.04, z: x * K, shade });               // long axis on screen x (side view)
    }
    return out;
  }

  // Logos drawn into an offscreen canvas in a 4x2 grid, then sampled.
  function stackPoints(step) {
    const cell = 128, cols = 4, rows = 2, pad = 30;
    const c = document.createElement('canvas'); c.width = cols * cell; c.height = rows * cell;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#fff';
    STACK_LOGOS.forEach((slug, i) => {
      const ic = window.ICONS && window.ICONS[slug]; if (!ic) return;
      const s = (cell - pad * 2) / 24;
      g.save(); g.translate((i % cols) * cell + pad, Math.floor(i / cols) * cell + pad); g.scale(s, s);
      g.fill(new Path2D(ic.path)); g.restore();
    });
    const px = g.getImageData(0, 0, c.width, c.height).data, pts = [];
    for (let y = 0; y < c.height; y += step) for (let x = 0; x < c.width; x += step) {
      if (px[((y | 0) * c.width + (x | 0)) * 4 + 3] > 120) pts.push({ x: (x - c.width / 2) / c.height * 0.62, y: -(y - c.height / 2) / c.height * 0.62 });
    }
    return pts;
  }

  const VERT = `
    attribute vec3 aBrain; attribute vec3 aFace; attribute vec3 aStack;
    attribute float aLum; attribute float aRand; attribute float aShade; attribute float aDust;
    uniform float uP, uTime, uIntro, uRot, uScale, uPx, uPR;
    uniform vec3 uOffset; uniform vec3 uStackOff; uniform float uStackK;
    varying float vAlpha;
    vec3 rotY(vec3 p, float a){ float c=cos(a), s=sin(a); return vec3(c*p.x + s*p.z, p.y, -s*p.x + c*p.z); }
    float ease(float t){ return t<.5 ? 4.*t*t*t : 1.-pow(-2.*t+2.,3.)/2.; }
    void main(){
      float d = (aRand - .5) * .12;
      float t1 = ease(smoothstep(.06 + d, .38 + d, uP));
      float t2 = ease(smoothstep(.60 + d, .90 + d, uP));
      vec3 jit = vec3(sin(aRand*41.), cos(aRand*23.), sin(aRand*67.));
      vec3 b = rotY(aBrain, uRot);
      b += jit * .006 * sin(uTime * .9 + aRand * 6.2831);
      b += jit * 1.4 * (1. - uIntro);                       // load: gather into the brain
      vec3 p = mix(b, aFace, t1) + jit * .10 * sin(t1 * 3.1416);
      p = mix(p, aStack * uStackK + uStackOff, t2) + vec3(jit.y, jit.z, jit.x) * .45 * sin(t2 * 3.1416);
      vec4 mv = modelViewMatrix * vec4(p * uScale + uOffset, 1.);
      gl_Position = projectionMatrix * mv;

      float depth = clamp(b.z * 1.4 + .5, 0., 1.);
      float sB = .6 + .45 * depth;
      float sF = .55 + .9 * aLum;
      float sS = mix(.95, .5, aDust);
      float size = mix(mix(sB, sF, t1), sS, t2);
      gl_PointSize = uPx * size * uPR * (6. / -mv.z);

      float aB = clamp(.22 + .55 * depth - .18 * aShade, .08, .9) * uIntro;
      float aF = .14 + .86 * pow(aLum, 1.15);
      float aS = mix(.95, .10, aDust);
      vAlpha = mix(mix(aB, aF, t1), aS, t2);
    }`;
  const FRAG = `
    uniform vec3 uColor; varying float vAlpha;
    void main(){
      float r = length(gl_PointCoord - .5);
      float a = smoothstep(.5, .32, r) * vAlpha;
      if (a < .01) discard;
      gl_FragColor = vec4(uColor, a);
    }`;

  async function init(opts) {
    const canvas = opts.canvas, mobile = opts.mobile;
    if (!window.THREE) { try { await loadScript(THREE_SRC); } catch (e) { return null; } }
    const THREE = window.THREE;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: 'high-performance' }); }
    catch (e) { return null; }
    const img = await loadImage(PORTRAIT);
    const step = mobile ? 1.6 : 1;
    const face = sampleFace(img, step).pts;
    const n = face.length, rand = rng(7);

    // brain -> face: pair by height so the morph reads as a reshaping, not noise
    const brain = brainPoints(n, rand);
    const byY = (a, b) => b.y - a.y || a.x - b.x;
    const fIdx = face.map((_, i) => i).sort((a, b) => byY(face[a], face[b]));
    brain.sort(byY);
    // face -> stack: random pairing (the brief asks for a scatter)
    const stack = stackPoints(mobile ? 2.2 : 1.5);
    const order = face.map((_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = (rand() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }

    const A = (k) => new Float32Array(n * k);
    const aBrain = A(3), aFace = A(3), aStack = A(3), aLum = A(1), aRand = A(1), aShade = A(1), aDust = A(1), pos = A(3);
    for (let k = 0; k < n; k++) {
      const fi = fIdx[k], f = face[fi], b = brain[k];
      aFace.set([f.x, f.y, 0], fi * 3);
      aBrain.set([b.x, b.y, b.z], fi * 3);
      aShade[fi] = b.shade; aLum[fi] = f.lum; aRand[fi] = rand();
    }
    for (let k = 0; k < n; k++) {
      const i = order[k];
      if (k < stack.length) { const s = stack[k]; aStack.set([s.x, s.y, 0], i * 3); }
      else {                                              // spare particles: faint dust around the logos
        const a = rand() * Math.PI * 2, r = .5 + rand() * .45;
        aStack.set([Math.cos(a) * r * 1.3, Math.sin(a) * r * .8, (rand() - .5) * .4], i * 3); aDust[i] = 1;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    [['aBrain', aBrain, 3], ['aFace', aFace, 3], ['aStack', aStack, 3], ['aLum', aLum, 1], ['aRand', aRand, 1], ['aShade', aShade, 1], ['aDust', aDust, 1]]
      .forEach(([k, v, s]) => geo.setAttribute(k, new THREE.BufferAttribute(v, s)));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);

    const uniforms = {
      uP: { value: 0 }, uTime: { value: 0 }, uIntro: { value: 0 }, uRot: { value: -0.5 },
      uScale: { value: 2.6 }, uPx: { value: 2.4 }, uPR: { value: 1 }, uOffset: { value: new THREE.Vector3() }, uStackOff: { value: new THREE.Vector3() }, uStackK: { value: 1 },
      uColor: { value: new THREE.Color('#4ADE80') },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false, depthTest: false });
    const scene = new THREE.Scene(); scene.add(new THREE.Points(geo, mat));
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100); camera.position.z = 6;

    function layout() {
      const w = canvas.clientWidth, h = canvas.clientHeight, pr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      const visH = 2 * 6 * Math.tan((35 / 2) * Math.PI / 180), visW = visH * camera.aspect;
      let scale, ox, oy, stackK = 0.72;
      const side = !matchMedia(opts.stackedQuery).matches;   // side-by-side hero (wide, landscape)
      // side-by-side: the shape lives in the right ~45% and never reaches the copy column
      if (side) { scale = Math.min(visH * 0.72, visW * (w < 1200 ? 0.34 : 0.42)); ox = visW * (w < 1200 ? 0.28 : 0.24); oy = -visH * 0.01; }
      else { const b = stackedBand(w, h, opts.copy); scale = b.size / h * visH; ox = 0; oy = (h / 2 - b.center) / h * visH; stackK = Math.min(1.15, Math.max(0.72, w * 0.8 / (1.24 * b.size))); }   // short bands: widen the logo grid
      uniforms.uScale.value = scale; uniforms.uOffset.value.set(ox, oy, 0);
      // stack offset is in shape units (multiplied by uScale in the shader)
      if (side) { uniforms.uStackK.value = 0.9; uniforms.uStackOff.value.set(-0.04, 0, 0); }
      else { uniforms.uStackK.value = stackK; uniforms.uStackOff.value.set(0, 0, 0); }   // logos stay in the same free band as the face
      uniforms.uPR.value = pr;
      // dot diameter ~ sample spacing in CSS px
      uniforms.uPx.value = (scale / visH) * h / img.naturalHeight * step * 1.05;
    }
    layout();
    window.addEventListener('resize', layout);

    let target = 0, cur = 0, running = true, visible = true, t0 = performance.now(), intro = 0, prev = t0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(opts.stage);
    document.addEventListener('visibilitychange', () => { running = !document.hidden; });

    function frame(now) {
      requestAnimationFrame(frame);
      if (!running || !visible) return;
      const t = (now - t0) / 1000;
      intro = Math.min(1, t / 1.6);                      // 1.6s gather on load (time-based, not frame-based)
      const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
      cur += (target - cur) * (1 - Math.exp(-dt * 5));   // ~0.6s smoothing, frame-rate independent
      uniforms.uP.value = cur; uniforms.uTime.value = t;
      uniforms.uIntro.value = 1 - Math.pow(1 - intro, 3);
      uniforms.uRot.value = -0.55 + Math.sin(t * 0.25) * 0.45;   // M2 idle turn, brain only
      renderer.render(scene, camera);
    }
    requestAnimationFrame(frame);
    return { setProgress(p) { target = p; }, count: n };
  }

  // Static fallback: the same sampling drawn once on a 2D canvas, face only.
  async function drawStatic(canvas, mobile, stackedQuery) {
    const img = await loadImage(PORTRAIT);
    const step = mobile ? 1.4 : 1;
    const pts = sampleFace(img, step).pts;
    const pr = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w * pr; canvas.height = h * pr;
    const g = canvas.getContext('2d'); g.scale(pr, pr);
    let size, cx, cy;
    if (!matchMedia(stackedQuery).matches) { size = Math.min(h * 0.72, w * 0.42); cx = w * 0.72; cy = h * 0.5; }
    else { const b = stackedBand(w, h, document.querySelector('.hero-copy')); size = b.size; cx = w / 2; cy = b.center; }
    const dot = size / img.naturalHeight * step;
    for (const p of pts) {
      g.fillStyle = `rgba(74,222,128,${0.14 + 0.86 * Math.pow(p.lum, 1.15)})`;
      g.beginPath(); g.arc(cx + p.x * size, cy - p.y * size, dot * (0.28 + 0.45 * p.lum), 0, 7); g.fill();
    }
  }

  window.Particles = { init, drawStatic };
})();
