# Handover: Ravin Fredico portfolio

Last updated 2026-12-01. Read this first, then `README.md`, `DESIGN.md`, `PRODUCT.md` and `docs/CRITIQUE.md`.

## Where things are
| What | Where |
|---|---|
| Repo | `ravinfredico/portfolio`, branch `main` (public) |
| **Live site** | https://ravinfredico.dev (+ www), Tencent Lighthouse Singapore, `43.156.152.3`, stack in `~/portfolio/deploy` |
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
**Live since 2026-12-01** at https://ravinfredico.dev (see "Live server" below). SITE_URL is the domain.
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

## Live server (deployed 2026-12-01)
- Tencent Cloud Lighthouse, Singapore, 2 vCPU / 2 GB, Ubuntu 24.04, public IP `43.156.152.3`. Domain ravinfredico.dev
  at name.com: A records `@` and `www` → the IP. Caddy got Let's Encrypt certs for both names (auto-renew).
- Log in: `ssh ubuntu@43.156.152.3` with Ravin's laptop key (ed25519). Password logins are OFF (setup-server.sh).
- Running: `web` (healthy), `orchestra`, `caddy`. Scribe is off (no Gemini key yet). No GITHUB_TOKEN yet (snapshot calendar).
- Not in git, server only: `deploy/.env` (domain settings) and `deploy/private/Ravin_Fredico_CV.pdf` (CV uploaded, served).
- Update after new commits: `ssh ubuntu@43.156.152.3 "cd ~/portfolio/deploy && ./update.sh"`.
- Gotchas found during deploy: the Lighthouse **console** firewall is separate from ufw and must allow TCP 22/80/443
  and UDP 443 (443 was missing at first: HTTPS timed out while certs still issued over port 80). On Ubuntu 24.04
  setup-server.sh ends with "ssh.service is not active, cannot reload" (socket-activated SSH); the hardening file is
  written and takes effect anyway. Ravin's laptop runs Avast HTTPS scanning, so check certificates from the server.

## Waiting on Ravin
0. Optional: GITHUB_TOKEN for the live calendar; Gemini key to turn on Scribe & Critic at /scribe/ (free tier).
   TEDD demo needs 4 GB + teammate's OK. Take a Lighthouse snapshot now that it works.
1. Analytics: DONE 2026-12-01, Umami at https://stats.ravinfredico.dev (admin password changed by Ravin).
   Events: cv-download, outbound (linkedin/github), project-link.
1b. Leadership photos: DONE 2026-12-01 (6 photos from Ravin, cropped 4:3, metadata stripped) in
   `web/public/leadership/` + `PHOTOS` in `web/components/PhotoStrip.tsx`.
2. AgentCX screenshots (Ravin: OK to show, it's his project; he needs to send them, the company repo is off limits),
   TEDD inbox and IHSG dashboard screenshots. Placeholder now reads "Screenshots coming soon".
3. TEDD "My part" text (amber box). "What I'd do differently" was removed everywhere (Ravin, 2026-11-30).
4. Amber "FOR RAVIN TO WRITE" boxes stay visible at launch (Ravin's choice) until he sends the text.

## Phase 2 notes (done unless marked)
- GitHub calendar: `lib/github.ts`, GraphQL `contributionsCollection` + public push events, hourly revalidate; token
  optional (snapshot fallback). Done.
- Sitemap, robots, 404, canonical, og:image from SITE_URL: done (absolute once SITE_URL is the domain).
- 3D after first paint, reduced-motion still face, mobile particle budget: done.
- HTTPS on ravinfredico.dev: done (Caddy, 2026-12-01).
- Analytics: Umami self-hosted at stats.ravinfredico.dev (done 2026-12-01).
