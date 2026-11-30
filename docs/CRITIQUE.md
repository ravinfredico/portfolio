# Critique: prototype v1 (Impeccable critique + detector)

Target: `prototype/dist/index.html` at 375, 768 and 1440 px, plus the reduced-motion fallback.
Evidence: `docs/screenshots/`, `impeccable detect`, and Playwright runs with no page errors.
Run note: Assessment A (the design review) ran in this session rather than as a separate subagent.

## Design health score: 31 / 40 before fixes, 35 / 40 after

| Heuristic | Before | After | Note |
|---|---|---|---|
| Visibility of status | 3 | 4 | Nav marks the current section; the projects progress bar shows where you are on the track |
| Match with the real world | 4 | 4 | Plain copy; every number is from the CV |
| User control | 3 | 3 | Long pinned project track on desktop (9 cards); nav jumps past it |
| Consistency | 3 | 4 | One card, button and tag system |
| Error prevention | 3 | 4 | The page works without WebGL and with reduced motion (one bug fixed, below) |
| Recognition over recall | 4 | 4 | CV button in the nav at every scroll position |
| Aesthetic and minimal design | 3 | 4 | Brain was an unreadable blob; now reads as a brain |
| Accessibility | 2 | 4 | Contrast, 11 px tags, and the decode line shift were fixed |
| Flexibility | 3 | 3 | Keyboard focus moves along the project track |
| Help users recognise errors | 3 | 3 | Copy-email falls back to mailto: if the clipboard fails |

## What's working
- The face reads as Ravin at all three sizes. Glasses, smile and shirt pattern all hold up.
- A recruiter can reach Projects and the CV in one click from anywhere.
- No invented claims. Placeholders are visibly marked in amber.

## Priority issues and what happened

| Pri | Issue | Fix | Status |
|---|---|---|---|
| P0 | Phones: the sticky canvas hung 100vh past the stage, so logo particles sat on top of the Projects heading | Sticky canvas moved into an absolutely positioned wrapper | Fixed |
| P0 | No WebGL but motion allowed: entrance styles hid the text and nothing revealed it | Entrance styles only apply when the motion path runs | Fixed |
| P1 | The brain read as a noisy blob (and overflowed the right edge) | Smaller brain, ridged folds, shorter stem, smaller points; intro gather made time-based | Fixed |
| P1 | Tertiary text 4.1–4.3:1 | `--text-3` raised to `#808C84` (5.4–5.7:1) | Fixed |
| P1 | 11 px placeholder tags | 12 px | Fixed |
| P2 | Coloured glow under the primary button (an AI-UI tell) | Flat lighten on hover | Fixed |
| P2 | Project cards had a tall empty middle | Removed the fixed min-height; cards size to content | Fixed |
| P2 | Detector: Inter and Space Grotesk are overused fonts | Kept: they are the fonts Ravin approved in direction D. A swap (for example Satoshi or General Sans with Inter Tight) is an option, his call | Open (user) |
| P3 | Hero copy says "graduate"; the CV says final semester, convocation Feb 2027 | Kept per the brief's wording | Open (user) |

## Persona red flags
- **Recruiter, 45 seconds, phone:** CV is in the top bar, projects one tap away. No red flags.
- **Freelance client:** "Work with me" offers websites and AI agents with linked proof, and the email copies
  in one tap. There's no pricing or availability line; that needs Ravin's input, not an invented one.
- **Keyboard user:** a skip link, visible focus, and Tab moves the project track. The pinned section is
  long; the nav lets you skip it.

## Questions to consider (for Ravin)
1. The About line "I like agents that are safe to run for real…" is a framing of CV facts (approval
   queues, audit trails, offline tests). Keep it, or stick strictly to CV wording?
2. Is "graduate" right for now, or should it say "final-year" until Feb 2027?

## Round 2 (2026-11-29): project screenshots

- Every project card now has a 16:10 frame with a real capture; Agent Orchestra plays a demo loop.
- Cards grew taller than the screen, so the hover highlights now slide over the screenshot instead of
  reserving space; the pinned track fits in 1440×900 again.
- Ravin's answers applied: Kasatria blurb, jklkredit and TEDD shown, About line uses CV wording only,
  "graduate" kept.

## Round 3 (2026-11-29): carousel, colour stack, LinkedIn, responsive pass

- Projects: the approved carousel from `design/components/` (drag/swipe 1:1, trackpad swipe, keys, chips; no
  arrow buttons, by request). Komando'45 shows "In progress" with no live link.
- Tech stack: brand colours; the "Also: …" lines are gone.
- "Download CV" became "LinkedIn profile" everywhere; the CV left the site and the repo history.
- Responsive pass at 320, 375, 414, 600, 768, 1024, 1280, 1440 and 1920: no sideways overflow, no page errors,
  the carousel drags at every size. Fixed: the name now wraps on tiny phones; the hero goes side-by-side only on
  wide landscape screens; the brain no longer overlaps the copy at 1024×768; short phones get a smaller shape and
  a shorter "LinkedIn" label.

## Round 4 (2026-11-29): slop review and contact buttons

Copy, checked against the humanizer patterns and the Taste/Impeccable rules:

| Where | Problem | Fix |
|---|---|---|
| About heading "From analysis to shipped agents" | Slogan | "About" |
| About "I study…" | Contradicted "graduate" | Graduate wording |
| AgentCX numbers | Same facts in four places | Hero + Experience only; the card uses other CV facts |
| CGPA / Dean's List | Shown twice | Education only |
| "I take on freelance builds… Two kinds:" | Staged run-up | Cut |
| "Fast, responsive sites… motion where it helps" | Sales language | Plain description |
| "Proof:" lines | Ravin has none yet | Removed |
| "Let's talk" + rhetorical question | Cliché | "Contact" + plain sentence |
| "Launching soon" | Invented | "Still being built" |
| Text links repeating the buttons | Duplicate | Logo buttons only |

Buttons: LinkedIn in LinkedIn blue, once; GitHub and Download CV with logos; the CV is back but never committed
(`prototype/assets/private/`, gitignored; copied to the VPS at deploy). Tiny phones (320): nav name no longer wraps,
hero buttons fit, the email box shows a copy icon.

## Round 5 (2026-11-29): research-led additions

Added: "Shipping record" (AgentCX card from the CV + real commit calendar + latest commits), three case-study pages
(problem, how it works diagram, what was built, results, decisions; "what I'd do differently" and TEDD's "my part"
left for Ravin), share image (`og.png`) and meta tags. Reduced: strongest projects first (AgentCX, Agent Orchestra,
Scribe & Critic, Kasatria, jklkredit); Experience bullets shortened. Checked at 9 sizes and on all case pages.

## Round 6 (2026-11-29): moving stack, photo strip, service rows

From Ravin's picks (Mobbin references, kept out of git in `design/references/`): tech stack as one moving row of
logo tiles per group (ClickUp-style strip), Leadership as a moving strip of overlapping photo frames (Retool-style;
blank until photos arrive) above the two roles, Work with me as detail rows with small diagrams (metic.-style,
no prices). Reduced motion: rows sit still, wrap, and show each logo once (bug fixed: the loop-copy selector also
hid the icons). Built on the component sheet first, then ported; 9 sizes checked.

## Round 7 (2026-11-29): load speed and responsive pass

| Issue | Fix |
|---|---|
| The page was one 985 KB HTML file (three.js, GSAP and base64 fonts inlined); nothing was cacheable and phones parsed 600 KB of three.js before anything worked | 42 KB HTML with inlined CSS; preloaded woff2 fonts; GSAP/Lenis and our code as two deferred, content-hashed files; three.js fetched by particles.js after load, only on the WebGL path. If three.js fails, the still face is drawn |
| Entrance styles would flash with deferred scripts | A tiny head script sets the entrance class early (not under reduced motion); a 4 s timer removes it if the scripts never arrive |
| 320×640: the brain sat under the nav | Shape fitted between the nav and the hero copy |
| 600–768 px portrait: a large empty band above the copy | Same fit; the face now fills the space |
| Stack logos touched the nav on tablets; tiny on short phones | Logos share the face's band; the grid widens on short bands |
| Phone "Work with me" rows: big diagram, lone arrow below | Small diagram with the arrow beside it (sheet first, then site) |

Measured (390 px phone, 4x CPU, ~1.6 Mbps, no gzip): LCP 1,080 → 408 ms; scripts ready 5.9 → 2.5 s. 9 sizes: no overflow,
no errors, the carousel drags at every size.

## Round 8 (2026-11-29): phase 2 port (Next.js)

Ravin approved phase 2. `web/` is a port of the approved prototype, not a redesign:

| Check | Result |
|---|---|
| 9 sizes (320–1920), next build behind Nginx | No overflow, no page errors, carousel drags at every size |
| Side by side with prototype screenshots (375, 768, 1440: every section) | Same layout, type, colours, particle states |
| Reduced motion | Still face, rows static |
| Case pages, 404, robots, sitemap, CV route | Working; CV served from a mounted folder, 404 text if absent |
| Full Docker stack (app + Nginx) | Builds, healthy, serves gzip; 9 sizes pass |
| Load (390 px phone, 4x CPU, ~1.6 Mbps) | First paint 0.58 s, page ready 0.58 s, load 2.3 s (prototype: 0.42 s, 2.5 s, 6.0 s) |

Found and fixed during the port: particles invisible (R3F `<shaderMaterial>` props did not bind the uniforms; now a
constructed ShaderMaterial), particle green too dark (THREE.Color converts to linear; now raw sRGB), 510 KB HTML
(logo paths repeated in four marquee copies plus the React payload; now an SVG sprite file and a compact calendar,
35 KB gzipped), toast stuck mid-page (a transformed ancestor trapped `position: fixed`; now a portal).

## Round 9 (2026-11-30): launch prep

- Removed "What I'd do differently" from the case pages, the prototype and the component sheet (Ravin's call).
- AgentCX placeholder: "Screenshots coming soon" (Ravin will send screenshots; no Aivion sign-off needed).
- Deploy moved from Nginx to Caddy (automatic HTTPS once a domain is set). `setup-server.sh` for a fresh Ubuntu
  server: updates, unattended upgrades, 2 GB swap, ufw (22/80/443), fail2ban, Docker, password logins off when a
  key is present. Not run here (no systemd in this container); syntax-checked only.
- Demos: Agent Orchestra replay page (static, no model calls; the app's real server stays private per its own
  rules) at `/orchestra/`; Scribe & Critic at `/scribe/` with a per-visitor limit, daily cap and optional
  password (tested: 429 after the limit, daily cap message, 401 without the password, oversized body refused).
- 9 sizes: no overflow, no errors.
