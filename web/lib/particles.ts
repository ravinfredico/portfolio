// Particle hero data (DESIGN.md section 6, motion M1-M3): brain -> face -> stack logos.
// Pure functions shared by the WebGL scene (ParticleScene) and the 2D still face (StaticFace).
import { STACK_LOGO_PATHS } from './stack-logos';

export const STACKED_QUERY = '(max-width: 859px), (max-aspect-ratio: 6/5)';   // keep in sync with globals.css
export const LOW_POWER_QUERY = '(max-width: 859px), (pointer: coarse) and (max-width: 1279px)';

export type FacePt = { x: number; y: number; lum: number };
export type Pt = { x: number; y: number; z?: number; shade?: number };

// Seeded random so every load looks the same (stable morph).
export function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function loadImage(src: string) {
  return new Promise<HTMLImageElement>((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
}

// Sample the portrait: drop the light grey backdrop, keep x/y and luminance.
export function sampleFace(img: HTMLImageElement, step: number) {
  const W = img.naturalWidth, H = img.naturalHeight;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(img, 0, 0);
  const px = g.getImageData(0, 0, W, H).data, pts: FacePt[] = [];
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
    const i = ((y | 0) * W + (x | 0)) * 4, R = px[i], G = px[i + 1], B = px[i + 2];
    const mx = Math.max(R, G, B), mn = Math.min(R, G, B);
    if (mn > 185 && mx - mn < 16) continue;
    pts.push({ x: (x - W / 2) / H, y: -(y - H / 2) / H, lum: (0.3 * R + 0.59 * G + 0.11 * B) / 255 });
  }
  return pts;
}

// Procedural brain: two folded hemispheres (long axis front-to-back), cerebellum, stem.
export function brainPoints(n: number, rand: () => number) {
  const out: Required<Pt>[] = [];
  const fold = (x: number, y: number, z: number) => Math.sin(13 * y + 3 * Math.sin(9 * z)) * Math.sin(11 * z + 4 * Math.sin(7 * x));
  while (out.length < n) {
    const r = rand();
    let x = 0, y = 0, z = 0, shade = 0;
    if (r < 0.84) {
      const u = rand() * 2 - 1, th = rand() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
      const h = rand() < 0.5 ? -1 : 1;
      const f = fold(dx, dy, dz); shade = f;
      if (f < -0.15 && rand() > 0.22) continue;
      const k = 1 + 0.055 * f;
      x = h * 0.012 + dx * 0.2 * k + h * 0.17;
      y = dy * 0.33 * k + 0.06;
      z = dz * 0.48 * k;
      if (x * h < 0.012) x = h * (0.012 + Math.abs(dx) * 0.02);
      if (y < -0.12) y = -0.12 + (y + 0.12) * 0.45;
    } else if (r < 0.95) {
      const u = rand() * 2 - 1, th = rand() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      const dx = s * Math.cos(th), dy = u, dz = s * Math.sin(th);
      const k = 1 + 0.06 * Math.sin(dy * 40);
      shade = Math.sin(dy * 40);
      x = dx * 0.26 * k; y = -0.2 + dy * 0.1 * k; z = -0.3 + dz * 0.15 * k;
    } else if (r < 0.975) {
      const t = rand(), a = rand() * Math.PI * 2;
      x = Math.cos(a) * 0.05; y = -0.18 - t * 0.16; z = -0.1 + Math.sin(a) * 0.05 - t * 0.03;
    } else continue;
    const K = 0.84;
    out.push({ x: z * K, y: y * K + 0.04, z: x * K, shade });
  }
  return out;
}

// Logos drawn into an offscreen canvas in a 4x2 grid, then sampled.
export function stackPoints(step: number) {
  const cell = 128, cols = 4, rows = 2, pad = 30;
  const c = document.createElement('canvas'); c.width = cols * cell; c.height = rows * cell;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.fillStyle = '#fff';
  STACK_LOGO_PATHS.forEach((path, i) => {
    const s = (cell - pad * 2) / 24;
    g.save(); g.translate((i % cols) * cell + pad, Math.floor(i / cols) * cell + pad); g.scale(s, s);
    g.fill(new Path2D(path)); g.restore();
  });
  const px = g.getImageData(0, 0, c.width, c.height).data, pts: Pt[] = [];
  for (let y = 0; y < c.height; y += step) for (let x = 0; x < c.width; x += step) {
    if (px[((y | 0) * c.width + (x | 0)) * 4 + 3] > 120) pts.push({ x: (x - c.width / 2) / c.height * 0.62, y: -(y - c.height / 2) / c.height * 0.62 });
  }
  return pts;
}

// Stacked hero: fit the shape into the free band between the nav and the top of the hero copy.
export function stackedBand(w: number, h: number) {
  const NAV = 72, GAP = 16;
  let copyTop = h * 0.55;
  const copy = document.querySelector('.hero-copy');
  if (copy) { const sticky = copy.closest('.hero-sticky') || document.body; copyTop = copy.getBoundingClientRect().top - sticky.getBoundingClientRect().top; }
  const band = Math.max(120, copyTop - GAP - NAV);
  const size = Math.min(band, w * 0.8, 560);
  return { size, center: NAV + band / 2 };
}

export const VERT = `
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
export const FRAG = `
    uniform vec3 uColor; varying float vAlpha;
    void main(){
      float r = length(gl_PointCoord - .5);
      float a = smoothstep(.5, .32, r) * vAlpha;
      if (a < .01) discard;
      gl_FragColor = vec4(uColor, a);
    }`;
