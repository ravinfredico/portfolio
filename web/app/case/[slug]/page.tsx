import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CASES, getCase, type FlowBox } from '@/lib/cases';
import CaseVideo from '@/components/CaseVideo';

export const dynamicParams = false;
export const generateStaticParams = () => CASES.map((c) => ({ slug: c.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = getCase((await params).slug);
  if (!c) return {};
  return { title: `${c.title} case study`, description: c.lead, alternates: { canonical: `/case/${c.slug}` },
    openGraph: { title: `${c.title} case study, Ravin Fredico`, description: c.lead, url: `/case/${c.slug}`, images: [{ url: '/og.png', width: 1200, height: 630 }] } };
}

const TONE = { plain: ['#2A352D', '#131915', '#E6ECE7'], accent: ['#4ADE80', '#0f2418', '#E6ECE7'], warn: ['#E9B44C', '#1f1a0e', '#E9B44C'] } as const;

function Box({ b }: { b: FlowBox }) {
  const [stroke, fill, ink] = TONE[b.tone];
  const ty = b.y + b.h / 2 - 8 * b.sub.length + 5;
  return (
    <>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="12" fill={fill} stroke={stroke} />
      <text x={b.x + b.w / 2} y={ty} textAnchor="middle" fontWeight="600" fill={ink}>{b.title}</text>
      {b.sub.map((s, k) => <text key={s} x={b.x + b.w / 2} y={ty + 18 * (k + 1)} textAnchor="middle" fill="#97A29A" fontSize="11.5">{s}</text>)}
    </>
  );
}

const PhBox = ({ children }: { children: React.ReactNode }) => <div className="ph-box"><b>FOR RAVIN TO WRITE</b><p>{children}</p></div>;

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  const c = getCase((await params).slug);
  if (!c) notFound();
  return (
    <div className="case-page">
      <a className="skip" href="#main">Skip to content</a>
      <header className="nav is-scrolled"><div className="wrap nav-in"><Link className="brand" href="/#projects">← Ravin Fredico</Link>
        <Link className="btn btn-sm btn-ghost" href="/#contact">Contact</Link></div></header>
      <main id="main" className="wrap case-main">
        <article className="cs">
          <div className="cs-hero">
            <div>
              <p className="pmeta">{c.meta}</p>
              <h1 className="cs-title">{c.title}</h1>
              <p className="cs-lead">{c.lead}</p>
              <dl className="cs-meta">{c.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
              {c.links.length > 0 && <p className="plinks">{c.links.map(([l, u]) => <a key={u} href={u} target="_blank" rel="noopener">{l} ↗</a>)}</p>}
            </div>
            <div className="screen">
              <div className="chrome"><div className="dots"><i /><i /><i /></div><div className="url">{c.url}</div><span className={`status ${c.status[1]}`}><i />{c.status[0]}</span></div>
              <div className="view">
                {!c.media ? <div className="ph">Screenshot coming once Aivion approves</div>
                  : c.media === 'video' ? <CaseVideo />
                  : <img src={`/media/${c.media}.webp`} alt={`${c.title} screenshot`} width={1280} height={800} />}
              </div>
            </div>
          </div>
          <div className="cs-body">
            <h2>The problem</h2><div className="txt"><p>{c.problem}</p></div>
            <h2>How it works</h2>
            <div className="txt flow">
              <svg viewBox="0 0 760 232" role="img" aria-label={c.flow.label}>
                <defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#4ADE80" /></marker></defs>
                <g fontFamily="Inter,system-ui" fontSize="13">
                  {c.flow.boxes.map((b, k) => 'note' in b
                    ? <text key={k} x={b.x} y={b.y} textAnchor="middle" fill="#808C84" fontSize="12">{b.text}</text>
                    : <Box key={k} b={b} />)}
                </g>
                <g stroke="#4ADE80" strokeWidth="1.6" fill="none" markerEnd="url(#ar)">{c.flow.paths.map((d) => <path key={d} d={d} />)}</g>
              </svg>
            </div>
            {c.role_box && <><h2>My part</h2><PhBox>Which parts of TEDD were yours (models, API, client, data)? The repo shows 7 commits by you; I won&apos;t guess the rest.</PhBox></>}
            <h2>What was built</h2><div className="txt"><ul>{c.built.map((b) => <li key={b}>{b}</li>)}</ul></div>
            <h2>Results</h2><div className="nums">{c.nums.map(([a, b]) => <div key={b}><b>{a}</b><span>{b}</span></div>)}</div>
            {c.decisions.length > 0 && <><h2>Decisions</h2><div className="txt"><ul>{c.decisions.map((d) => <li key={d}>{d}</li>)}</ul></div></>}
            <h2>What I&apos;d do differently</h2><PhBox>One or two honest sentences. Recruiters read this part closely, so it should be yours.</PhBox>
          </div>
        </article>
        <p className="case-back"><Link className="btn btn-ghost" href="/#projects">← All projects</Link></p>
      </main>
    </div>
  );
}
