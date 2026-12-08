// Resume/extend the live capture quickly (no full waits, few screenshots).
// Usage: node tools/capture-resume.mjs [maxNewPages]
// Reads research/live-capture/2026-12-08/pages.json, continues crawling nbr.gov.bd,
// captures /ban twins of menu pages, and checks each external host once.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = require(path.resolve(here, '../../portfolio/node_modules/playwright'));
const out = path.resolve(here, '../research/live-capture/2026-12-08');
const MAX = Number(process.argv[2] || 220);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slug = (u) => u.replace(/^https?:\/\//, '').replace(/[^a-z0-9]+/gi, '_').slice(0, 120);
const sameSite = (u) => { try { return /(^|\.)nbr\.gov\.bd$/.test(new URL(u).hostname) && new URL(u).hostname === 'nbr.gov.bd'; } catch { return false; } };
// Crawler-trap guard: relative hrefs on nbr.gov.bd stack onto the current path
// (e.g. /about-us/photo-album/e-services/vatcalculator/eng) and still return 200.
const isTrap = (u) => { try { if (/efd_controller|ERROR:|%3C|<div/i.test(u)) return true; { const m = new URL(u).pathname.match(/\/(\d+)\/(eng|ban)$/); if (m && Number(m[1]) >= 40 && Number(m[1]) % 20 === 0) return true; } const segs = new URL(u).pathname.split('/').filter(Boolean); const lang = segs.filter((s) => s === 'eng' || s === 'ban').length; return segs.length > 5 || lang > 1 || /\/(eng|ban)\/./.test(new URL(u).pathname) || /.\/(e-services\/vatcalculator|information-library\/[^/]+)\/(eng|ban)$/.test(new URL(u).pathname.replace(/^\/(information-library|e-services)\//, '/x/')); } catch { return true; } };
const isDoc = (u) => /\.(pdf|docx?|xlsx?|zip|jpe?g|png|gif)(\?|$)/i.test(u);

const records = JSON.parse(fs.readFileSync(path.join(out, 'pages.json'), 'utf8'));
const seen = new Set(records.map((r) => r.url));
const navOrder = [];
const queue = [];
for (const r of records) for (const l of r.links || []) {
  const h = l.href.split('#')[0];
  if (!sameSite(h) || isDoc(h) || isTrap(h) || seen.has(h)) continue;
  (l.region === 'nav' ? navOrder : queue).push(h);
}
// Bangla twins of nav pages
const home = records[0];
const twins = (home.links || []).filter((l) => l.region === 'nav' && sameSite(l.href) && /\/eng$/.test(l.href)).map((l) => l.href.replace(/\/eng$/, '/ban'));
const order = [...new Set(['https://nbr.gov.bd/ban', ...navOrder, ...twins, ...queue])].filter((u) => !seen.has(u));

// Template screenshots: first page seen for each path "shape"
const shotShapes = new Set(records.map((r) => shape(r.url)));
function shape(u) { try { const p = new URL(u).pathname.split('/').filter(Boolean); return p.slice(0, 2).map((s) => (/^\d+$/.test(s) ? ':n' : s)).join('/') + '|' + (p.at(-1) || ''); } catch { return u; } }

const browser = await chromium.launch({ channel: 'chrome', headless: false });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
let added = 0;
while (order.length && added < MAX) {
  const url = order.shift();
  if (seen.has(url)) continue;
  seen.add(url);
  const rec = { url, capturedAt: new Date().toISOString() };
  try {
    const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 });
    await sleep(700);
    rec.status = resp?.status();
    rec.finalUrl = page.url();
    rec.title = await page.title();
    rec.lang = await page.evaluate(() => document.documentElement.lang);
    rec.h1 = await page.evaluate(() => [...document.querySelectorAll('h1,h2,h3,.panel-heading,.page-title')].slice(0, 8).map((h) => h.innerText.trim()).filter(Boolean));
    rec.rows = await page.evaluate(() => document.querySelectorAll('table tbody tr').length);
    rec.pager = await page.evaluate(() => [...document.querySelectorAll('.pagination a, a[href*="page"]')].map((a) => a.href).slice(0, 30));
    rec.links = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => ({
      text: (a.innerText || a.title || '').trim().replace(/\s+/g, ' ').slice(0, 200), href: a.href,
      region: a.closest('header,nav,.navbar,#menu') ? 'nav' : a.closest('footer') ? 'footer' : 'main' })));
    rec.mainText = await page.evaluate(() => (document.querySelector('.col-md-6, .col-md-9, main, #content, .content') || document.body).innerText.slice(0, 2500));
    const name = String(records.length).padStart(3, '0') + '_' + slug(url);
    fs.writeFileSync(path.join(out, 'html', name + '.html'), await page.content());
    const sh = shape(url);
    if (!shotShapes.has(sh) && rec.status === 200) {
      shotShapes.add(sh);
      await page.screenshot({ path: path.join(out, 'shots', name + '_1440.png'), fullPage: true }).catch(() => {});
    }
    for (const l of rec.links) {
      const h = l.href.split('#')[0];
      if (sameSite(h) && !isDoc(h) && !isTrap(h) && !seen.has(h)) { if (l.region === 'main') order.unshift(h); else order.push(h); }
    }
  } catch (e) { rec.error = String(e.message || e).slice(0, 300); }
  records.push(rec); added++;
  console.log(records.length, rec.status ?? 'ERR', url, '|', (rec.h1 || [])[0] || rec.error || '');
  fs.writeFileSync(path.join(out, 'pages.json'), JSON.stringify(records, null, 2));
  await sleep(1000);
}
fs.writeFileSync(path.join(out, 'pages.json'), JSON.stringify(records, null, 2));
fs.writeFileSync(path.join(out, 'queue-remaining.json'), JSON.stringify([...new Set(order)].filter((u) => !seen.has(u)), null, 2));

// External handoff check: one GET per external host (root path of linked URL)
const ext = new Map();
const docs = new Map();
for (const r of records) for (const l of r.links || []) {
  const h = l.href.split('#')[0];
  if (!/^https?:/.test(h)) continue;
  if (sameSite(h)) { if (isDoc(h)) docs.set(h, { text: l.text, from: r.url }); continue; }
  if (!ext.has(h)) ext.set(h, { text: l.text, from: r.url });
}
const hosts = new Map();
for (const [h, v] of ext) { const host = new URL(h).host; if (!hosts.has(host)) hosts.set(host, { sample: h, ...v }); }
const results = [];
for (const [host, v] of hosts) {
  const res = { host, sample: v.sample, label: v.text, from: v.from };
  try { const r = await ctx.request.get(v.sample, { timeout: 15000, maxRedirects: 5 }); res.status = r.status(); res.finalUrl = r.url(); }
  catch (e) { res.error = String(e.message || e).split('\n')[0].slice(0, 160); }
  results.push(res); console.log('EXT', res.status ?? 'ERR', host, res.error || '');
}
fs.writeFileSync(path.join(out, 'external-check.json'), JSON.stringify(results, null, 2));
fs.writeFileSync(path.join(out, 'external.json'), JSON.stringify([...ext].map(([href, v]) => ({ href, ...v })), null, 2));
fs.writeFileSync(path.join(out, 'documents.json'), JSON.stringify([...docs].map(([href, v]) => ({ href, ...v })), null, 2));
console.log(`\nDone: ${records.length} pages total, ${docs.size} documents, ${ext.size} external URLs on ${hosts.size} hosts`);
await browser.close();
