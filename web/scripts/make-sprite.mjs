// Writes public/stack-sprite.svg: one <symbol> per tech-stack logo, so the logo paths are a cached file
// instead of being inlined (four marquee copies) into every page. Run after editing lib/icons.ts:
//   node scripts/make-sprite.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const src = readFileSync(new URL('../lib/icons.ts', import.meta.url), 'utf8');
const key = 'Record<string, Icon> = ';
const icons = JSON.parse(src.slice(src.indexOf(key) + key.length).trim().replace(/;$/, ''));
const symbols = Object.entries(icons).map(([slug, ic]) => `<symbol id="i-${slug}" viewBox="0 0 24 24"><path d="${ic.path}"/></symbol>`).join('');
writeFileSync(new URL('../public/stack-sprite.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>\n`);
console.log('wrote public/stack-sprite.svg,', Object.keys(icons).length, 'icons');
