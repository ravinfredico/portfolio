# Handover: Ravin Fredico portfolio

Last updated 2026-11-29. Read this first, then `README.md`, `DESIGN.md`, `PRODUCT.md` and `docs/CRITIQUE.md`.

## Where things are
| What | Where |
|---|---|
| Repo | `ravinfredico/portfolio`, branch `main` (public) |
| Live prototype (private artifact) | https://claude.ai/artifact/4g4845VCv8tsAYmxYyZbct |
| Component sheet (private artifact) | https://claude.ai/artifact/HFtvw6p51yJvhqGP8yTm5K |
| Prototype source | `prototype/src/` (index.html, styles.css, app.js, particles.js, projects.js, github.js, icons.js, case/) |
| Build | `python3 prototype/build.py` → `prototype/dist/` (42 KB index + `assets/` scripts and fonts + case pages + media + og.png) |
| Component sheet source | `design/components/src.html` → `index.html` (icons inlined) |
| Checks | `node scripts/responsive.js` (9 sizes; serve `prototype/dist` on :8766 first), `node scripts/shoot.mjs` |
| Design references | `design/references/` (Mobbin screenshots, gitignored) |

## Phase
Phase 1 (HTML prototype) is nearly done. **Phase 2 (Next.js App Router + React + TypeScript, React Three Fiber,
GSAP + Motion, Tailwind, self-hosted on a VPS with Docker or Node + Nginx) starts only when Ravin says "approved".**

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
1. Leadership photos (4–6, OK to show publicly) for the blank frames.
2. TEDD inbox and IHSG dashboard screenshots; AgentCX screenshots only if Aivion agrees (the company repo is off
   limits from this session).
3. Text for the amber "FOR RAVIN TO WRITE" boxes on the case pages (what he'd do differently; his part in TEDD).
4. "Approved" to start phase 2.

## Phase 2 notes
- GitHub calendar: server route, GitHub GraphQL `contributionsCollection`, read-only token on the VPS, hourly revalidate.
- Analytics: self-hosted Umami or Plausible. Absolute og:image + canonical once the domain exists; sitemap, robots, 404.
- Load the 3D after first paint (still face first); Lighthouse 90+. Keep reduced-motion and mobile particle budget.
