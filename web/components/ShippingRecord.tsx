// Shipping record: AgentCX numbers from the CV + the GitHub contribution calendar and latest public commits.
import type { GitHubData } from '@/lib/github';
import { GitHubIcon, LINKS } from './icons';
import ScrollToEnd from './ScrollToEnd';

const level = (n: number) => (n === 0 ? 0 : n < 6 ? 1 : n < 16 ? 2 : n < 31 ? 3 : 4);

export default function ShippingRecord({ gh }: { gh: GitHubData }) {
  const end = new Date(gh.snapshot + 'T00:00:00Z'), start = new Date(end);
  start.setUTCDate(start.getUTCDate() - 7 * 52 - end.getUTCDay());
  const cells: { k: string; n: number }[] = [];
  let sum = 0;
  for (const d = new Date(start); d <= end; d.setUTCDate(d.getUTCDate() + 1)) {
    const k = d.toISOString().slice(0, 10), n = gh.days[k] || 0; sum += n; cells.push({ k, n });
  }
  const total = (gh.total || sum).toLocaleString('en-US');
  const fmt = (date: string) => new Date(date + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  return (
    <section className="github section" id="github" aria-labelledby="gh-h">
      <div className="wrap">
        <h2 id="gh-h" data-reveal>Shipping record</h2>
        <div className="ghp">
          <div className="statcard" data-reveal>
            <p className="pmeta">AgentCX, Aivion Technologies, Jun–Aug 2026</p>
            <div className="big">473<small>of 556 commits on AgentCX</small></div>
            <p>Primary developer of a multi-tenant AI-agent platform, in seven weeks.</p>
            <div className="statrow"><div><b>~150</b><span>pull requests</span></div><div><b>1,657</b><span>automated tests</span></div><div><b>85%</b><span>of all commits</span></div></div>
          </div>
          <div className="heat" data-reveal>
            <div className="heat-head">
              <h3 id="gh-total">{total} contributions in the last year<span>, including private work</span></h3>
              <a className="btn btn-sm btn-ghost" href={LINKS.github} target="_blank" rel="noopener" data-umami-event="outbound" data-umami-event-to="github" data-umami-event-from="shipping-record"><GitHubIcon />github.com/ravinfredico</a>
            </div>
            <ScrollToEnd className="heat-scroll">
              {/* one compact HTML string: 365 cells as React elements would be sent twice (HTML + RSC payload) */}
              <div className="cal" id="gh-cal" role="img" aria-label={`Contribution calendar for the last 12 months: ${total} contributions`}
                dangerouslySetInnerHTML={{ __html: cells.map(({ k, n }) => n ? `<i data-l="${level(n)}" title="${n} contribution${n === 1 ? '' : 's'} on ${k}"></i>` : '<i></i>').join('') }} />
            </ScrollToEnd>
            <div className="legend" aria-hidden="true"><span>Less</span><i /><i /><i /><i /><i /><span>More</span></div>
            <p className="feed-label">Latest public commits</p>
            <ul className="feed" id="gh-feed">
              {gh.feed.map((f) => (
                <li key={f.repo + f.msg}><time dateTime={f.date}>{fmt(f.date)}</time><span className="msg" title={f.msg}>{f.msg}</span><span className="repo">{f.repo}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
