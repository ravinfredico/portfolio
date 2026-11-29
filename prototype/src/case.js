/* Case pages: play the demo video only when visible and motion is allowed. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause(); }), { threshold: 0.35 });
  document.querySelectorAll('video[data-autoplay]').forEach((v) => io.observe(v));
})();
