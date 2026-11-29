'use client';
// Still face: the same portrait sampling drawn once on a 2D canvas (reduced motion, no WebGL, or 3D failed).
import { useEffect, useRef } from 'react';
import { loadImage, sampleFace, STACKED_QUERY, stackedBand } from '@/lib/particles';

export default function StaticFace({ mobile }: { mobile: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    let img: HTMLImageElement | null = null;
    const draw = () => {
      if (!img) return;
      const step = mobile ? 1.4 : 1;
      const pts = sampleFace(img, step);
      const pr = Math.min(window.devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = w * pr; canvas.height = h * pr;
      const g = canvas.getContext('2d')!; g.setTransform(pr, 0, 0, pr, 0, 0); g.clearRect(0, 0, w, h);
      let size: number, cx: number, cy: number;
      if (!matchMedia(STACKED_QUERY).matches) { size = Math.min(h * 0.72, w * 0.42); cx = w * 0.72; cy = h * 0.5; }
      else { const b = stackedBand(w, h); size = b.size; cx = w / 2; cy = b.center; }
      const dot = size / img.naturalHeight * step;
      for (const p of pts) {
        g.fillStyle = `rgba(74,222,128,${0.14 + 0.86 * Math.pow(p.lum, 1.15)})`;
        g.beginPath(); g.arc(cx + p.x * size, cy - p.y * size, dot * (0.28 + 0.45 * p.lum), 0, 7); g.fill();
      }
    };
    loadImage('/portrait.jpg').then((i) => { img = i; draw(); });
    addEventListener('resize', draw);
    return () => removeEventListener('resize', draw);
  }, [mobile]);
  return <canvas id="static-face" ref={ref} aria-hidden="true" />;
}
