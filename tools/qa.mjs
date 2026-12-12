// QA suite for the built concept. Run `npm run build && npm run preview` first, then: node tools/qa.mjs
// Writes research/qa/*.json (raw results) and research/qa/route-check.json (per-route summary for the inventory).
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import fs from 'node:fs';

const BASE = process.env.BASE_URL || 'http://localhost:5181';
const OUT = 'research/qa';
fs.mkdirSync(OUT + '/shots', { recursive: true });
const app = JSON.parse(fs.readFileSync('research/extracted/app-data.json', 'utf8'));
const docs = JSON.parse(fs.readFileSync('src/data/documents.json', 'utf8'));
const notices = JSON.parse(fs.readFileSync('src/data/notices.json', 'utf8'));
const pages = JSON.parse(fs.readFileSync('research/live-capture/2026-12-08/pages.json', 'utf8'));
const WIDTHS = process.env.QA_WIDTHS ? process.env.QA_WIDTHS.split(',').map(Number) : [360, 390, 768, 1024, 1440, 1920];
const only = process.argv[2]; // optional: run one section
const run = (name) => !only || only === name;

const browser = await chromium.launch({ channel: 'chrome' });
const ctxFor = (w, extra = {}) => browser.newContext({ viewport: { width: w, height: w < 800 ? 800 : 900 }, isMobile: w < 800, hasTouch: w < 800, ...extra });
const save = (n, d) => fs.writeFileSync(`${OUT}/${n}.json`, JSON.stringify(d, null, 1));
const summary = {};

// Every template, both languages
const sro = docs.find((d) => d.type === 'sro' && d.wing === 'customs' && d.ref);
const TEMPLATES = {
  'T01 Home': '', 'T02 Services index': 'services', 'T03 Category': 'services/vat', 'T04 Service guide': 'services/vat/registration',
  'T05 Document register': 'documents?type=sro&wing=customs', 'T06 Document detail': `documents/${sro.id}`, 'T07 Notice register': 'notices',
  'T08 Notice detail': `notices/${notices[0].id}`, 'T09 Online systems': 'portals', 'T10 Contact & offices': 'contact', 'T11 Help': 'help',
  'T12 About index': 'about', 'T13 Info page': 'about/mandate', 'T14 Search': 'search?q=vat', 'T14b Search (no results)': 'search?q=zzzqqq',
  'T15 Site map': 'sitemap', 'T16 Route map': 'route-map', 'T17 Not found': 'no-such-page', 'T18 About concept': 'about-this-concept', 'T19 Policies': 'about/policies',
  'T05b Register (empty filter)': 'documents?type=sro&q=zzzqqq',
};

/* ---------------------------------------------------------------- 1. responsive + axe */
if (run('templates')) {
  const results = [];
  for (const w of WIDTHS) {
    const ctx = await ctxFor(w);
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    for (const lang of ['bn', 'en']) for (const [tpl, r] of Object.entries(TEMPLATES)) {
      errs.length = 0;
      await page.goto(`${BASE}/${lang}${r ? '/' + r : ''}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(r ? 350 : 2800); // let entrance animations and control layout settle (axe reads mid-fade colours otherwise)
      const m = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        htmlLang: document.documentElement.lang, title: document.title, h1: document.querySelectorAll('h1').length,
        small: [...document.querySelectorAll('a, button, input, select, summary, [role=button]')].filter((el) => {
          const b = el.getBoundingClientRect(); if (!b.width || !b.height) return false;
          if (el.closest('p, li, td, dd') && el.tagName === 'A' && getComputedStyle(el).display === 'inline') return false; // inline text links: WCAG 2.5.8 exception
          return b.width < 24 || b.height < 24;
        }).map((el) => (el.textContent || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40)),
      }));
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      const row = { w, lang, tpl, route: r, ...m, consoleErrors: [...errs], axe: axe.violations.map((v) => ({ id: v.id, impact: v.impact, n: v.nodes.length, target: v.nodes.slice(0, 3).map((x) => x.target.join(' ')) })) };
      results.push(row);
      if (w === 390 || w === 1440) await page.screenshot({ path: `${OUT}/shots/${lang}_${tpl.split(' ')[0]}_${w}.png`, fullPage: true });
      const bad = row.overflow > 0 || row.consoleErrors.length || row.axe.length || row.h1 !== 1 || row.htmlLang !== lang || row.small.length > 0;
      console.log(bad ? 'FAIL' : 'ok  ', w, lang, tpl, bad ? JSON.stringify({ small: row.small, o: row.overflow, e: row.consoleErrors, axe: row.axe.map((a) => a.id + ':' + a.n), h1: row.h1, lang: row.htmlLang }) : '');
    }
    await ctx.close();
  }
  save('templates', results);
}

/* ---------------------------------------------------------------- 2. keyboard */
if (run('keyboard')) {
  const out = {};
  for (const w of [1440, 390]) {
    const ctx = await ctxFor(w, { isMobile: false, hasTouch: false });
    const page = await ctx.newPage();
    await page.goto(`${BASE}/bn`, { waitUntil: 'networkidle' });
    const stops = [];
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press('Tab');
      stops.push(await page.evaluate(() => {
        const el = document.activeElement; const cs = getComputedStyle(el); const b = el.getBoundingClientRect();
        return { tag: el.tagName, text: (el.getAttribute('aria-label') || el.textContent || el.getAttribute('placeholder') || '').trim().slice(0, 50),
          visibleFocus: (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2) || cs.boxShadow !== 'none', onScreen: b.width > 0 && b.height > 0 };
      }));
    }
    const res = { first: stops[0], stops, allVisible: stops.every((s) => s.visibleFocus), allNamed: stops.every((s) => s.text), allOnScreen: stops.every((s) => s.onScreen) };
    // skip link works
    await page.goto(`${BASE}/en/services`, { waitUntil: 'networkidle' });
    await page.keyboard.press('Tab'); await page.keyboard.press('Enter');
    res.skipLinkTarget = await page.evaluate(() => document.activeElement.id || document.activeElement.tagName);
    if (w === 390) {
      await page.goto(`${BASE}/en`, { waitUntil: 'networkidle' });
      await page.focus('.menu-toggle'); await page.keyboard.press('Enter');
      res.menuOpens = await page.locator('#mobile-menu').isVisible();
      res.menuExpanded = await page.getAttribute('.menu-toggle', 'aria-expanded');
      await page.keyboard.press('Escape');
      // The menu closes with a ~130 ms exit animation; wait (max 1 s) for it to leave the DOM.
      await page.locator('#mobile-menu').waitFor({ state: 'detached', timeout: 1000 }).catch(() => {});
      res.escapeCloses = !(await page.locator('#mobile-menu').isVisible());
      res.focusReturned = await page.evaluate(() => document.activeElement.classList.contains('menu-toggle'));
    }
    // filters by keyboard: register at 1440
    if (w === 1440) {
      await page.goto(`${BASE}/en/documents`, { waitUntil: 'networkidle' });
      await page.focus('#doc-q'); await page.keyboard.type('startup'); await page.keyboard.press('Enter');
      await page.waitForTimeout(300);
      res.keyboardFilterUrl = new URL(page.url()).search;
      // route change moves focus to h1
      await page.goto(`${BASE}/en`, { waitUntil: 'networkidle' });
      await page.click('a[href="/en/services"]');
      await page.waitForTimeout(200);
      res.focusAfterNav = await page.evaluate(() => document.activeElement.tagName);
    }
    out[w] = res;
    console.log('keyboard', w, JSON.stringify({ ...res, stops: undefined, first: res.first.text }));
    await ctx.close();
  }
  save('keyboard', out);
}

/* ---------------------------------------------------------------- 3. 200% zoom (1280 px window at 200% = 640 CSS px) */
if (run('zoom')) {
  const out = [];
  const ctx = await browser.newContext({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  for (const [tpl, r] of Object.entries(TEMPLATES)) for (const lang of ['bn', 'en']) {
    await page.goto(`${BASE}/${lang}${r ? '/' + r : ''}`, { waitUntil: 'networkidle' });
    const m = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      menuReachable: !!document.querySelector('.menu-toggle') && getComputedStyle(document.querySelector('.menu-toggle')).display !== 'none' || getComputedStyle(document.querySelector('.primary-nav')).display !== 'none',
      clipped: [...document.querySelectorAll('h1, h2, p, li, td, th, button, a')].filter((el) => !el.closest('.visually-hidden, .hide-sm-visual') && el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow === 'hidden').length,
    }));
    out.push({ tpl, lang, ...m });
    if (m.overflow > 0 || m.clipped || !m.menuReachable) console.log('ZOOM FAIL', tpl, lang, JSON.stringify(m));
  }
  await page.goto(`${BASE}/bn/services/income-tax/e-return`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${OUT}/shots/zoom200_bn_service.png`, fullPage: false });
  console.log('zoom', out.filter((o) => o.overflow > 0 || o.clipped || !o.menuReachable).length, 'failures of', out.length);
  save('zoom', out);
  await ctx.close();
}

/* ---------------------------------------------------------------- 4. language switch mid-journey + back/forward */
if (run('lang')) {
  const out = [];
  const ctx = await ctxFor(1440);
  const page = await ctx.newPage();
  for (const r of ['documents?type=sro&wing=customs&page=2', 'services/vat/registration', `documents/${sro.id}`, 'search?q=%E0%A6%B0%E0%A6%BF%E0%A6%9F%E0%A6%BE%E0%A6%B0%E0%A7%8D%E0%A6%A8&type=service', 'notices?kind=press&year=2026', 'contact?q=Dhaka']) {
    await page.goto(`${BASE}/en/${r}`, { waitUntil: 'networkidle' });
    const before = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, url: location.pathname + location.search }));
    await page.locator('a[hreflang]').filter({ visible: true }).first().click(); // topbar link at 1440, header button on phones
    await page.waitForTimeout(250);
    const after = await page.evaluate(() => ({ h1: document.querySelector('h1')?.textContent, url: location.pathname + location.search, lang: document.documentElement.lang }));
    const ok = after.url === before.url.replace(/^\/en/, '/bn') && after.lang === 'bn';
    out.push({ route: r, before, after, ok });
    console.log(ok ? 'ok  ' : 'FAIL', 'lang switch', r, '→', after.url, after.h1?.slice(0, 40));
  }
  // back/forward: filter → open record → back
  await page.goto(`${BASE}/en/documents`, { waitUntil: 'networkidle' });
  await page.click('input[name=type] >> nth=3'); // SRO
  await page.waitForTimeout(150);
  await page.click('input[name=wing] >> nth=3'); // customs
  await page.waitForTimeout(150);
  await page.click('.pager a[rel=next]');
  await page.waitForTimeout(150);
  const filtered = await page.evaluate(() => location.search);
  await page.click('.register li .r-title a >> nth=0');
  await page.waitForTimeout(200);
  const detail = await page.evaluate(() => location.pathname);
  await page.goBack(); await page.waitForTimeout(250);
  const back = await page.evaluate(() => ({ search: location.search, typeChecked: document.querySelectorAll('input[name=type]')[3].checked, wingChecked: document.querySelectorAll('input[name=wing]')[3].checked }));
  await page.goForward(); await page.waitForTimeout(200);
  const fwd = await page.evaluate(() => location.pathname);
  const bf = { filtered, detail, back, fwd, ok: back.search === filtered && back.typeChecked && back.wingChecked && fwd === detail };
  console.log(bf.ok ? 'ok  ' : 'FAIL', 'back/forward', JSON.stringify(bf));
  save('lang', { switches: out, backForward: bf });
  await ctx.close();
}

/* ---------------------------------------------------------------- 5. click counts for journeys J1–J8 */
if (run('journeys')) {
  const portal = (id) => app.portals.find((p) => p.id === id).url;
  const J = [
    { id: 'J1', name: 'File income-tax return', steps: [['task', 'services/income-tax/e-return'], ['handoff', portal('etaxnbr')]] },
    { id: 'J2', name: 'Get e-TIN', steps: [['task', 'services/income-tax/e-tin'], ['handoff', portal('etin')]] },
    { id: 'J3', name: 'Register for VAT (BIN)', steps: [['task', 'services/vat/registration'], ['handoff', portal('vat-online')]] },
    { id: 'J4', name: `Find customs SRO ${sro.ref.split('-')[0]}`, steps: [['search', `${sro.ref.split('-')[0]} customs`], ['file', sro.file]] },
    { id: 'J5', name: 'Baggage rules', steps: [['task', 'services/travel/baggage-rules'], ['firstfile']] },
    { id: 'J6', name: 'Pay tax with A-Chalan', steps: [['task', 'services/payments/a-chalan'], ['handoff', portal('a-chalan')]] },
    { id: 'J7', name: 'Find a field office', steps: [['nav', 'contact']] },
    { id: 'J8', name: 'File a GRS complaint', steps: [['link', 'help'], ['link', 'services/help/complaints'], ['handoff', portal('grs')]] },
  ];
  const out = [];
  for (const w of [1440, 390]) {
    const ctx = await ctxFor(w);
    const page = await ctx.newPage();
    for (const j of J) {
      await page.goto(`${BASE}/en`, { waitUntil: 'networkidle' });
      let clicks = 0; let ok = true; const trail = [];
      for (const [kind, arg] of j.steps) {
        try {
          if (kind === 'task') { await page.click(`.intents a[href="/en/${arg}"]`); clicks++; }
          else if (kind === 'nav' || kind === 'link') {
            const sel = `a[href="/en/${arg}"]`;
            if (kind === 'nav' && w < 900) { await page.click('.menu-toggle'); clicks++; await page.click(`#mobile-menu ${sel}`); }
            else if (kind === 'link') { await page.locator(sel).filter({ visible: true }).first().click(); }
            else await page.click(`.primary-nav ${sel}`);
            clicks++;
          } else if (kind === 'search') { await page.fill('main input[type=search]', arg); await page.keyboard.press('Enter'); clicks++; }
          else if (kind === 'handoff' || kind === 'file' || kind === 'firstfile') {
            await page.waitForTimeout(250);
            const loc = kind === 'firstfile' ? page.locator('main a[href^="https://nbr.gov.bd/uploads"]').filter({ visible: true }).first()
              : kind === 'handoff' ? page.locator('main .handoff a[href^="http"]').first()
              : page.locator('main .register a[href^="http"]').filter({ visible: true }).first();
            const href = await loc.getAttribute('href', { timeout: 3000 });
            if (kind !== 'firstfile' && decodeURI(href) !== decodeURI(arg)) throw new Error(`first ${kind} link is ${href}, expected ${arg}`);
            const visibleAboveFold = await loc.evaluate((el) => el.getBoundingClientRect().top < window.innerHeight);
            clicks++; trail.push({ final: href, aboveFold: visibleAboveFold });
          }
          await page.waitForLoadState('networkidle');
          trail.push(new URL(page.url()).pathname + new URL(page.url()).search);
        } catch (e) { ok = false; trail.push('ERROR ' + String(e.message).split('\n')[0]); break; }
      }
      out.push({ w, ...j, steps: undefined, clicks, ok, trail });
      console.log(ok ? 'ok  ' : 'FAIL', w, j.id, j.name, 'clicks=' + clicks, JSON.stringify(trail.slice(-1)));
    }
    await ctx.close();
  }
  save('journeys', out);
}

/* ---------------------------------------------------------------- 6. legacy redirects: every captured nbr.gov.bd URL typed on the concept */
if (run('legacy')) {
  const out = [];
  const ctx = await ctxFor(1440);
  const page = await ctx.newPage();
  const urls = [...new Set(pages.map((p) => p.url).filter((u) => /^https?:\/\/nbr\.gov\.bd\//.test(u)))];
  for (const u of urls) {
    const path = new URL(u).pathname.replace(/\/+/g, '/');
    await page.goto(BASE + path, { waitUntil: 'networkidle' });
    const r = await page.evaluate(() => ({ at: location.pathname + location.search + location.hash, notFound: !!document.querySelector('.not-found') }));
    out.push({ old: u, ...r });
  }
  const ok = out.filter((r) => !r.notFound).length;
  console.log('legacy redirects', ok, 'of', out.length, 'resolved');
  out.filter((r) => r.notFound).forEach((r) => console.log('   404', r.old));
  save('legacy', out);
  await ctx.close();
}

/* ---------------------------------------------------------------- 7. external links: every off-site href in the concept is an official/verified destination */
if (run('links')) {
  const ctx = await ctxFor(1440);
  const page = await ctx.newPage();
  const routes = ['', 'services', 'portals', 'contact', 'help', 'about', 'about/policies', 'about-this-concept',
    ...app.services.map((s) => `services/${s.category}/${s.slug}`), ...app.infoPages.map((p) => `about/${p.slug}`)];
  const allowedHosts = new Set([...app.portals.map((p) => new URL(p.url).hostname), 'nbr.gov.bd', 'www.nbr.gov.bd']);
  const office = JSON.parse(fs.readFileSync('src/data/offices.json', 'utf8'));
  office.forEach((o) => { try { if (o.website) allowedHosts.add(new URL(o.website).hostname); } catch { /* 'N/A' in source data */ } });
  const linkedFromNbr = new Set(JSON.parse(fs.readFileSync('research/live-capture/2026-12-08/external.json', 'utf8')).map((e) => { try { return new URL(e.href).hostname; } catch { return ''; } }));
  const found = new Map();
  for (const r of routes) {
    await page.goto(`${BASE}/en/${r}`, { waitUntil: 'networkidle' });
    const hrefs = await page.$$eval('a[href^="http"]', (as) => as.map((a) => ({ href: a.href, rel: a.rel, target: a.target, name: a.textContent.trim() + (a.querySelector('.visually-hidden')?.textContent ?? '') })));
    for (const h of hrefs) if (!h.href.startsWith(BASE)) found.set(h.href, { ...h, from: r });
  }
  const rows = [...found.values()].map((h) => {
    const host = new URL(h.href).hostname;
    // Photo attribution links (licence deed, Commons file page) are required by the licences; they are not service destinations.
    const attribution = ['commons.wikimedia.org', 'creativecommons.org'].includes(host);
    return { ...h, host, attribution, inPortalOrOfficeList: allowedHosts.has(host), linkedFromNbr: linkedFromNbr.has(host) || host === 'nbr.gov.bd', sameTab: !h.target, relExternal: h.rel.includes('external') };
  });
  const bad = rows.filter((r) => !r.inPortalOrOfficeList && !r.linkedFromNbr && !r.attribution);
  console.log('external links', rows.length, 'unique;', rows.filter((r) => r.inPortalOrOfficeList || r.linkedFromNbr).length, 'verified;', bad.length, 'other:');
  bad.forEach((b) => console.log('   ', b.href, 'from', b.from));
  save('links', rows);
  await ctx.close();
}

/* ---------------------------------------------------------------- per-route summary for the inventory */
if (!only || only === 'summary') {
  const t = JSON.parse(fs.readFileSync(`${OUT}/templates.json`, 'utf8'));
  for (const [tpl, r] of Object.entries(TEMPLATES)) {
    const rows = t.filter((x) => x.tpl === tpl);
    const pass = rows.every((x) => x.overflow <= 0 && !x.consoleErrors.length && !x.axe.length && x.h1 === 1);
    summary[r.split('?')[0]] = { template: tpl, result: pass ? `pass (${rows.length} checks: 5 widths × 2 languages, axe + overflow)` : 'fail' };
  }
  save('route-check', summary);
}
await browser.close();
