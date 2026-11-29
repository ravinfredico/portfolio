'use client';
// Text decode on the name (M5): letters cycle and resolve left to right on load, and on hover (desktop).
import { useEffect, useRef } from 'react';
import { finePointer, motionAllowed } from '@/lib/env';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_';

export default function HeroName({ name }: { name: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!motionAllowed()) return;
    const el = ref.current!;
    // one fixed-width span per letter: no line shift while decoding; a real space lets the name wrap
    el.innerHTML = [...name].map((c) => (c === ' ' ? ' ' : `<span class="ch" aria-hidden="true">${c}</span>`)).join('');
    const spans = [...el.children] as HTMLElement[];
    let k = 0;
    const slots = [...name].map((c) => (c === ' ' ? null : spans[k++]));
    let busy = false, raf = 0;
    const fix = () => spans.forEach((sp) => { sp.style.width = ''; sp.style.width = sp.getBoundingClientRect().width + 'px'; });
    const decode = (duration: number) => {
      if (busy) return; busy = true;
      const start = performance.now(); let last = 0;
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / duration);
        if (now - last > 28 || p === 1) {
          last = now;
          const solved = Math.floor(p * name.length * 1.15);
          slots.forEach((s, i) => { if (s) s.textContent = i < solved ? name[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0]; });
        }
        if (p < 1) raf = requestAnimationFrame(tick);
        else { slots.forEach((s, i) => { if (s) s.textContent = name[i]; }); busy = false; }
      };
      raf = requestAnimationFrame(tick);
    };
    document.fonts.ready.then(() => { fix(); decode(900); });
    const hover = () => decode(600);
    if (finePointer()) el.addEventListener('mouseenter', hover);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('mouseenter', hover); };
  }, [name]);
  return <h1 id="hero-name" className="display" ref={ref} aria-label={name}>{name}</h1>;
}
