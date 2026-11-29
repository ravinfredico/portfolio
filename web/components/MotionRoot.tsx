'use client';
/* Page motion (DESIGN.md section 5): smooth scroll (M13), hero entrance (M4), section reveals (M9),
   scroll progress for the particle morph (M1), cursor spotlight (M6). Static mode skips all of it. */
import { useEffect } from 'react';
import { finePointer, motionAllowed } from '@/lib/env';
import { heroProgress } from '@/lib/progress';
import { STACKED_QUERY } from '@/lib/particles';

declare global { interface Window { __appStarted?: boolean } }

export default function MotionRoot() {
  useEffect(() => {
    const root = document.documentElement;
    const motion = motionAllowed();
    root.classList.add(motion ? 'is-motion' : 'is-static');
    root.classList.toggle('js-anim', motion);   // the head script set it early; drop it in static mode
    window.__appStarted = true;
    if (!motion) return;

    let dispose = () => {};
    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      gsap.registerPlugin(ScrollTrigger);
      const cleanups: (() => void)[] = [];

      if (finePointer()) {
        const { default: Lenis } = await import('lenis');
        const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
        lenis.on('scroll', ScrollTrigger.update);
        const raf = (t: number) => lenis.raf(t * 1000);
        gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
        const onClick = (e: MouseEvent) => {
          const a = (e.target as Element).closest('a[href^="#"]'); if (!a) return;
          const id = a.getAttribute('href')!; if (id.length < 2) return;
          const el = document.querySelector(id) as HTMLElement | null; if (!el) return;
          e.preventDefault(); lenis.scrollTo(el, { offset: id === '#top' ? 0 : -68, duration: 1.1 });
        };
        document.addEventListener('click', onClick);
        cleanups.push(() => { document.removeEventListener('click', onClick); gsap.ticker.remove(raf); lenis.destroy(); });
      }

      gsap.to('[data-enter]', { opacity: 1, y: 0, duration: 0.7, ease: 'power4.out', stagger: 0.06, delay: 0.25 });
      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
        gsap.to(el, { opacity: 1, y: 0, duration: 0.6, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      });

      const stage = document.getElementById('stage');
      if (stage) ScrollTrigger.create({ trigger: stage, start: 'top top', end: 'bottom bottom', onUpdate: (s) => { heroProgress.value = s.progress; } });
      const hint = document.querySelector('.scroll-hint');
      if (stage && hint) ScrollTrigger.create({ trigger: stage, start: 'top top', end: '+=120', onLeave: () => gsap.to(hint, { opacity: 0, duration: 0.2 }), onEnterBack: () => gsap.to(hint, { opacity: 1, duration: 0.2 }) });

      if (finePointer() && !matchMedia(STACKED_QUERY).matches) {
        const spot = document.getElementById('spot')!;
        let mx = innerWidth / 2, my = innerHeight / 2, x = mx, y = my, on = false;
        const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; if (!on) { on = true; root.classList.add('has-pointer'); } };
        addEventListener('pointermove', move, { passive: true });
        const tick = (_t: number, dt: number) => {
          const k = 1 - Math.exp(-dt / 1000 * 8);
          x += (mx - x) * k; y += (my - y) * k;
          spot.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`;
          spot.style.backgroundPosition = `${-(x - 260)}px ${-(y - 260)}px`;
        };
        gsap.ticker.add(tick);
        cleanups.push(() => { removeEventListener('pointermove', move); gsap.ticker.remove(tick); });
      }

      const refresh = () => ScrollTrigger.refresh();
      if (document.readyState === 'complete') refresh(); else addEventListener('load', refresh, { once: true });
      dispose = () => { cleanups.forEach((f) => f()); ScrollTrigger.getAll().forEach((t) => t.kill()); };
    })();
    return () => dispose();
  }, []);
  return null;
}
