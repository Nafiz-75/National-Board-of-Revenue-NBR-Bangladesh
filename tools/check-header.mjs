// Serve dist/ via request interception (no server process) and check the header at narrow widths.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html', '.svg': 'image/svg+xml' };
const b = await chromium.launch({ channel: 'chrome' });
let bad = 0;
for (const w of [320, 360, 390, 768]) for (const lang of ['bn', 'en']) {
  const ctx = await b.newContext({ viewport: { width: w, height: 800 }, isMobile: true, hasTouch: true });
  await ctx.route('http://concept.local/**', (route) => {
    const u = new URL(route.request().url());
    let f = path.join('dist', decodeURIComponent(u.pathname));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = 'dist/index.html';
    route.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' });
  });
  const p = await ctx.newPage();
  await p.goto(`http://concept.local/${lang}/services/vat/registration`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  const m = await p.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    buttons: [...document.querySelectorAll('.header-actions > *')].filter((e) => getComputedStyle(e).display !== 'none').map((e) => ({ name: e.getAttribute('aria-label') || e.textContent.trim(), h: Math.round(e.getBoundingClientRect().height), w: Math.round(e.getBoundingClientRect().width) })),
    brandH: Math.round(document.querySelector('.brand-name').getBoundingClientRect().height),
    pre: document.querySelector('.handoff-pre')?.textContent,
  }));
  const wrapped = m.buttons.filter((x) => x.h > 50);
  if (wrapped.length || m.overflow > 0) bad++;
  console.log(w, lang, wrapped.length || m.overflow > 0 ? 'FAIL' : 'ok', JSON.stringify(m));
  if (w === 360 || w === 390) await p.screenshot({ path: `research/qa/shots/header_${lang}_${w}.png`, clip: { x: 0, y: 0, width: w, height: 420 } });
  await ctx.close();
}
await b.close();
process.exit(bad ? 1 : 0);
