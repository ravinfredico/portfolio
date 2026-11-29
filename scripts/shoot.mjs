// Screenshots at 375 / 768 / 1440, hero morph frames, and a screen recording of the morph + sections.
// Usage: serve prototype/dist on :8766 (python3 -m http.server 8766 -d prototype/dist), then
// Recordings are .webm; convert with ffmpeg -i in.webm -c:v libx264 -pix_fmt yuv420p out.mp4
//   node scripts/shoot.mjs [--only=shots|video|reduced]
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// require() resolves a globally installed Playwright as well as a local one
const { chromium } = createRequire(import.meta.url)('playwright');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'docs/screenshots');
const URL = process.env.URL || 'http://127.0.0.1:8766/index.html';
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
mkdirSync(OUT, { recursive: true });

const sizes = [[375, 812, 'mobile-375'], [768, 1024, 'tablet-768'], [1440, 900, 'desktop-1440']];
const errors = [];

async function open(browser, w, h, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: opts.dpr ?? 1, reducedMotion: opts.reduced ? 'reduce' : 'no-preference', recordVideo: opts.video, hasTouch: w < 1024, isMobile: w < 768 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`${w}px: ${e.message}`));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${w}px console: ${m.text()}`); });
  await page.goto(URL, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page };
}

// Scroll smoothly (Lenis listens to wheel on desktop; native scroll elsewhere).
async function scrollTo(page, y, ms = 0) {
  await page.evaluate(([y, ms]) => new Promise((res) => {
    const y0 = scrollY, t0 = performance.now();
    if (!ms) { scrollTo(0, y); return setTimeout(res, 50); }
    (function step(t) { const p = Math.min(1, (t - t0) / ms), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      scrollTo(0, y0 + (y - y0) * e); p < 1 ? requestAnimationFrame(step) : res(); })(t0);
  }), [y, ms]);
}
const stageY = (page, p) => page.evaluate((p) => { const s = document.getElementById('stage'); return s.offsetTop + (s.offsetHeight - innerHeight) * p; }, p);

async function shots(browser) {
  for (const [w, h, tag] of sizes) {
    const { ctx, page } = await open(browser, w, h, { dpr: 2 });
    await page.waitForTimeout(2200);                       // intro gather + entrance
    await page.screenshot({ path: join(OUT, `${tag}-hero-brain.png`) });
    for (const [p, name] of [[0.47, 'face'], [1, 'stack']]) {
      await scrollTo(page, await stageY(page, p)); await page.waitForTimeout(1600);
      await page.screenshot({ path: join(OUT, `${tag}-hero-${name}.png`) });
    }
    // sections, one viewport each
    for (const id of ['projects', 'experience', 'stack', 'leadership', 'work', 'contact']) {
      const y = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().top + scrollY, id);
      await scrollTo(page, y + (id === 'projects' && w >= 1024 ? 2 : 0)); await page.waitForTimeout(900);
      await page.screenshot({ path: join(OUT, `${tag}-${id}.png`) });
    }
    if (w >= 1024) {                                        // projects track midway + card hover
      const y = await page.evaluate(() => document.getElementById('projects').getBoundingClientRect().top + scrollY);
      await scrollTo(page, y + 900); await page.waitForTimeout(1200);
      await page.hover('#p-tedd'); await page.waitForTimeout(400);
      await page.screenshot({ path: join(OUT, `${tag}-projects-scrolled-hover.png`) });
      await page.click('#copy-email').catch(() => {});
    }
    await ctx.close();
  }
}

async function reduced(browser) {
  for (const [w, h, tag] of [sizes[0], sizes[2]]) {
    const { ctx, page } = await open(browser, w, h, { reduced: true });
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(OUT, `${tag}-reduced-motion.png`) });
    await page.screenshot({ path: join(OUT, `${tag}-reduced-motion-full.png`), fullPage: true });
    await ctx.close();
  }
}

async function video(browser) {
  const dir = join(OUT, 'video-tmp'); rmSync(dir, { recursive: true, force: true });
  for (const [w, h, tag] of [[1440, 900, 'desktop'], [375, 812, 'mobile']]) {
    const { ctx, page } = await open(browser, w, h, { video: { dir, size: { width: w, height: h } } });
    await page.waitForTimeout(2600);
    if (w >= 1024) { await page.mouse.move(380, 260); await page.mouse.move(420, 300, { steps: 12 }); await page.waitForTimeout(800); }
    await scrollTo(page, await stageY(page, 0.47), 3600); await page.waitForTimeout(1500);
    await scrollTo(page, await stageY(page, 1), 3000); await page.waitForTimeout(1500);
    const proj = await page.evaluate(() => document.getElementById('projects').getBoundingClientRect().top + scrollY);
    await scrollTo(page, proj, 1400); await page.waitForTimeout(500);
    const end = await page.evaluate(() => document.getElementById('experience').getBoundingClientRect().top + scrollY);
    await scrollTo(page, end - (w >= 1024 ? 700 : 0), w >= 1024 ? 6000 : 3000);
    if (w >= 1024) { await page.hover('#p-ihsg').catch(() => {}); await page.waitForTimeout(800); }
    for (const id of ['experience', 'stack', 'leadership', 'work', 'contact']) {
      const y = await page.evaluate((id) => document.getElementById(id).getBoundingClientRect().top + scrollY, id);
      await scrollTo(page, y, 1100); await page.waitForTimeout(700);
    }
    await page.click('#copy-email').catch(() => {}); await page.waitForTimeout(1600);
    await ctx.close();
    const f = readdirSync(dir).find((n) => n.endsWith('.webm'));
    renameSync(join(dir, f), join(OUT, `recording-${tag}.webm`));
  }
  rmSync(dir, { recursive: true, force: true });
}

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
if (!only || only === 'shots') await shots(browser);
if (!only || only === 'reduced') await reduced(browser);
if (!only || only === 'video') await video(browser);
await browser.close();
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no page errors');
