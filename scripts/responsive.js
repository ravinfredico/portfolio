// Responsive check: 9 viewports. Reports horizontal overflow (and the culprits), page errors,
// and whether a drag moves the projects carousel. Screens go to docs/screenshots/responsive/.
// Usage: serve prototype/dist on :8766, then node scripts/responsive.js
// Next.js build: BASE=http://127.0.0.1:3000/ node scripts/responsive.js (OUT=... to keep the prototype screens)
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const OUT = process.env.OUT || path.join(__dirname, '../docs/screenshots/responsive');
fs.mkdirSync(OUT, { recursive: true });
const sizes = [[320, 640], [375, 812], [414, 896], [600, 900], [768, 1024], [1024, 768], [1280, 800], [1440, 900], [1920, 1080]];

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [w, h] of sizes) {
    const touch = w < 1024;
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: w < 768 });
    const p = await ctx.newPage();
    const errs = []; p.on('pageerror', (e) => errs.push(e.message));
    await p.goto(process.env.BASE || 'http://127.0.0.1:8766/index.html'); await p.waitForTimeout(2600);
    await p.screenshot({ path: `${OUT}/${w}x${h}-hero.png` });
    const culprits = await p.evaluate(() => [...document.querySelectorAll('body *')]
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + 1 && !e.closest('.car-track,.pick,.stage-canvas,.toast,.mq,.heat-scroll'); })
      .slice(0, 5).map((e) => `${e.tagName.toLowerCase()}.${e.className}`));
    const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    // projects
    const y = await p.evaluate(() => document.getElementById('projects').getBoundingClientRect().top + scrollY);
    await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(900);
    const before = await p.textContent('#car-count');
    const box = await p.locator('#car-track').boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down();
    await p.mouse.move(box.x + box.width / 2 - Math.min(260, w * .4), box.y + box.height / 2, { steps: 10 }); await p.mouse.up();
    await p.waitForTimeout(800);
    const after = await p.textContent('#car-count');
    await p.screenshot({ path: `${OUT}/${w}x${h}-projects.png` });
    const stackY = await p.evaluate(() => document.getElementById('stack').getBoundingClientRect().top + scrollY);
    await p.evaluate((y) => scrollTo(0, y), stackY); await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/${w}x${h}-stack.png` });
    console.log(`${w}x${h}`.padEnd(10), 'overflow', over, culprits.join(',') || '-', '| carousel', before, '→', after, '|', errs.join(' ; ') || 'no errors');
    await ctx.close();
  }
  await b.close();
})();
