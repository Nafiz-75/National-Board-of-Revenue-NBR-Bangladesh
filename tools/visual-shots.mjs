// Full-page screenshots of the built site (serves dist/ via request interception; no server process).
// Scrolls through each page first so scroll-triggered reveals have run. Usage: node tools/visual-shots.mjs [outDir]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const OUT = process.argv[2] || 'research/qa/shots/visual';
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const PAGES = (process.env.PAGES || 'bn|en|en/services/vat|bn/services/travel/baggage-rules|en/about|en/about-this-concept').split('|');
const WIDTHS = (process.env.WIDTHS || '1440,390').split(',').map(Number);
const b = await chromium.launch({ channel: 'chrome' });
for (const w of WIDTHS) {
  const ctx = await b.newContext({ viewport: { width: w, height: 900 }, isMobile: w < 768, hasTouch: w < 768, reducedMotion: process.env.REDUCE ? 'reduce' : 'no-preference' });
  await ctx.route('http://concept.local/**', (route) => {
    const u = new URL(route.request().url());
    let f = path.join('dist', decodeURIComponent(u.pathname));
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = 'dist/index.html';
    route.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' });
  });
  const p = await ctx.newPage();
  for (const pg of PAGES) {
    await p.goto(`http://concept.local/${pg}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 140)); } window.scrollTo(0, 0); });
    await p.waitForTimeout(900);
    const f = `${OUT}/${pg.replace(/[/?&=]/g, '_')}_${w}.png`;
    await p.screenshot({ path: f, fullPage: true });
    console.log(f, await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth));
  }
  await ctx.close();
}
await b.close();
