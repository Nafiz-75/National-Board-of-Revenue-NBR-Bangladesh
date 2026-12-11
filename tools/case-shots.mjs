/* Screenshots of the final build for the case study. Run with `npm run preview` up (BASE_URL, default :5181). */
import { chromium } from 'playwright';
import fs from 'node:fs';
const BASE = process.env.BASE_URL || 'http://localhost:5181';
const OUT = 'docs/screens';
const docs = JSON.parse(fs.readFileSync('src/data/documents.json', 'utf8'));
const notices = JSON.parse(fs.readFileSync('src/data/notices.json', 'utf8'));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function shot(name, w, h, path, { full = false, act, wait = 1200 } = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 });
  const p = await ctx.newPage();
  await p.goto(BASE + path, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(wait);
  if (act) { await act(p); await p.waitForTimeout(700); }
  await p.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 80, fullPage: full });
  await ctx.close(); console.log(name);
}
const D = [1920, 1080], M = [390, 844];
await shot('v5-home-1920', ...D, '/en', { wait: 3200 });
await shot('v5-home-1920-full', ...D, '/en', { full: true, wait: 3200, act: async (p) => { for (let y = 0; y < 9000; y += 500) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(150); } await p.evaluate(() => scrollTo(0, 0)); } });
await shot('v5-home-bn-1920', ...D, '/bn', { wait: 3200 });
await shot('v5-palette-1920', ...D, '/en', { wait: 2500, act: async (p) => { await p.keyboard.press('Control+k'); await p.keyboard.type('vat'); } });
await shot('v5-category-vat-1920', ...D, '/en/services/vat');
await shot('v5-guide-e-return-1920', ...D, '/en/services/income-tax/e-return', { full: true });
await shot('v5-notices-1920', ...D, '/en/notices');
await shot('v5-documents-1920', ...D, '/en/documents?type=sro&wing=customs');
await shot('v5-systems-1920', ...D, '/en/portals');
await shot('v5-contact-1920', ...D, '/en/contact');
await shot('v5-about-1920', ...D, '/en/about');
await shot('v5-home-390', ...M, '/en', { wait: 3200 });
await shot('v5-home-390-full', ...M, '/en', { full: true, wait: 3200, act: async (p) => { for (let y = 0; y < 12000; y += 400) { await p.evaluate((v) => scrollTo(0, v), y); await p.waitForTimeout(120); } await p.evaluate(() => scrollTo(0, 0)); } });
await shot('v5-home-bn-390', ...M, '/bn', { wait: 3200 });
await shot('v5-menu-390', ...M, '/en', { wait: 2500, act: async (p) => { await p.click('.menu-toggle'); } });
await shot('v5-palette-390', ...M, '/en', { wait: 2500, act: async (p) => { await p.click('.search-toggle'); await p.keyboard.type('tin'); } });
await shot('v5-guide-e-return-390', ...M, '/en/services/income-tax/e-return');
await shot('v5-notices-390', ...M, '/en/notices');
await shot('v5-documents-390', ...M, '/en/documents?type=sro&wing=customs');
await shot('v5-contact-390', ...M, '/en/contact');
await b.close();
