// Screenshots each design direction at desktop and mobile width.
// Usage: serve this folder on :8765, then `node shoot.js`.
const { chromium } = require('playwright');
const out = __dirname;
(async () => {
  const b = await chromium.launch();
  for (const d of (process.argv[2]||'ABC').split('')) {
    for (const [w, h, tag] of [[1440, 900, 'desktop'], [390, 844, 'mobile']]) {
      const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
      await p.goto(`http://127.0.0.1:8765/index.html?d=${d}`);
      await p.waitForSelector('body[data-ready]');
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(400);
      await p.screenshot({ path: `${out}/direction-${d}-${tag}.png`, fullPage: tag === 'desktop' });
      await p.close();
    }
  }
  await b.close();
})();
