// Tech stack rows (M10): one marquee row per group; the loop copies are hidden from assistive tech.
// Logos come from public/stack-sprite.svg (scripts/make-sprite.mjs), one cached file instead of inline paths.
import { ICONS } from '@/lib/icons';

const ROWS: [string, string[], number][] = [
  ['AI & ML', ['pytorch', 'huggingface', 'scikitlearn', 'tensorflow', 'googlegemini', 'openai'], 52],
  ['Languages', ['python', 'php', 'typescript', 'javascript', 'openjdk', 'cplusplus', 'mysql'], 60],
  ['Frameworks', ['laravel', 'nodedotjs', 'react', 'nextdotjs', 'flask', 'tailwindcss'], 56],
  ['Tools', ['git', 'github', 'claude', 'figma', 'supabase', 'auth0'], 50],
];
// brands that are black by design get light ink so they show on the dark ground
const lum = (h: string) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255)
  .map((v) => (v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)).reduce((a, v, k) => a + v * [.2126, .7152, .0722][k], 0);

function Tiles({ list, hide, copy }: { list: string[]; hide?: boolean; copy: number }) {
  return <>{list.map((sl) => {
    const ic = ICONS[sl]; const c = lum(ic.hex) < .08 ? '#E6ECE7' : ic.hex;
    return (
      <span className="tile" style={{ '--c': c } as React.CSSProperties} aria-hidden={hide || undefined} key={sl + copy}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><use href={`/stack-sprite.svg#i-${sl}`} /></svg>{ic.name}
      </span>
    );
  })}</>;
}

export default function StackRows() {
  return (
    <div className="stack-rows" id="stack-rows" data-reveal>
      {ROWS.map(([g, list, d], k) => (
        <div className="srow" key={g}>
          <h3>{g}</h3>
          <div className={`mq${k % 2 ? ' rev' : ''}`} style={{ '--dur': `${d}s` } as React.CSSProperties}>
            <div className="mq-track"><Tiles list={list} copy={0} /><Tiles list={list} hide copy={1} /><Tiles list={list} hide copy={2} /><Tiles list={list} hide copy={3} /></div>
          </div>
        </div>
      ))}
    </div>
  );
}
