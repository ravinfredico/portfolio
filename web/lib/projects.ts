// Project data for the carousel. Every fact comes from Ravin's CV or the project README.
export type Project = {
  slug: string; t: string; meta: string; url: string;
  st: [label: string, cls: string];
  media: string | null;          // 'video' = Agent Orchestra demo loop; null = no screenshot yet
  wip?: boolean; cs?: boolean;   // cs: has a case-study page
  blurb: string; hl: string[]; tags: string[];
  links: [label: string, url?: string][];
};

export const PROJECTS: Project[] = [
  { slug: 'agentcx', cs: true, t: 'AgentCX', meta: 'Aivion Technologies, Jun–Aug 2026', url: 'agentcx / client platform', st: ['Private', ''], media: null,
    blurb: 'Multi-tenant AI-agent customer operations platform: CRM, customer data platform, an omnichannel inbox and a bulk file loader. Now in client UAT.',
    hl: ['Identity-resolution graph with merge audit', 'AND/OR segment builder: 22 fields, 18 operators', 'Bulk loader re-imports the client\'s real 1,687-row file with zero duplicates'],
    tags: ['PHP 8.3', 'Laravel', 'MySQL', 'OpenRouter'], links: [['Private (company)']] },
  { slug: 'agent-orchestra', cs: true, t: 'Agent Orchestra', meta: 'Personal project', url: 'agent-orchestra / demo mode', st: ['Demo', 'st-demo'], media: 'video',
    blurb: 'Give it any task: an orchestrator agent plans it, creates its own specialist agents, and keeps looping until an independent checker verifies every piece.',
    hl: ['Writes each worker\'s prompt and picks its tools', 'Worker → checker → retry, then replan', 'Outward actions always wait for approval'],
    tags: ['Python', 'Claude Agent SDK', 'FastAPI', 'React'], links: [['Code ↗', 'https://github.com/ravinfredico/agent-orchestra']] },
  { slug: 'scribe-and-critic', t: 'Scribe & Critic', meta: 'Jun–Jul 2026', url: 'scribe-and-critic / localhost', st: ['Private', ''], media: 'scribe-and-critic',
    blurb: 'Live meeting assistant. Transcribes mixed Mandarin–English meetings in real time, keeps rolling minutes, and runs a critic agent that fact-checks claims.',
    hl: ['Zero-dependency Node.js server', 'Off-main-thread audio capture (AudioWorklet)', 'Failed clips become retry-able segments'],
    tags: ['Node.js', 'Gemini API', 'Web Audio'], links: [['Code ↗', 'https://github.com/ravinfredico/scribe-and-critic']] },
  { slug: 'kasatria', t: 'Kasatria', meta: 'Three.js', url: 'ravinfredico.github.io/kasatria', st: ['Sample data', ''], media: 'kasatria',
    blurb: '3D data visualisation with Three.js. Rows from a Google Sheet become cards you can arrange as a table, sphere, helix, grid or pyramid.',
    hl: ['Five layouts with animated transitions', 'Google Sheets API with OAuth sign-in'],
    tags: ['Three.js', 'JavaScript', 'Google Sheets API'], links: [['Live ↗', 'https://ravinfredico.github.io/kasatria'], ['Code ↗', 'https://github.com/ravinfredico/kasatria']] },
  { slug: 'jklkredit', t: 'Berkas Kredit JKL', meta: 'Coding test, 2025 past paper', url: 'berkas-kredit-jkl / localhost', st: ['Private', ''], media: 'jklkredit',
    blurb: 'A vehicle-credit application workflow, from draft to disbursement, built for a BCA Finance PDP Technology coding-test question.',
    hl: ['Role, ownership and maker-checker rules', 'Optimistic locking stops double approvals', '33 workflow tests'],
    tags: ['PHP 8', 'PDO', 'MySQL'], links: [['Code ↗', 'https://github.com/ravinfredico/jklkredit']] },
  { slug: 'komando-45-web', t: 'Komando\'45 website', meta: 'Komando\'45 student society', url: 'komando45.com', st: ['In progress', 'st-progress'], media: 'komando-45-web', wip: true,
    blurb: 'The society\'s new website in Next.js 16 and React 19, with GSAP scroll animations. Still being built.',
    hl: ['Next.js App Router', 'GSAP ScrollTrigger animations'],
    tags: ['Next.js', 'React', 'GSAP', 'Tailwind CSS'], links: [['Code ↗', 'https://github.com/ravinfredico/Komando-45-Web']] },
  { slug: 'tedd', cs: true, t: 'TEDD', meta: 'Final-year capstone (team), Dec 2025–Apr 2026', url: 'tedd / email dangers detector', st: ['Private', ''], media: 'tedd',
    blurb: 'A hybrid phishing detector that fuses a fine-tuned BERT text model with XGBoost over URL features, reaching ~80% accuracy on 60,000+ emails.',
    hl: ['Per-email threat score', 'Plain-language reasons anyone can act on'],
    tags: ['PyTorch', 'BERT', 'XGBoost', 'Hugging Face'], links: [['Code ↗', 'https://github.com/rraif/TEDD-capstone']] },
  { slug: 'ihsg-smart-system', t: 'IHSG Smart System', meta: 'Personal project', url: 'ihsg-analyzer / dashboard', st: ['Private', ''], media: 'ihsg-smart-system',
    blurb: 'Analysis and signal system for the Indonesian Stock Exchange. It produces watchlists, signals and briefings; it never places trades.',
    hl: ['Six-gate signal pipeline', 'LLM news sentiment from Indonesian outlets', 'Backtests over five years with IDX fees'],
    tags: ['Python', 'FastAPI', 'React', 'TypeScript'], links: [['Private repo']] },
  { slug: 'signify', t: 'Signify', meta: 'Nov 2025–Jan 2026', url: 'signify / mobile', st: ['Private', ''], media: 'signify',
    blurb: 'AI and XR sign-language learning platform. Designed the end-to-end journey across 30+ high-fidelity screens, and scaffolded the React front-end.',
    hl: ['30+ high-fidelity screens', '10+ interactive learning modules'],
    tags: ['Figma', 'React', 'TypeScript'], links: [['Code ↗', 'https://github.com/ravinfredico/react-Signify']] },
];

// Demo links that depend on the server: the Agent Orchestra replay is always deployed with the site
// (deploy/docker-compose.yml); the Scribe & Critic demo only when SCRIBE_DEMO_URL is set.
export function withDemos(list: Project[]): Project[] {
  const replay = process.env.ORCHESTRA_REPLAY_URL ?? '/orchestra/';
  const scribe = process.env.SCRIBE_DEMO_URL || '';
  return list.map((p) => {
    if (p.slug === 'agent-orchestra' && replay) return { ...p, links: [['Watch the replay ↗', replay], ...p.links] };
    if (p.slug === 'scribe-and-critic' && scribe) return { ...p, st: ['Demo', 'st-demo'], links: [['Live demo ↗', scribe], ...p.links] };
    return p;
  });
}
