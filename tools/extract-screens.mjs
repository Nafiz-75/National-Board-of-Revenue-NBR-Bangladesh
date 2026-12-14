// Reads the saved nbr.gov.bd pages for the 172 audited screens and writes their main content as blocks.
// No network: pages are parsed with DOMParser, scripts never run. Usage: node tools/extract-screens.mjs
import fs from 'node:fs';
import { chromium } from 'playwright';

const root = new URL('../research/', import.meta.url);
const screens = JSON.parse(fs.readFileSync(new URL('audit-screens.json', root), 'utf8'));
const cap = new URL('live-capture/2026-12-08/', root);
const pages = JSON.parse(fs.readFileSync(new URL('pages.json', cap), 'utf8'));
const files = fs.readdirSync(new URL('html/', cap));
const key = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+/g, '/').replace(/\/$/, '');
const fileFor = (s) => {
  const later = new URL(`live-capture/2026-12-14/html/${s.id}.html`, root);
  if (fs.existsSync(later)) return later;
  const i = pages.findIndex((p) => key(p.url) === key(s.url));
  const name = files.find((f) => Number(f.split('_')[0]) === i);
  return name ? new URL(`html/${name}`, cap) : null;
};

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
const out = {};
for (const s of screens) {
  const f = fileFor(s);
  if (!f) { out[s.id] = { missing: true }; continue; }
  if (s.id === '001') out.survey = await page.evaluate((src) => {
    const doc = new DOMParser().parseFromString(src, 'text/html');
    const clean = (t) => (t || '').replace(/\s+/g, ' ').trim();
    return [...doc.querySelectorAll('#allForm .rep')].map((step) => [...step.querySelectorAll('input,select,textarea,h4,h5,h6,label,th,td,p,strong,b')].map((e) => {
      if (e.tagName === 'SELECT') return { k: 'select', name: e.name, options: [...e.options].map((o) => clean(o.textContent)) };
      if (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA') return e.type === 'hidden' ? null : { k: 'input', name: e.name, type: e.type, ph: e.placeholder || '', value: e.type === 'radio' || e.type === 'checkbox' ? e.value : undefined, label: e.type === 'radio' || e.type === 'checkbox' ? clean((e.closest('label') || {}).textContent || (e.nextSibling || {}).textContent || (e.parentElement || {}).textContent).slice(0, 120) : undefined };
      if (e.querySelector('input,select,textarea,label,th,td,p')) return null;
      const t = clean(e.textContent); return t ? { k: 'text', tag: e.tagName, t } : null;
    }).filter(Boolean));
  }, fs.readFileSync(f, 'utf8'));
  out[s.id] = await page.evaluate(({ src, url }) => {
    const doc = new DOMParser().parseFromString(src, 'text/html');
    const clean = (t) => (t || '').replace(/ /g, ' ').replace(/[\t ]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
    const abs = (h) => { try { return new URL(h, url).href; } catch { return ''; } };
    const SPAM = /mpo88|sl88|rp55|conecta\.gov\.mz|freevisitorcounters/i;
    doc.querySelectorAll('script,style,noscript,#alert,header,footer,div.column-left,div.column-right,.modal').forEach((e) => e.remove());
    doc.querySelectorAll('a').forEach((a) => { if (SPAM.test(a.textContent + a.getAttribute('href'))) a.remove(); });
    const title = clean((doc.querySelector('.page-title h1, .page-title h4, .page-title h2') || {}).textContent);
    const mains = [...doc.querySelectorAll('.page-title ~ section, section.services-section, .page-wrapper > section:not(.page-title)')];
    const main = mains.find((m) => clean(m.textContent).length > 0) || doc.querySelector('.page-wrapper') || doc.body;
    main.querySelectorAll('.page-title').forEach((e) => e.remove());
    const linkOf = (el) => [...el.querySelectorAll('a[href]')].map((a) => ({ t: clean(a.textContent), h: abs(a.getAttribute('href')) })).filter((l) => l.h && !/#$/.test(l.h) && !/^javascript/i.test(l.h));
    const blocks = [];
    const push = (b) => blocks.push(b);
    const INLINE = new Set(['A', 'B', 'I', 'U', 'EM', 'STRONG', 'SPAN', 'FONT', 'SUP', 'SUB', 'BR', 'SMALL']);
    const walk = (el) => {
      for (const c of el.children) {
        const tag = c.tagName;
        if (tag === 'TABLE' && !c.querySelector('table')) {
          const rows = [...c.querySelectorAll('tr')].map((tr) => [...tr.children].map((td) => {
            const cell = { t: clean(td.textContent) };
            const l = linkOf(td); if (l.length) cell.l = l;
            const img = td.querySelector('img[src]'); if (img) cell.img = abs(img.getAttribute('src'));
            if (tr.querySelector('th')) cell.th = 1;
            return cell;
          })).filter((r) => r.some((x) => x.t || x.l || x.img));
          if (rows.length) push({ k: 'table', rows });
        } else if (/^H[1-6]$/.test(tag)) {
          const t = clean(c.textContent); if (t) push({ k: 'h', t, l: linkOf(c) });
        } else if (tag === 'UL' || tag === 'OL') {
          const item = (li) => {
            const subs = [...li.querySelectorAll(':scope > ul > li, :scope > ol > li')];
            if (!subs.length) return { t: clean(li.textContent), l: linkOf(li) };
            const own = li.cloneNode(true); own.querySelectorAll('ul,ol').forEach((u) => u.remove());
            return { t: clean(own.textContent), l: linkOf(own), sub: subs.map(item).filter((x) => x.t) };
          };
          const items = [...c.children].map(item).filter((x) => x.t || x.l.length || x.sub);
          if (items.length) push({ k: 'list', items });
        } else if (tag === 'IMG') { if (c.getAttribute('src')) push({ k: 'img', src: abs(c.getAttribute('src')), alt: c.getAttribute('alt') || '' }); }
        else if (tag === 'IFRAME') push({ k: 'video', src: abs(c.getAttribute('src') || '') });
        else if (['INPUT', 'SELECT', 'TEXTAREA'].includes(tag)) {
          if (c.type !== 'hidden') push({ k: 'field', name: c.name, type: c.type, ph: c.placeholder || '', options: tag === 'SELECT' ? [...c.options].map((o) => clean(o.textContent)) : undefined });
        } else if (tag === 'LABEL') { const t = clean(c.textContent); if (t) push({ k: 'label', t }); walk(c); }
        else if (tag === 'A' || tag === 'P' || [...c.children].every((x) => INLINE.has(x.tagName))) {
          if (c.querySelector('img,iframe,input,select')) { walk(c); }
          const t = clean(c.textContent);
          const l = tag === 'A' ? (c.getAttribute('href') && !/#$/.test(c.href) ? [{ t, h: abs(c.getAttribute('href')) }] : []) : linkOf(c);
          if (t || l.length) push({ k: 'p', t, ...(l.length ? { l } : {}) });
          else if (!c.querySelector('img,iframe,input,select')) walk(c);
        } else walk(c);
      }
    };
    walk(main);
    return { title, blocks };
  }, { src: fs.readFileSync(f, 'utf8'), url: s.url });
}
await browser.close();
fs.writeFileSync(new URL('extracted/screens-raw.json', root), JSON.stringify(out));
console.log('screens', Object.keys(out).length, 'missing', Object.values(out).filter((x) => x.missing).length);
