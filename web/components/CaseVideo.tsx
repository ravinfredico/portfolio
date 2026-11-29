'use client';
// Case pages: play the demo loop only when visible and motion is allowed.
import { useEffect, useRef } from 'react';
import { prefersReduced } from '@/lib/env';
export default function CaseVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (prefersReduced()) return;
    const v = ref.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.35 });
    io.observe(v); return () => io.disconnect();
  }, []);
  return <video ref={ref} src="/media/agent-orchestra.mp4" poster="/media/agent-orchestra.webp" muted loop playsInline preload="metadata" aria-label="Agent Orchestra demo" />;
}
