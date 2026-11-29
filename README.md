# Ravin Fredico portfolio

Personal portfolio for Ravin Fredico. **Phase 2: the production site** (`web/`, Next.js), approved
2026-11-29, deployed to a VPS with Docker (`deploy/`). The phase 1 HTML prototype stays in `prototype/` as the design
reference.

## What's here

| Path | What |
|---|---|
| `web/` | **The site**: Next.js 16 + React Three Fiber + GSAP + Motion + Tailwind. See `web/README.md` |
| `deploy/` | Docker Compose (app + Nginx), HTTPS steps, `update.sh`. See `deploy/README.md` |
| `prototype/dist/index.html` | The prototype page (42 KB: CSS inlined) + `assets/` (deferred `motion.<hash>.js` and `app.<hash>.js`, lazily loaded `three.min.js`, woff2 fonts) + `media/` |
| `prototype/src/` | Prototype source: `index.html`, `styles.css`, `app.js` (motion, carousel), `particles.js` (brain → face → stack), `projects.js` (project data), `icons.js` (generated) |
| `design/components/` | The component sheet (carousel, status lights, chips) built and approved before porting |
| `prototype/build.py` | Builds `dist/`: inlines CSS, bundles scripts into two hashed deferred files, writes fonts, copies three.js, media, share image, CV (if present) |
| `prototype/tools/make_cases.py` | Generates the case-study pages (AgentCX, Agent Orchestra, TEDD) from one template |
| `prototype/src/github.js` | GitHub snapshot (Ravin's own commits); phase 2 fetches it hourly from the GitHub API |
| `prototype/tools/prep_assets.py` | Regenerates `icons.js` (Simple Icons) and the self-hosted fonts |
| `PRODUCT.md` | Product record (Impeccable init) |
| `DESIGN.md` | Design tokens and the full motion spec |
| `docs/BRIEF.md` | Layout and information architecture (Impeccable shape) |
| `docs/CRITIQUE.md`, `docs/MOTION-REVIEW.md` | Review results and fixes |
| `docs/screenshots/` | Screenshots at 375 / 768 / 1440, hero morph states, reduced motion, and screen recordings |
| `design/directions/` | The design directions A–D that were compared |
| `scripts/shoot.mjs` | Playwright: screenshots and recordings |
| `scripts/responsive.js` | Playwright: overflow, errors and carousel check at 9 sizes (320–1920) |

## Run it

```bash
python3 prototype/build.py                             # build dist/
python3 -m http.server 8766 -d prototype/dist          # open http://127.0.0.1:8766
node scripts/shoot.mjs                                 # screenshots + recordings (server must be running)
```
Recordings come out as `.webm`; convert them with
`ffmpeg -i in.webm -c:v libx264 -pix_fmt yuv420p out.mp4`.

## Load speed

The first paint needs only the 42 KB HTML (CSS inlined) and two preloaded fonts. gsap, ScrollTrigger and Lenis
(`motion.<hash>.js`) and our scripts (`app.<hash>.js`) are `defer`red. three.js (594 KB) is never in the page:
`particles.js` fetches it once the page is up, and only on the WebGL path. The particle "gather" intro covers that
wait. Measured on a 390 px phone with 4x CPU throttling and ~1.6 Mbps (no gzip, so real hosting is faster):
LCP 1,080 → 408 ms, scripts ready 5.9 → 2.5 s; on 4G, scripts ready 1.76 → 0.77 s.

## Design skills used

Installed with `npx skills add` (not committed; see `skills-lock.json`): ui-ux-pro-max (directions),
impeccable (product record, brief, critique), taste-skill (art direction), emilkowalski/skill (motion spec
and review).

## Phase 2

Built in `web/` and deployed with `deploy/`. Remaining: domain + HTTPS, self-hosted analytics (Umami or
Plausible), Leadership photos, the "FOR RAVIN TO WRITE" text.

## Project media

Every card shows a real capture of the project running locally (`scripts/capture_projects.js`, then
`prototype/tools/make_media.py`). Notes:
- Agent Orchestra: a 12 s loop from its demo-mode video (scripted run, no model calls).
- Kasatria: the real Three.js engine. Its Google Sheet is private, so the capture uses fake sample rows,
  and the card says "Sample data".
- TEDD and IHSG: TEDD shows its sign-in screen (the inbox needs Google sign-in and the ML services);
  IHSG shows its dashboard before any pipeline run. Better captures need Ravin's own runs.
- AgentCX: no screenshot until Aivion agrees (it's a client platform).

## CV

The CV holds a phone number, so it is never committed. Put it at `prototype/assets/private/Ravin_Fredico_CV.pdf`
(gitignored); `build.py` copies it into `dist/` when present. Copy it to the VPS separately at deploy.

## GitHub panel

`src/github.js` is a snapshot of commits Ravin authored (from git history; AI-authored and portfolio commits are
excluded). Phase 2: a server route fetches the contribution calendar from the GitHub GraphQL API hourly with a
read-only token kept on the VPS. Turn on GitHub → Settings → Public profile → "Include private contributions" so
AgentCX work counts (numbers only).

## Phase 2 checklist from the research
- Self-hosted analytics (Umami or Plausible) on the VPS.
- Absolute `og:image` and canonical URL once the domain is known; sitemap.xml, robots.txt, 404 page.
- Load the 3D after first paint with the still face as the first image; Lighthouse 90+.
