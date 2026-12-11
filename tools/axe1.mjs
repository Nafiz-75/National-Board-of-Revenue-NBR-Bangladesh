import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
const [url, w] = [process.argv[2], +(process.argv[3] || 1440)];
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: w, height: 900 } }); const p = await ctx.newPage();
await p.goto(url); await p.waitForTimeout(+(process.argv[4]||1500));
const r = await new AxeBuilder({ page: p }).withTags(['wcag2aa']).analyze();
for (const v of r.violations) for (const n of v.nodes.slice(0, 6)) console.log(v.id, n.target.join(' '), (n.any[0] && n.any[0].message || '').slice(0, 140));
await b.close();
