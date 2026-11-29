# DESIGN.md: Ravin Fredico portfolio

Direction **D: green, clear face**, chosen by Ravin on 2026-11-29. Dark, quiet and precise. One signature
moment (the particle face); everything else helps people read.

Source of truth for the prototype (`prototype/src/styles.css` `:root`) and later for Tailwind in phase 2.

## 1. Colour tokens

| Token | Value | Use | Contrast on `--bg` |
|---|---|---|---|
| `--bg` | `#060807` | Page ground, near-black with a green cast | — |
| `--surface` | `#0D110E` | Cards, bento cells | — |
| `--surface-2` | `#131915` | Hover surface, toast | — |
| `--line` | `#1C231E` | Borders, rules | — |
| `--line-strong` | `#2A352D` | Hover borders, focus offsets | — |
| `--text` | `#E6ECE7` | Headings, body | 16.8:1 |
| `--text-2` | `#97A29A` | Secondary text | 7.6:1 |
| `--text-3` | `#808C84` | Tertiary text (dates, captions) | 5.7:1 (5.4:1 on surface) |
| `--accent` | `#4ADE80` | Primary button, links on hover, particles, focus ring | 11.5:1 |
| `--accent-ink` | `#04210F` | Text on an accent fill | 9.8:1 on accent |
| `--accent-dim` | `rgba(74,222,128,.14)` | Selection, tag tint, spotlight | — |
| `--warn` | `#E9B44C` | `Placeholder` tags only (to be removed before launch) | 10.6:1 |
| LinkedIn blue | `#0A66C2` (hover `#004182`; nav icon `#3B8EEA`) | The LinkedIn button only, white text 5.7:1 | — |

Rules: use the accent for one thing per view (primary action or the particles). Don't use gradient text.
Text selection, caret, scrollbar and focus ring all come from these tokens.

## 2. Type

| Role | Family | Size (desktop / phone) | Weight | Tracking | Line height |
|---|---|---|---|---|---|
| Display (hero name) | Space Grotesk | `clamp(56px, 8vw, 96px)` | 600 | -0.035em | 0.95 |
| H2 (section) | Space Grotesk | `clamp(32px, 4vw, 48px)` | 600 | -0.03em | 1.05 |
| H3 (card) | Space Grotesk | 24px / 22px | 600 | -0.02em | 1.15 |
| Lead | Inter | 19px / 17px | 400 | 0 | 1.55 |
| Body | Inter | 16px | 400 | 0 | 1.6 |
| Small | Inter | 14px | 500 | 0 | 1.5 |
| Data | JetBrains Mono | 12–13px | 400/500 | 0.02em | 1.5 |

Mono is only for data: dates, stack tags, numbers, the email address. The body text measure stays at
68ch or less. Fonts are self-hosted woff2 files (latin subset, OFL).

## 3. Space, radius, layout

- Spacing scale (px): 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. Section padding: 128 desktop, 96 tablet, 72 phone.
- Content width 1200px; gutters 40px desktop, 24px tablet, 16px phone. Left and right edges are equal.
- Radius: 14px cards, 10px buttons and inputs, 999px only for small tags.
- Elevation: borders only (`1px solid --line`); hover raises the border to `--line-strong`. No shadows
  or glows. The primary button lightens to `#6BE597` on hover.
- Breakpoints: 380 (tiny phones: short button labels), 480 (name may wrap), 760 (project details stack), 860 (nav links).
  Hero is side-by-side only on wide landscape screens: not `(max-width: 859px), (max-aspect-ratio: 6/5)`.

## 4. Motion tokens

```css
--ease-out:    cubic-bezier(0.23, 1, 0.32, 1);    /* entrances, hover, UI */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);   /* things moving on screen */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);    /* toast */
--dur-press: 140ms;  --dur-hover: 200ms;  --dur-ui: 240ms;  --dur-toast: 400ms;  --dur-enter: 700ms;
```
GSAP equivalents: `power4.out` ≈ ease-out, `expo.inOut` for the morph, `none` for scrubbed scroll.

## 5. Motion spec

Each animation has one purpose. Frequent interactions get almost none.

| # | Animation | Purpose | Trigger | Properties | Easing | Duration | Reduced motion | Mobile |
|---|---|---|---|---|---|---|---|---|
| M1 | **Particle morph** brain → face → stack logos (signature) | Explanation: mind → person → tools | Scroll, scrubbed through the pinned hero (~200vh) | Per-particle position mix in the vertex shader; point size; alpha | Per-particle staggered `smoothstep` over a linear scrub; 0.6s lag smoothing | Tied to scroll | Static 2D portrait, no WebGL | ~40% of the particles; same morph, shorter pin (150vh) |
| M2 | Brain idle | Shows the scene is live before any scroll | Always, while the brain is visible and the hero is on screen | Y rotation 0.08 rad/s, ±2% breathing on point size | linear | Continuous; stops off-screen | None | Same |
| M3 | Face hold | The face is the payoff; it must be clear | Scroll 40–62% of the pin | **No movement** (no tilt, no rotation; user decision) | — | — | — | — |
| M4 | Hero entrance | Prevents a jarring first paint | Load, once | Name: text decode; lead and buttons: `opacity` 0→1 + `translateY(12px→0)`, 60ms stagger | `--ease-out` | Decode 900ms; fade 700ms | Final state, no decode | Same |
| M5 | Text decode on name and role | Delight on first visit | Load once; also on hover over the name (desktop) | Characters cycle through `A–Z 0–9 / _` and resolve left to right | Linear per character, 28ms per frame | 900ms | Off | Load only |
| M6 | Cursor spotlight on grid | Shows the page responds to the pointer | Pointer move, desktop, hero and contact grounds only | `background` radial mask position via `transform` on a fixed layer | Lerp 0.12 per frame | Continuous | Off | Off (no hover) |
| M7 | Projects carousel | Spatial: one project centre stage, neighbours at the sides | Drag/swipe (tracks 1:1), trackpad swipe, ← → keys, chips, tap a side screen | `transform` (translateX, scale, rotateY), `opacity`, dim overlay `opacity` | Release and jumps: `--ease-drawer` | 500ms; info crossfade 240ms in / 160ms out | 1ms (instant) | Same, swipe |
| M8 | Demo loop (Agent Orchestra) | Explanation: shows the product working | Its slide is in front and the carousel is 35% on screen | Video play/pause | — | 12s loop | Poster image only | Same |
| M9 | Section reveal | Prevents a jarring change on fast scroll | Section enters 80% of the viewport, once | `opacity` .001→1, `translateY(16px→0)`, 50ms stagger per container | `--ease-out` | 600ms | Opacity only, 200ms | Same |
| M10 | Tech stack rows + Leadership photo strip (marquee) | Shows breadth without a wall of chips; brings the people side in | Always, while on screen; hover pauses a row | `transform: translateX` on a duplicated track | linear (constant motion) | 50–60s per row loop, 70s photo strip | Static, wrapped, one copy | Same (no hover pause) |
| M11 | Email copied toast | Feedback | Click "Copy email" | `transform: translateY(100%→0)`, `opacity`; leaves the way it entered | `--ease-drawer` | 400ms in, 2.2s hold, 300ms out | Opacity only | Same |
| M12 | Press scale | Feedback that the press landed | `:active` on buttons and cards | `transform: scale(.97)` | `--ease-out` | 140ms press, 200ms release | Kept (no movement) | Same |
| M13 | Smooth scroll (Lenis) | Makes the scrubbed scenes steady | Always on desktop | Scroll position | Lenis `lerp: 0.1` | — | Off (native scroll) | Native scroll |
| M14 | Nav state | State: where you are | Scroll past the hero | Border colour, background `opacity` | `ease` | 200ms | Same | Same |

What's ruled out: cursor tilt or parallax on the face, a scroll-linked marquee, bouncy springs,
`transition: all`, `ease-in` on anything, entrances from `scale(0)`.

## 6. Particle system

- **Count:** one particle per portrait sample. 215×206 photo, step 1 desktop (≈19k after the backdrop is
  dropped), step 1.6 mobile (≈7.5k). Pixel ratio capped at 2.
- **Targets per particle:** `aBrain` (procedural brain surface: two hemispheres with folded sulci, a
  cerebellum and a stem), `aFace` (flat x/y from the photo, z = 0), `aStack` (points sampled from 8 logo
  shapes drawn into an offscreen canvas, laid out in a 4×2 grid; spare particles become faint dust).
- **Colour:** accent green; alpha follows photo luminance in the face state (so the face reads clearly),
  depth in the brain state, and stays flat in the logo state.
- **Morph curve:** `m = scroll progress`; brain→face over 0.08–0.40, hold 0.40–0.62, face→stack
  over 0.62–0.95. Each particle has a random delay (±0.12) so the morph ripples rather than snaps.
- **Budget:** one draw call, additive blending, no post-processing. Rendering pauses when the hero is
  off-screen or the tab is hidden.
- **Fallbacks:** no WebGL, or reduced motion → the static 2D canvas portrait (same sampling).

## 7. Components

- **Button:** primary (accent fill, `--accent-ink` text), secondary (border), LinkedIn (LinkedIn blue). 44px minimum height.
  Logos on LinkedIn, GitHub and Download CV. Nav: GitHub and LinkedIn icons plus a CV button. Hero: View projects +
  Download CV. Contact: copy email, then LinkedIn, GitHub, Download CV. LinkedIn appears once as a full button.
  Press M12.
- **Tag:** mono 12px, border `--line`, radius 999px. `Placeholder` tags use a dashed `--warn` border.
- **Carousel slide:** a screen frame (browser chrome, URL, status light) around a 16:10 real capture; details below
  (meta, title, blurb | highlights, tags, links). Status lights: Live (pulses), Demo, In progress (amber), Private, Sample data.
- **In progress block:** dimmed, blurred screenshot with an "In progress" label and no live link.
- **Stack chip:** logo in its brand colour (black brands use `--text`), 9% brand tint, 30% brand border.
- **Project card (old):** surface, 14px radius, title, meta line (role · dates or "Personal"), blurb, tags,
  links (Code / Live / Private repo). Hover M8 reveals highlights.
- **Toast:** bottom centre, `--surface-2`, `role="status"`.
