'use client';
/* Particle hero in React Three Fiber (motion M1-M3). One THREE.Points draw call; every particle has three
   targets and the vertex shader mixes them from the scroll progress uP. The face state is flat and front-facing
   (no tilt, by request). This file (and three.js) is loaded only after the first paint, from Stage. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { brainPoints, FRAG, loadImage, rng, sampleFace, STACKED_QUERY, stackedBand, stackPoints, VERT } from '@/lib/particles';
import { heroProgress } from '@/lib/progress';

type Built = { geo: THREE.BufferGeometry; imgH: number; step: number };

function build(img: HTMLImageElement, mobile: boolean): Built {
  const step = mobile ? 1.6 : 1;
  const face = sampleFace(img, step);
  const n = face.length, rand = rng(7);
  // brain -> face: pair by height so the morph reads as a reshaping, not noise
  const brain = brainPoints(n, rand);
  const byY = (a: { x: number; y: number }, b: { x: number; y: number }) => b.y - a.y || a.x - b.x;
  const fIdx = face.map((_, i) => i).sort((a, b) => byY(face[a], face[b]));
  brain.sort(byY);
  // face -> stack: random pairing (a scatter)
  const stack = stackPoints(mobile ? 2.2 : 1.5);
  const order = face.map((_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = (rand() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }

  const A = (k: number) => new Float32Array(n * k);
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
    else { const a = rand() * Math.PI * 2, r = .5 + rand() * .45; aStack.set([Math.cos(a) * r * 1.3, Math.sin(a) * r * .8, (rand() - .5) * .4], i * 3); aDust[i] = 1; }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  ([['aBrain', aBrain, 3], ['aFace', aFace, 3], ['aStack', aStack, 3], ['aLum', aLum, 1], ['aRand', aRand, 1], ['aShade', aShade, 1], ['aDust', aDust, 1]] as const)
    .forEach(([k, v, s]) => geo.setAttribute(k, new THREE.BufferAttribute(v, s)));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
  return { geo, imgH: img.naturalHeight, step };
}

function Points({ built, onReady }: { built: Built; onReady: () => void }) {
  const { size, viewport, gl } = useThree();
  const uniforms = useMemo(() => ({
    uP: { value: 0 }, uTime: { value: 0 }, uIntro: { value: 0 }, uRot: { value: -0.5 },
    uScale: { value: 2.6 }, uPx: { value: 2.4 }, uPR: { value: 1 }, uOffset: { value: new THREE.Vector3() },
    uStackOff: { value: new THREE.Vector3() }, uStackK: { value: 1 }, uColor: { value: new THREE.Vector3(74 / 255, 222 / 255, 128 / 255) },   // raw sRGB #4ADE80 (THREE.Color would convert to linear and darken it)
  }), []);
  const material = useMemo(() => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false, depthTest: false }), [uniforms]);
  useEffect(() => () => material.dispose(), [material]);
  const st = useRef({ cur: 0, t0: -1 });

  // layout: side-by-side hero keeps the shape in the right ~45%; stacked hero fits it between nav and copy
  useEffect(() => {
    const w = size.width, h = size.height, pr = Math.min(window.devicePixelRatio || 1, 2);
    const visH = 2 * 6 * Math.tan((35 / 2) * Math.PI / 180), visW = visH * (w / h);
    const side = !matchMedia(STACKED_QUERY).matches;
    let scale: number, ox: number, oy: number, stackK = 0.72;
    if (side) { scale = Math.min(visH * 0.72, visW * (w < 1200 ? 0.34 : 0.42)); ox = visW * (w < 1200 ? 0.28 : 0.24); oy = -visH * 0.01; }
    else { const b = stackedBand(w, h); scale = b.size / h * visH; ox = 0; oy = (h / 2 - b.center) / h * visH; stackK = Math.min(1.15, Math.max(0.72, w * 0.8 / (1.24 * b.size))); }
    uniforms.uScale.value = scale; uniforms.uOffset.value.set(ox, oy, 0);
    if (side) { uniforms.uStackK.value = 0.9; uniforms.uStackOff.value.set(-0.04, 0, 0); }
    else { uniforms.uStackK.value = stackK; uniforms.uStackOff.value.set(0, 0, 0); }
    uniforms.uPR.value = pr;
    uniforms.uPx.value = (scale / visH) * h / built.imgH * built.step * 1.05;   // dot diameter ~ sample spacing
  }, [size.width, size.height, viewport, built, uniforms, gl]);

  useEffect(() => { onReady(); }, [onReady]);

  useFrame((state, delta) => {
    const s = st.current;
    if (s.t0 < 0) s.t0 = state.clock.elapsedTime;
    const t = state.clock.elapsedTime - s.t0;
    const intro = Math.min(1, t / 1.6);                                  // 1.6 s gather on load
    const dt = Math.min(0.1, delta);
    s.cur += (heroProgress.value - s.cur) * (1 - Math.exp(-dt * 5));    // ~0.6 s smoothing
    uniforms.uP.value = s.cur; uniforms.uTime.value = t;
    uniforms.uIntro.value = 1 - Math.pow(1 - intro, 3);
    uniforms.uRot.value = -0.55 + Math.sin(t * 0.25) * 0.45;            // M2 idle turn, brain only
  });

  return (
    <points geometry={built.geo} material={material} frustumCulled={false} />
  );
}

export default function ParticleScene({ mobile, onFail, onReady }: { mobile: boolean; onFail: () => void; onReady: () => void }) {
  const [built, setBuilt] = useState<Built | null>(null);
  const [active, setActive] = useState(true);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    loadImage('/portrait.jpg').then((img) => { if (live) setBuilt(build(img, mobile)); }).catch(onFail);
    return () => { live = false; };
  }, [mobile, onFail]);

  // render only while the stage is on screen and the tab is visible
  useEffect(() => {
    const stage = document.getElementById('stage');
    let onScreen = true;
    const sync = () => setActive(onScreen && !document.hidden);
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; sync(); });
    if (stage) io.observe(stage);
    document.addEventListener('visibilitychange', sync);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, []);

  if (!built) return null;
  return (
    <div ref={wrap} className="r3f" aria-hidden="true">
      <Canvas
        frameloop={active ? 'always' : 'never'}
        dpr={[1, 2]}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 35, near: 0.1, far: 100, position: [0, 0, 6] }}
        onCreated={({ gl }) => { if (!gl.getContext()) onFail(); }}
      >
        <Points built={built} onReady={onReady} />
      </Canvas>
    </div>
  );
}
