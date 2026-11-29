# Animation review (Emil Kowalski review-animations)

Scope: `prototype/src/app.js`, `particles.js`, `styles.css`. Spec: DESIGN.md section 5.

## Findings

| Before | After | Why |
|---|---|---|
| Name decode swapped proportional glyphs in place (`app.js` decode) | Each letter in a fixed-width span measured from the final glyph | Random glyphs changed the line width every frame: a layout shift on the most-watched element |
| Decode restarted on every `mouseenter` | Guarded: it won't restart while running | Re-entry on rapid hovers looked like a glitch |
| Spotlight wrote `--mx/--my` to a full-screen masked layer every frame | A 520 px layer moved with `translate3d`; only its background position updates | A CSS variable driving a full-viewport mask repaints the whole layer each frame |
| Spotlight and morph used fixed per-frame lerps (0.12, 0.08) | `1 - exp(-dt·k)` damping | Frame-rate independent: same feel at 60, 120 and 30 fps |
| Particle gather counted frames (`intro += 1/96`) | Time-based, 1.6 s | Slow GPUs showed a half-formed brain for seconds |
| Primary button hover glow (`box-shadow` accent) | Background lighten, `ease` 200 ms | A glow is decoration, not feedback; it also leaked into the transition list |
| Entrance styles applied whenever GSAP loaded | Only when the motion path runs | Without WebGL, the hidden text never revealed |

## Checked and passing

- Easing: no `ease-in` anywhere. Entrances use `power4.out` / `--ease-out`; the morph uses a
  per-particle cubic in-out on a linear scrub; the toast uses `--ease-drawer`.
- Durations: press 140 ms, hover 200 ms, card reveal 240 ms in / 160 ms out (asymmetric), toast 400 ms in
  / 300 ms out. Entrances (600–700 ms) are page-level marketing motion, which is allowed.
- Properties: `transform`, `opacity` and `clip-path` only. No `transition: all`, no layout properties,
  no `scale(0)`.
- Interruptible: the toast and the card reveal are transitions, not keyframes.
- Hover motion is gated behind `(hover: hover) and (pointer: fine)`. Touch shows the card details
  without hover.
- Reduced motion: no WebGL, no Lenis, no pin, no decode. The static face is drawn once, and entrances
  fall back to opacity only (or none).
- Frequency: nothing animates on keyboard shortcuts. Repeated hovers on the name are guarded.
- Rendering pauses when the stage is off-screen or the tab is hidden.

## Verdict

**Approve** after the fixes above. One judgment call is left for Ravin: the decode replays on hover over
the name (desktop). Cut it if it feels like too much once you've tried it live.
