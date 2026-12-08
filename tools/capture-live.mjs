// Live-site audit capture for nbr.gov.bd — run by the user in their own Chrome.
// Usage (from Project root):  node nbr-redesign/tools/capture-live.mjs [maxPages]
// Opens a visible Chrome window, visits public pages politely (1.5 s apart),
// saves HTML, titles, links, and desktop (1440) + mobile (390) screenshots.
// Output: nbr-redesign/research/live-capture/<date>/
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = require(path.resolve(here, '../../portfolio/node_modules/playwright'));

const START = ['https://nbr.gov.bd/', 'https://nbr.gov.bd/bn', 'https://nbr.gov.bd/en'];
const MAX = Number(process.argv[2] || 120);
const SHOT_LIMIT = 40; // screenshot only the first N pages (both sizes)
const stamp = new Date().toISOString().slice(0, 10);
const out = path.resolve(here, '../research/live-capture', stamp);
fs.mkdirSync(path.join(out, 'html'), { recursive: true });
fs.mkdirSync(path.join(out, 'shots'), { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slug = (u) => u.replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '_').slice(0, 120);
const sameSite = (u) => { try { return new URL(u).hostname.endsWith('nbr.gov.bd'); } catch { return false; } };
const isDoc = (u) => /\.(pdf|docx?|xlsx?|zip|jpg|png)(\?|$)/i.test(u);

const browser = await chromium.launch({ channel: 'chrome', headless: false });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

const queue = [...START];
const seen = new Set();
const records = [];
const external = new Map();
const docs = new Map();

while (queue.length && records.length < MAX) {
  const url = queue.shift().split('#')[0];
  if (seen.has(url)) continue;
  seen.add(url);
  const rec = { url, capturedAt: new Date().toISOString() };
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    rec.status = resp?.status();
    rec.finalUrl = page.url();
    rec.title = await page.title();
    rec.lang = await page.evaluate(() => document.documentElement.lang);
    rec.h1 = await page.evaluate(() => [...document.querySelectorAll('h1,h2')].slice(0, 6).map((h) => h.innerText.trim()));
    rec.links = await page.evaluate(() =>
      [...document.querySelectorAll('a[href]')].map((a) => ({
        text: (a.innerText || a.title || a.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 200),
        href: a.href,
        region: a.closest('header,nav') ? 'nav' : a.closest('footer') ? 'footer' : 'main',
      })));
    const name = String(records.length).padStart(3, '0') + '_' + slug(url);
    fs.writeFileSync(path.join(out, 'html', name + '.html'), await page.content());
    if (records.length < SHOT_LIMIT) {
      await page.screenshot({ path: path.join(out, 'shots', name + '_1440.png'), fullPage: true }).catch(() => {});
      await page.setViewportSize({ width: 390, height: 844 });
      await sleep(600);
      await page.screenshot({ path: path.join(out, 'shots', name + '_390.png'), fullPage: true }).catch(() => {});
      await page.setViewportSize({ width: 1440, height: 900 });
    }
    for (const l of rec.links) {
      const h = l.href.split('#')[0];
      if (!/^https?:/.test(h)) continue;
      if (isDoc(h)) { docs.set(h, l.text); continue; }
      if (sameSite(h)) { if (!seen.has(h)) queue.push(h); }
      else external.set(h, l.text);
    }
  } catch (e) {
    rec.error = String(e.message || e).slice(0, 300);
  }
  records.push(rec);
  console.log(records.length, rec.status ?? 'ERR', url, '—', rec.title ?? rec.error);
  fs.writeFileSync(path.join(out, 'pages.json'), JSON.stringify(records, null, 2));
  await sleep(1500);
}

fs.writeFileSync(path.join(out, 'external.json'), JSON.stringify([...external].map(([href, text]) => ({ href, text })), null, 2));
fs.writeFileSync(path.join(out, 'documents.json'), JSON.stringify([...docs].map(([href, text]) => ({ href, text })), null, 2));
fs.writeFileSync(path.join(out, 'queue-remaining.json'), JSON.stringify([...new Set(queue)].filter((u) => !seen.has(u)), null, 2));
console.log(`\nDone: ${records.length} pages, ${docs.size} documents, ${external.size} external links -> ${out}`);
await browser.close();
