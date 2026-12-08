// Capture interaction states on the live nbr.gov.bd that a crawl misses.
// Usage: node tools/capture-states.mjs   (opens visible Chrome; ~2 minutes)
// Output: research/live-capture/2026-12-08/states/ (PNGs + states.json)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = require(path.resolve(here, '../../portfolio/node_modules/playwright'));
const out = path.resolve(here, '../research/live-capture/2026-12-08/states');
fs.mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = {};
const browser = await chromium.launch({ channel: 'chrome', headless: false });

async function newPage(w, h) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800 });
  return ctx.newPage();
}
async function go(p, url) { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 40000 }); await sleep(2500); }

// 1. Overflow and above-the-fold content at the test widths
log.widths = {};
for (const w of [360, 390, 768, 1024, 1440]) {
  const p = await newPage(w, w < 800 ? 800 : 900);
  await go(p, 'https://nbr.gov.bd/');
  log.widths[w] = await p.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
    pageHeight: document.documentElement.scrollHeight,
    metaViewport: document.querySelector('meta[name=viewport]')?.content ?? null,
    visibleSearchInputs: [...document.querySelectorAll('input')].filter((i) => i.offsetParent && /search|q|bin/i.test(i.name + i.placeholder + i.id + i.className)).map((i) => i.placeholder || i.name || i.id),
    menuButtonVisible: !!document.querySelector('#menu-button') && getComputedStyle(document.querySelector('#menu-button')).display !== 'none',
  }));
  await p.screenshot({ path: path.join(out, `home_${w}_fold.png`) });
  await p.context().close();
}

// 2. Mobile menu: open it, then open "eServices" submenu, then "Income Tax"
{
  const p = await newPage(390, 844);
  await go(p, 'https://nbr.gov.bd/');
  const steps = [];
  try {
    await p.locator('#menu-button').first().click({ timeout: 5000 }); await sleep(800);
    steps.push('tap MENU'); await p.screenshot({ path: path.join(out, 'mobile_menu_open_390.png'), fullPage: false });
    log.mobileMenuItems = await p.evaluate(() => [...document.querySelectorAll('#cssmenu > ul > li > a, nav ul > li > a')].filter((a) => a.offsetParent).map((a) => a.innerText.trim()).filter(Boolean).slice(0, 30));
    const eserv = p.locator('li.has-sub', { hasText: 'eServices' }).first();
    await eserv.locator('.submenu-button').first().click({ timeout: 5000 }); await sleep(800);
    steps.push('tap eServices +'); await p.screenshot({ path: path.join(out, 'mobile_menu_eservices_390.png') });
    const it = eserv.locator('li.has-sub', { hasText: 'Income Tax' }).first();
    await it.locator('.submenu-button').first().click({ timeout: 5000 }); await sleep(800);
    steps.push('tap Income Tax +'); await p.screenshot({ path: path.join(out, 'mobile_menu_incometax_390.png') });
    log.mobileIncomeTaxItems = await it.evaluate((li) => [...li.querySelectorAll('ul a')].map((a) => `${a.innerText.trim()} -> ${a.href}`));
  } catch (e) { steps.push('ERROR ' + String(e.message).split('\n')[0]); }
  log.mobileMenuSteps = steps;
  await p.context().close();
}

// 3. Desktop dropdown on hover: eServices > Income Tax
{
  const p = await newPage(1440, 900);
  await go(p, 'https://nbr.gov.bd/');
  try {
    await p.locator('li.has-sub > a', { hasText: 'eServices' }).first().hover(); await sleep(700);
    await p.locator('li.has-sub > a', { hasText: 'Income Tax' }).first().hover(); await sleep(700);
    await p.screenshot({ path: path.join(out, 'desktop_eservices_hover_1440.png') });
    log.desktopHover = 'ok';
  } catch (e) { log.desktopHover = 'ERROR ' + String(e.message).split('\n')[0]; }
  // 4. Language switch from a deep page
  const deep = ['https://nbr.gov.bd/form/income-tax/eng', 'https://nbr.gov.bd/regulations/sros/vat-sros/eng', 'https://nbr.gov.bd/faq/income-tax-faq/eng'];
  log.langSwitch = [];
  for (const u of deep) {
    await go(p, u);
    const before = await p.evaluate(() => document.querySelector('h1, .page-title h1, .page-title')?.innerText.trim());
    const link = p.locator('a', { hasText: 'বাংলা' }).first();
    const href = await link.getAttribute('href').catch(() => null);
    await Promise.all([p.waitForLoadState('domcontentloaded').catch(() => {}), link.click({ timeout: 5000 }).catch(() => {})]);
    await sleep(2500);
    const after = await p.evaluate(() => ({ url: location.href, heading: document.querySelector('h1, .page-title')?.innerText.trim().slice(0, 120) }));
    log.langSwitch.push({ from: u, headingBefore: before, rawHref: href, landedOn: after.url, headingAfter: after.heading });
  }
  await p.screenshot({ path: path.join(out, 'after_language_switch_1440.png') });
  // 5. Bangla homepage: what language does the switch back offer, and does /ban preserve anything
  await go(p, 'https://nbr.gov.bd/ban');
  log.banHome = await p.evaluate(() => ({ title: document.title, lang: document.documentElement.lang, englishLink: [...document.querySelectorAll('a')].find((a) => /english/i.test(a.innerText))?.getAttribute('href') }));
  await p.screenshot({ path: path.join(out, 'home_ban_1440.png'), fullPage: false });
  // 6. A nonexistent page
  const r = await p.goto('https://nbr.gov.bd/this-page-does-not-exist/eng', { waitUntil: 'domcontentloaded' });
  await sleep(1500);
  log.notFound = { status: r?.status(), title: await p.title() };
  await p.screenshot({ path: path.join(out, 'not_found_1440.png') });
  // 7. Keyboard: tab through the first 15 stops on the homepage
  await go(p, 'https://nbr.gov.bd/');
  log.keyboard = [];
  for (let i = 0; i < 15; i++) {
    await p.keyboard.press('Tab'); await sleep(120);
    log.keyboard.push(await p.evaluate(() => {
      const a = document.activeElement; if (!a) return null;
      const s = getComputedStyle(a);
      return { tag: a.tagName, text: (a.innerText || a.getAttribute('aria-label') || a.title || '').trim().slice(0, 40), outline: s.outlineStyle + ' ' + s.outlineWidth, visible: !!a.offsetParent };
    }));
  }
  await p.screenshot({ path: path.join(out, 'keyboard_tab15_1440.png') });
  await p.context().close();
}

fs.writeFileSync(path.join(out, 'states.json'), JSON.stringify(log, null, 2));
console.log(JSON.stringify(log, null, 2));
await browser.close();
