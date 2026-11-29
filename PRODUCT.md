# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- Phase 1 (done): HTML prototype with Three.js, GSAP + ScrollTrigger and Lenis (`prototype/`), the design reference.
- Phase 2 (approved 2026-11-29, built): Next.js 16 App Router, React 19, TypeScript, React Three Fiber,
  GSAP + Motion, Tailwind 4 (`web/`). Self-hosted on Ravin's VPS with Docker Compose + Nginx (`deploy/`).

## Users

1. **Recruiters and hiring engineers** for AI and software roles. They skim on a laptop or phone between
   other tabs. Their job: confirm fit in under a minute, then open LinkedIn or a project. They must find
   Projects and LinkedIn within seconds.
2. **Freelance clients** who want a website or an AI agent built. Their job: see proof of similar work and
   find a way to get in touch.

## Product Purpose

Ravin Fredico's personal portfolio. It shows who he is, what he has built, and how to hire him (job or
freelance). Success: a recruiter opens LinkedIn or a project; a client sends an email.

## Positioning

A Computer Science (AI) graduate who has already shipped a production AI-agent platform: primary developer
of AgentCX at Aivion Technologies (85% of commits, 1,657 automated tests). Both builder and analyst: he
also mapped client workflows and wrote requirements before building.

## Capabilities and Constraints

- One long page now, structured so project case-study pages can be added later (each project has a slug).
- Signature hero: a particle brain that morphs into a point cloud of Ravin's face, then scatters into his
  tech-stack logos as the next section starts.
- The face must be clearly recognisable, flat and front-facing. No 3D effect or cursor tilt on the face
  (user decision, 2026-11-29).
- Mobile: fewer particles. `prefers-reduced-motion`: a static fallback.
- Later, not now: a 3D "explore my desk" room easter egg.

## Brand Commitments

- Dark theme with a green accent (direction D, chosen 2026-11-29). Premium, not templated.
- Name: Ravin Fredico (Chinese name 黄照伟 appears on the CV).

## Evidence on Hand

- Ravin's CV (kept out of the repo; it holds his phone number): the only source for experience, projects, skills,
  numbers and leadership. The site links to LinkedIn instead of offering a CV download (decision 2026-11-29).
- Portrait photo: `prototype/assets/portrait.jpg`.
- Repo READMEs for agent-orchestra, scribe-and-critic, jklkredit, Komando-45-Web, ihsg-smart-system
  (private, show without a code link).
- Not on hand, never invent: testimonials, client names beyond the CV, pricing, rates, dates for
  non-CV projects, a blurb for kasatria (README is thin), a description for react-Signify beyond the CV.

## Open decisions (asked, not yet answered)

- kasatria: what it was for (placeholder blurb shown, marked).
- jklkredit: OK to show a BCA Finance coding-test answer publicly? (shown, marked)
- TEDD: OK to link `rraif/TEDD-capstone`? (link marked pending)
- Phone number: on the CV, left off the site unless Ravin wants it.

## Product Principles

1. Facts only. Every number traces to the CV or a README.
2. Recruiter speed first: Projects and CV are one click from anywhere.
3. One signature moment (the particle face); everything else supports reading.
4. Works for everyone: phone, keyboard, reduced motion, slow GPUs.

## Accessibility & Inclusion

WCAG 2.2 AA contrast, full keyboard use, visible focus, reduced-motion fallback, content readable without
WebGL.
