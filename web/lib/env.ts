// Client capability checks, shared by MotionRoot and Stage.
export const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;
let gl: boolean | null = null;
export function hasWebGL() {
  if (gl === null) { try { const c = document.createElement('canvas'); gl = !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch { gl = false; } }
  return gl;
}
export const motionAllowed = () => !prefersReduced() && hasWebGL();
