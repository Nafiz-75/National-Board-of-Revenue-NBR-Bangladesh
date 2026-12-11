// Dev probe: open a page of the built site and evaluate an expression. Usage: node tools/probe.mjs <path> "<js>" [width]
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.html': 'text/html', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
const b = await chromium.launch({ channel: 'chrome' });
const ctx = await b.newContext({ viewport: { width: +(process.argv[4] || 1920), height: 1000 } });
await ctx.route('http://concept.local/**', (route) => {
  const u = new URL(route.request().url());
  let f = path.join('dist', decodeURIComponent(u.pathname));
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = 'dist/index.html';
  route.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] || 'application/octet-stream' });
});
const p = await ctx.newPage();
const errs = []; p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', (e) => errs.push(String(e)));
await p.goto(`http://concept.local/${process.argv[2]}`, { waitUntil: 'networkidle' });
await p.waitForTimeout(1800);
console.log(JSON.stringify(await p.evaluate(process.argv[3]), null, 1));
if (errs.length) console.log('ERRORS', errs.slice(0, 5));
await b.close();
