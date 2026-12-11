// Interaction checks on the built site: palette, audience tabs, orbit node links, route transition, keyboard. Screenshots to research/qa/shots/v5.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const OUT = 'research/qa/shots/v5'; fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const b = await chromium.launch({ channel: 'chrome' });
const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
await ctx.route('http://concept.local/**', (route) => {
  const u = new URL(route.request().url());
  let f = path.join('dist', decodeURIComponent(u.pathname));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = 'dist/index.html';
  route.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' });
});
const p = await ctx.newPage();
const errs = []; p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push(String(e)));
const ok = (name, cond, extra = '') => console.log(cond ? 'ok  ' : 'FAIL', name, extra);
await p.goto('http://concept.local/en', { waitUntil: 'networkidle' });
await p.waitForTimeout(2200);
await p.screenshot({ path: `${OUT}/i_home_fold.png` });
// palette
await p.keyboard.press('Control+k');
await p.waitForSelector('.palette');
ok('palette opens with Ctrl+K', await p.locator('.palette').isVisible());
ok('palette input focused', await p.evaluate(() => document.activeElement?.closest('.palette') !== null));
await p.keyboard.type('baggage');
await p.waitForTimeout(300);
const rows = await p.locator('.palette-row').count();
ok('palette finds results for "baggage"', rows > 0, `rows=${rows}`);
await p.screenshot({ path: `${OUT}/i_palette.png` });
await p.keyboard.press('Enter');
await p.waitForTimeout(1200);
ok('Enter navigates to first result', /\/en\/(services|documents|notices)/.test(p.url()), p.url());
await p.screenshot({ path: `${OUT}/i_after_nav.png` });
// slash opens palette, Esc closes and restores
await p.keyboard.press('/');
ok('"/" opens palette', await p.locator('.palette').isVisible());
await p.keyboard.press('Escape');
await p.waitForTimeout(400);
ok('Esc closes palette', (await p.locator('.palette').count()) === 0);
// audience tabs
await p.goto('http://concept.local/en', { waitUntil: 'networkidle' });
await p.waitForTimeout(1500);
const biz = p.getByRole('tab', { name: 'Business owner' });
await biz.scrollIntoViewIfNeeded();
await biz.click();
await p.waitForTimeout(700);
const titles = await p.locator('.intents .task-body b').allTextContents();
ok('Business tab shows VAT tasks', titles.some((t) => /VAT/i.test(t)), titles.slice(0, 3).join(' | '));
await p.keyboard.press('ArrowRight');
await p.waitForTimeout(600);
ok('ArrowRight moves to next tab', (await p.locator('.intent-tab[aria-selected=true]').textContent()) === 'Importer or exporter');
await p.locator('.intents').screenshot({ path: `${OUT}/i_intents.png` });
// orbit node link
await p.evaluate(() => window.scrollTo(0, 0));
await p.waitForTimeout(600);
const node = p.locator('.orbit-node', { hasText: 'VAT' });
ok('orbit node is a link', (await node.getAttribute('href'))?.endsWith('/en/services/vat'));
await node.focus();
ok('orbit node focusable', await p.evaluate(() => document.activeElement?.classList.contains('orbit-node')));
// sticky header condenses
await p.evaluate(() => window.scrollTo(0, 900));
await p.waitForTimeout(700);
ok('header condensed on scroll', await p.evaluate(() => document.querySelector('.site-header').classList.contains('is-scrolled')));
ok('header sticky', await p.evaluate(() => document.querySelector('.site-header').getBoundingClientRect().top === 0));
console.log(errs.length ? 'ERRORS ' + errs.slice(0, 4).join(' || ') : 'no console errors');
await b.close();
