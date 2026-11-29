# Handover: Ravin Fredico portfolio

Last updated 2026-11-29. Read this first, then `README.md`, `DESIGN.md`, `PRODUCT.md` and `docs/CRITIQUE.md`.

## Where things are
| What | Where |
|---|---|
| Repo | `ravinfredico/portfolio`, branch `main` (public) |
| Live prototype (private artifact) | https://claude.ai/artifact/4g4845VCv8tsAYmxYyZbct |
| Component sheet (private artifact) | https://claude.ai/artifact/HFtvw6p51yJvhqGP8yTm5K |
| Prototype source | `prototype/src/` (index.html, styles.css, app.js, particles.js, projects.js, github.js, icons.js, case/) |
| **Site (phase 2)** | `web/` (see `web/README.md`); deploy with `deploy/` (see `deploy/README.md`) |
| Build (prototype) | `python3 prototype/build.py` → `prototype/dist/` (42 KB index + `assets/` scripts and fonts + case pages + media + og.png) |
| Component sheet source | `design/components/src.html` → `index.html` (icons inlined) |
| Checks | `node scripts/responsive.js` (9 sizes; prototype on :8766, or `BASE=http://127.0.0.1:3000/` for `web/`), `node scripts/shoot.mjs` |
| Design references | `design/references/` (Mobbin screenshots, gitignored) |

## Phase
**Phase 2 approved 2026-11-29 and built**: `web/` (Next.js 16 App Router, React 19, TypeScript, Tailwind 4, React
Three Fiber, GSAP + ScrollTrigger, Lenis, Motion) and `deploy/` (Docker Compose: app + Nginx). It is a faithful port
of the prototype: checked at 9 sizes against prototype screenshots, and run as the full Docker stack locally.
Ravin deploys on his VPS (Docker installed) with `deploy/README.md`. No domain yet: SITE_URL is the VPS IP.
The prototype (`prototype/`, artifacts) stays as the design reference; new UI is still built on the component sheet
first, then in `web/`.

## What's built (direction D: near-black, green #4ADE80, Space Grotesk + Inter + JetBrains Mono for data)
- Hero: particle brain → Ravin's face (flat, no tilt, by request) → 8 stack logos on scroll. Static face under
  reduced motion / no WebGL. Role line "Computer Science (AI) graduate, Taylor's University".
- Projects carousel: drag/swipe/trackpad/keys/chips, no arrow buttons. Real screenshots; Agent Orchestra demo loop.
  Status lights. Komando'45 shown "In progress" with no live link. Strongest first.
- Shipping record: AgentCX card (CV numbers) + 810-contribution calendar (private included, snapshot from Ravin's
  public GitHub calendar) + latest public commits. Open layout, no cards.
- Case studies: `case/agentcx`, `case/agent-orchestra`, `case/tedd` (from `prototype/tools/make_cases.py`).
- Experience, Tech stack (moving logo rows), Leadership (moving photo strip, frames blank), Work with me
  (detail rows with small diagrams), Contact (copy email, LinkedIn blue, GitHub, Download CV).

- Load speed (2026-11-29): page split into a small HTML file + deferred hashed scripts; three.js loads only after the
  page is up. Publishing the prototype artifact now needs the `files` map: `assets/*` (both hashed scripts, three.min.js,
  fonts) and `case/*.html`; media and og.png are already on the artifact.
- Responsive hero (2026-11-29): on stacked layouts the shape is fitted into the free band between the nav and the hero
  copy (`stackedBand` in particles.js), so it never sits under the nav on short phones or leaves a hole on tablets.
  Phone "Work with me" rows are compact (small diagram, arrow beside it).

## Rules Ravin set (keep them)
- CV is the only source for facts. Never invent or embellish. Mark gaps; ask him.
- Build every new component on the component sheet artifact first, then port into the code.
- Use the design skills (ui-ux-pro-max, impeccable, taste, emil/animate, humanizer for copy).
- No middle-dot "·" separators. LinkedIn button once, in LinkedIn blue. Keep "Download CV".
- The CV PDF (has his phone number) is never committed: `prototype/assets/private/Ravin_Fredico_CV.pdf` (gitignored).
  The original upload may be gone in a new session; ask Ravin for it.
- Commit as Ravin, push to `main`. Check at 320–1920 px before calling UI done.

## Waiting on Ravin
0. Deploy on the VPS (`deploy/README.md`), then a domain for HTTPS; optional GITHUB_TOKEN for the live calendar.
1. Leadership photos (4–6, OK to show publicly) for the blank frames: `web/public/leadership/` + `PHOTOS` in
   `web/components/PhotoStrip.tsx`. Kept visible as blank frames for launch (Ravin's choice).
2. TEDD inbox and IHSG dashboard screenshots; AgentCX screenshots only if Aivion agrees (the company repo is off
   limits from this session).
3. Text for the amber "FOR RAVIN TO WRITE" boxes on the case pages (what he'd do differently; his part in TEDD).
4. Amber "FOR RAVIN TO WRITE" boxes stay visible at launch (Ravin's choice) until he sends the text.

## Phase 2 notes (done unless marked)
- GitHub calendar: `lib/github.ts`, GraphQL `contributionsCollection` + public push events, hourly revalidate; token
  optional (snapshot fallback). Done.
- Sitemap, robots, 404, canonical, og:image from SITE_URL: done (absolute once SITE_URL is the domain).
- 3D after first paint, reduced-motion still face, mobile particle budget: done.
- TODO: analytics (Umami or Plausible, self-hosted), HTTPS when the domain exists.
