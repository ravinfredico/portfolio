// Captures real screenshots of each project running locally (see README "Project media").
// Usage: node scripts/capture_projects.js <outDir> [name ...]
const { chromium } = require('playwright');
const path = require('path');
const out = process.argv[2];
const only = process.argv.slice(3);

const shots = {
  signify: async (p) => { await p.setViewportSize({ width: 390, height: 844 }); await p.goto('http://127.0.0.1:5101/'); await p.waitForTimeout(2500); },
  komando: async (p) => {
    await p.goto('http://127.0.0.1:5102/', { timeout: 120000 }); await p.waitForTimeout(6000);
    await p.addStyleTag({ content: 'nextjs-portal{display:none!important}' });   // hide the Next.js dev badge
  },
  tedd: async (p) => { await p.goto('http://127.0.0.1:5103/'); await p.waitForTimeout(2500); },
  ihsg: async (p) => { await p.goto('http://127.0.0.1:5104/'); await p.waitForTimeout(3000); },
  jklkredit: async (p) => {
    await p.goto('http://127.0.0.1:5105/login');
    await p.fill('input[name=username]', 'budi'); await p.fill('input[name=password]', 'rahasia123');
    await Promise.all([p.waitForNavigation(), p.click('button[type=submit]')]);
    await p.waitForTimeout(800);
  },
  scribe: async (p) => { await p.goto('http://127.0.0.1:5106/'); await p.waitForTimeout(1500); },
  // The real sheet is private (Google sign-in), so the real 3D engine is fed clearly fake sample rows.
  kasatria: async (p) => {
    // main.js is an ES module, so expose init/animate for this capture only (the repo is not changed)
    await p.route('**/main.js', async (r) => { const res = await r.fetch(); r.fulfill({ response: res, body: (await res.text()) + '\nwindow.init = init; window.animate = animate;' }); });
    await p.goto('http://127.0.0.1:5107/'); await p.waitForTimeout(2500);
    await p.evaluate(() => {
      const countries = ['MY', 'ID', 'SG', 'TH', 'VN', 'PH'], interests = ['Design', 'Data', 'Music', 'Sport', 'Travel', 'Games'];
      const rows = Array.from({ length: 120 }, (_, i) => [`Sample ${String(i + 1).padStart(3, '0')}`, 'https://example.invalid/a.png', String(20 + (i * 7) % 30),
        countries[i % 6], interests[(i * 5) % 6], '$' + ((i * 37) % 30) * 10000]);
      document.getElementById('login-overlay').style.display = 'none';
      init(rows); animate();
      const avatar = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="15" r="8" fill="#9aa"/><path d="M6 38c2-9 8-13 14-13s12 4 14 13z" fill="#9aa"/></svg>');
      document.querySelectorAll('.element img').forEach((im) => { im.onerror = null; im.src = avatar; });
    });
    await p.waitForTimeout(1500); await p.click('#helix'); await p.waitForTimeout(4500);
  },
};

(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const [name, go] of Object.entries(shots)) {
    if (only.length && !only.includes(name)) continue;
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: 'dark' });
    const p = await ctx.newPage();
    try { await go(p); await p.screenshot({ path: path.join(out, `${name}.png`) }); console.log('ok', name, p.url()); }
    catch (e) { console.log('FAIL', name, e.message.split('\n')[0]); }
    await ctx.close();
  }
  await b.close();
})();
