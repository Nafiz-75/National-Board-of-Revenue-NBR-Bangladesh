// Screenshot concept routes at given widths (headless Chromium from portfolio's Playwright).
// Usage: node tools/shoot.mjs <outDir> <width[,width]> <route> [route...]   (BASE_URL env, default http://localhost:5180)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = require(path.resolve(here, '../../portfolio/node_modules/playwright'));
const [outDir, widths, ...routes] = process.argv.slice(2);
const base = process.env.BASE_URL || 'http://localhost:5180';
const full = process.env.FULL !== '0';
fs.mkdirSync(outDir, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
for (const w of widths.split(',').map(Number)) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w < 800 ? 800 : 900 }, deviceScaleFactor: 1, isMobile: w < 800, hasTouch: w < 800 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const r of routes) {
    await page.goto(base + r, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const name = (r.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'root') + `_${w}.png`;
    await page.screenshot({ path: path.join(outDir, name), fullPage: full });
    const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(w, r, 'overflowX=' + sw, errors.length ? 'ERRORS: ' + errors.join(' | ') : '');
    errors.length = 0;
  }
  await ctx.close();
}
await browser.close();
