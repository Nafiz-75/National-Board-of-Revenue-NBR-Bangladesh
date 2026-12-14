// Saves the audited pages that the 8 Dec capture missed (visible Chrome, ~1.5 s between requests).
// Usage: node tools/capture-screens.mjs <screens.json>   (screens.json: [{id,url}])
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.resolve(here, '../research/live-capture/2026-12-14/html');
fs.mkdirSync(out, { recursive: true });
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const browser = await chromium.launch({ channel: 'chrome', headless: false });
const page = await (await browser.newContext({ viewport: { width: 1363, height: 936 } })).newPage();
for (const s of list) {
  if (fs.existsSync(path.join(out, `${s.id}.html`))) continue;
  try {
    const res = await page.goto(s.url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(900);
    fs.writeFileSync(path.join(out, `${s.id}.html`), await page.content());
    console.log(s.id, res?.status(), (await page.title()).slice(0, 40));
  } catch (e) { console.log(s.id, 'ERR', String(e.message).split('\n')[0]); }
  await page.waitForTimeout(700);
}
await browser.close();
