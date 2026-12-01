'use client';
// Nav (M14): border and background appear after the hero starts scrolling; the current section is marked.
import { useEffect, useState } from 'react';
import { DownloadIcon, GitHubIcon, LinkedInIcon, LINKS } from './icons';

const SECTIONS = [['projects', 'Projects'], ['experience', 'Experience'], ['stack', 'Stack'], ['work', 'Work with me'], ['contact', 'Contact']] as const;

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState('');
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-45% 0px -50% 0px' });
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => { removeEventListener('scroll', onScroll); io.disconnect(); };
  }, []);
  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`} id="nav">
      <div className="wrap nav-in">
        <a className="brand" href="#top" aria-label="Ravin Fredico, back to top">Ravin Fredico</a>
        <nav aria-label="Sections">
          <ul className="nav-links">
            {SECTIONS.map(([id, label]) => <li key={id}><a href={`#${id}`} className={active === id ? 'is-active' : undefined}>{label}</a></li>)}
          </ul>
        </nav>
        <div className="nav-act">
          <a className="btn btn-sm btn-ghost btn-icon" href={LINKS.github} target="_blank" rel="noopener" aria-label="GitHub" data-umami-event="outbound" data-umami-event-to="github" data-umami-event-from="nav"><GitHubIcon /></a>
          <a className="btn btn-sm btn-ghost btn-icon btn-li-icon" href={LINKS.linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" data-umami-event="outbound" data-umami-event-to="linkedin" data-umami-event-from="nav"><LinkedInIcon /></a>
          <a className="btn btn-sm btn-ghost" href={LINKS.cv} download data-umami-event="cv-download" data-umami-event-from="nav"><DownloadIcon />CV</a>
        </div>
      </div>
    </header>
  );
}
