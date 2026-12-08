// One more GET per official portal host that failed the 8 Dec bulk check (30 s timeout). Writes research/live-capture/2026-12-08/portal-recheck.json
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const { request } = require(path.resolve(here, '../../portfolio/node_modules/playwright'));
const app = JSON.parse(fs.readFileSync('research/extracted/app-data.json', 'utf8'));
const checks = JSON.parse(fs.readFileSync('src/data/portal-checks.json', 'utf8'));
const out = {};
const ctx = await request.newContext({ timeout: 30000 });
const ctxInsecure = await request.newContext({ timeout: 30000, ignoreHTTPSErrors: true });
for (const p of app.portals) {
  const host = new URL(p.url).hostname;
  const c = checks[host];
  if (c && c.status && c.status < 400) continue;
  if (out[host]) continue;
  const r = { url: p.url, at: new Date().toISOString() };
  try { const res = await ctx.get(p.url, { maxRedirects: 5 }); r.status = res.status(); }
  catch (e) {
    r.error = String(e.message).split('\n')[0].slice(0, 140);
    if (/certificate/i.test(r.error)) { try { const res = await ctxInsecure.get(p.url); r.statusIgnoringCert = res.status(); } catch (e2) { r.errorIgnoringCert = String(e2.message).split('\n')[0].slice(0, 100); } }
  }
  out[host] = r; console.log(host, JSON.stringify(r));
  await new Promise((s) => setTimeout(s, 1500));
}
fs.writeFileSync('research/live-capture/2026-12-08/portal-recheck.json', JSON.stringify(out, null, 1));
await ctx.dispose(); await ctxInsecure.dispose();
