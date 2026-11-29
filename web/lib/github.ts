// Shipping record data: the contribution calendar for the last year and the latest public commits.
// With GITHUB_TOKEN set (a read-only token kept on the VPS) the page fetches live data and revalidates hourly.
// Without it, or if GitHub fails, the 29 Nov 2026 snapshot is used.
import { SNAPSHOT } from './github-snapshot';

export type GitHubData = {
  days: Record<string, number>;
  feed: { repo: string; date: string; msg: string }[];
  snapshot: string;   // last day of the calendar (YYYY-MM-DD)
  total: number;
};

const USER = process.env.GITHUB_USER || 'ravinfredico';
const AUTHOR = process.env.GITHUB_AUTHOR_NAME || 'Ravin Fredico';
const SKIP_REPOS = (process.env.GITHUB_SKIP_REPOS || 'portfolio').split(',').map((s) => s.trim().toLowerCase());
const HOUR = 3600;

async function gh<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'User-Agent': 'portfolio-site', Accept: 'application/vnd.github+json', ...(init.headers || {}) },
    next: { revalidate: HOUR },
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  return res.json() as Promise<T>;
}

type CalendarResp = { data?: { user?: { contributionsCollection: { contributionCalendar: {
  totalContributions: number; weeks: { contributionDays: { date: string; contributionCount: number }[] }[] } } } } };
type PushEvent = { type: string; created_at: string; repo: { name: string }; payload: { commits?: { message: string; author: { name: string } }[] } };

export async function getGitHub(): Promise<GitHubData> {
  if (!process.env.GITHUB_TOKEN) return SNAPSHOT;
  try {
    const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
    const [cal, events] = await Promise.all([
      gh<CalendarResp>('https://api.github.com/graphql', { method: 'POST', body: JSON.stringify({ query, variables: { login: USER } }) }),
      gh<PushEvent[]>(`https://api.github.com/users/${USER}/events/public?per_page=100`).catch(() => [] as PushEvent[]),
    ]);
    const c = cal.data?.user?.contributionsCollection.contributionCalendar;
    if (!c) return SNAPSHOT;
    const days: Record<string, number> = {};
    let last = SNAPSHOT.snapshot;
    for (const w of c.weeks) for (const d of w.contributionDays) { if (d.contributionCount) days[d.date] = d.contributionCount; last = d.date; }
    // only Ravin's own commits, first line of the message, newest first
    const feed: GitHubData['feed'] = [];
    for (const e of events) {
      if (e.type !== 'PushEvent') continue;
      const repo = e.repo.name.split('/')[1];
      if (SKIP_REPOS.includes(repo.toLowerCase())) continue;
      for (const cm of [...(e.payload.commits || [])].reverse()) {
        if (cm.author.name !== AUTHOR) continue;
        const msg = cm.message.split('\n')[0];
        if (!feed.some((f) => f.msg === msg && f.repo === repo)) feed.push({ repo, date: e.created_at.slice(0, 10), msg });
      }
      if (feed.length >= 4) break;
    }
    return { days, feed: feed.length ? feed.slice(0, 4) : SNAPSHOT.feed, snapshot: last, total: c.totalContributions };
  } catch {
    return SNAPSHOT;
  }
}
