// Render docs/wireframes/src/wireframes.html to PNGs: 4 screens x 2 fidelities x 2 widths.
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = require(path.resolve(here, '../../portfolio/node_modules/playwright'));
const src = pathToFileURL(path.resolve(here, '../docs/wireframes/src/wireframes.html')).href;
const out = path.resolve(here, '../docs/wireframes');
const browser = await chromium.launch({ channel: 'chrome' });
for (const [w, tag] of [[1440, 'desktop'], [390, 'mobile']]) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  for (const screen of ['home-a', 'home-b', 'vat-a', 'vat-b']) for (const fi of ['low', 'mid']) {
    await page.goto(`${src}?screen=${screen}&fi=${fi}`);
    const file = path.join(out, `${fi}-${screen}-${tag}.png`);
    await page.screenshot({ path: file, fullPage: true });
    console.log(path.basename(file));
  }
  await page.close();
}
await browser.close();
