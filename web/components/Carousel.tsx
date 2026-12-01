'use client';
/* Projects carousel (M7). Drag or swipe tracks 1:1; release snaps on the drawer curve. A long drag or a quick
   flick advances. Trackpad swipes, arrow keys, chips and tapping a side screen work too. No arrow buttons. */
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { Project } from '@/lib/projects';
import { prefersReduced } from '@/lib/env';

function Media({ p }: { p: Project }) {
  if (!p.media) return <div className="ph">Screenshots coming soon</div>;
  if (p.media === 'video') return <video src="/media/agent-orchestra.mp4" poster="/media/agent-orchestra.webp" muted loop playsInline preload="none" aria-label="Agent Orchestra demo: the orchestrator plans a task and creates its own agents" />;
  const img = <img src={`/media/${p.media}.webp`} alt={`${p.t} screenshot`} width={1280} height={800} loading="lazy" decoding="async" />;
  return p.wip ? <><div className="wip">{img}</div><div className="wip-label"><strong>In progress</strong><span>Still being built</span></div></> : img;
}

export default function Carousel({ projects }: { projects: Project[] }) {
  const N = projects.length;
  const [i, setI] = useState(1);
  const track = useRef<HTMLDivElement>(null), pick = useRef<HTMLDivElement>(null);
  const slides = useRef<HTMLDivElement[]>([]), chips = useRef<HTMLButtonElement[]>([]);
  const drag = useRef<{ x0: number; x: number; t: number; v: number; w: number; moved: boolean; target: Element | null } | null>(null);
  const onScreen = useRef(false), iRef = useRef(i);
  iRef.current = i;

  const wrapD = (d: number) => { while (d > N / 2) d -= N; while (d < -N / 2) d += N; return d; };
  const layout = useCallback((pos: number) => {
    slides.current.forEach((el, k) => {
      const d = wrapD(k - pos), a = Math.abs(d), c = Math.min(a, 1);
      el.style.transform = `translateX(calc(-50% + ${d * 64}%)) scale(${1 - c * .2}) rotateY(${Math.max(-1, Math.min(1, -d)) * 16}deg)`;
      el.style.opacity = String(a <= 1 ? 1 : Math.max(0, 1 - (a - 1) * 2));
      el.style.zIndex = String(100 - Math.round(a * 10));
      el.style.setProperty('--dim', String(c * .55));
    });
  }, [N]); // eslint-disable-line react-hooks/exhaustive-deps

  const playActive = useCallback(() => {
    slides.current.forEach((el, k) => { const v = el.querySelector('video'); if (!v) return;
      if (k === iRef.current && onScreen.current && !prefersReduced()) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); });
  }, []);

  const go = useCallback((n: number) => setI(((n % N) + N) % N), [N]);

  useEffect(() => {
    layout(i);
    const c = chips.current[i], p = pick.current;
    if (c && p) p.scrollTo({ left: c.offsetLeft - p.clientWidth / 2 + c.offsetWidth / 2, behavior: prefersReduced() ? 'auto' : 'smooth' });
    if (track.current && slides.current[i]) track.current.style.height = slides.current[i].offsetHeight + 'px';
    playActive();
  }, [i, layout, playActive]);

  useEffect(() => {
    const t = track.current!;
    const ro = new ResizeObserver(() => { const s = slides.current[iRef.current]; if (s) t.style.height = s.offsetHeight + 'px'; });
    ro.observe(slides.current[0]);
    const io = new IntersectionObserver(([e]) => { onScreen.current = e.isIntersecting; playActive(); }, { threshold: .35 });
    io.observe(t);
    // trackpad two-finger swipe / shift+wheel: one project per gesture (needs a non-passive listener)
    let acc = 0, lock = 0;
    const wheel = (e: WheelEvent) => {
      const dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
      if (!dx) return;
      e.preventDefault();
      const now = performance.now(); if (now < lock) return;
      acc += dx;
      if (Math.abs(acc) > 60) { go(iRef.current + Math.sign(acc)); acc = 0; lock = now + 450; }
    };
    t.addEventListener('wheel', wheel, { passive: false });
    return () => { ro.disconnect(); io.disconnect(); t.removeEventListener('wheel', wheel); };
  }, [go, playActive]);

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    drag.current = { x0: e.clientX, x: e.clientX, t: performance.now(), v: 0, w: slides.current[0].offsetWidth * .64, moved: false, target: (e.target as Element).closest('.slide') };
    track.current!.setPointerCapture(e.pointerId);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    const now = performance.now(), dx = e.clientX - d.x0;
    d.v = (e.clientX - d.x) / Math.max(1, now - d.t); d.x = e.clientX; d.t = now;
    if (!d.moved && Math.abs(dx) > 4) { d.moved = true; track.current!.classList.add('dragging'); }
    if (d.moved) layout(iRef.current - dx / d.w);
  };
  const end = () => {
    const d = drag.current; if (!d) return;
    drag.current = null; track.current!.classList.remove('dragging');
    const dx = d.x - d.x0;
    if (!d.moved) { const k = slides.current.indexOf(d.target as HTMLDivElement); if (k >= 0 && k !== iRef.current) go(k); return; }
    const steps = Math.abs(dx) > d.w * .35 || Math.abs(d.v) > .45 ? Math.max(1, Math.round(Math.abs(dx) / d.w)) * -Math.sign(dx) : 0;
    if (steps) go(iRef.current + steps); else layout(iRef.current);
  };

  return (
    <>
      <div className="projects-head">
        <h2 id="projects-h" data-reveal>Projects</h2>
        <p className="projects-hint" data-reveal><span className="count" id="car-count" aria-live="polite">{i + 1} / {N}</span><span className="hint-text">Drag or swipe</span></p>
      </div>
      <div className="car" role="region" aria-roledescription="carousel" aria-label="Projects">
        <div className="car-track" id="car-track" ref={track} tabIndex={0} aria-label="Project screens. Use the left and right arrow keys to move."
          onKeyDown={(e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); } }}
          onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end}>
          {projects.map((p, k) => (
            <div className="slide" key={p.slug} data-slug={p.slug} aria-hidden={k !== i} ref={(el) => { if (el) slides.current[k] = el; }}
              style={{ opacity: Math.abs(wrapD(k - 1)) <= 1 ? 1 : 0 }}>
              <div className="screen">
                <div className="chrome"><div className="dots"><i /><i /><i /></div><div className="url">{p.url}</div><span className={`status ${p.st[1]}`}><i />{p.st[0]}</span></div>
                <div className="view"><Media p={p} /></div>
              </div>
            </div>
          ))}
        </div>
        <div className="pick" id="car-pick" ref={pick} role="tablist" aria-label="Choose a project">
          {projects.map((p, k) => (
            <button key={p.slug} role="tab" aria-controls={`pi-${p.slug}`} aria-current={k === i} aria-selected={k === i} onClick={() => go(k)} ref={(el) => { if (el) chips.current[k] = el; }}>{p.t}</button>
          ))}
        </div>
        <div className="car-info" id="car-info">
          {projects.map((p, k) => (
            <div className={`pinfo${k === i ? ' on' : ''}`} id={`pi-${p.slug}`} role="tabpanel" key={p.slug}>
              <div className="pi-a"><p className="pmeta">{p.meta}</p><h3>{p.t}</h3><p className="blurb">{p.blurb}</p></div>
              <div className="pi-b">
                <ul className="hl">{p.hl.map((x) => <li key={x}>{x}</li>)}</ul>
                <ul className="tags">{p.tags.map((x) => <li key={x}>{x}</li>)}</ul>
                <p className="plinks">
                  {p.cs && <Link className="cs-link" href={`/case/${p.slug}`}>Read the case study →</Link>}
                  {p.links.map(([l, u]) => u ? <a key={l} href={u} target="_blank" rel="noopener" data-umami-event="project-link" data-umami-event-project={p.slug} data-umami-event-link={l.replace(/\s*↗$/, '')}>{l}</a> : <span key={l}>{l}</span>)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
