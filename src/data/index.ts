import { SCREENS, groupOf } from './screenList';
import documentsJson from './documents.json';
import noticesJson from './notices.json';
import officesJson from './offices.json';
import type { DocRecord, DocType, NoticeKind, NoticeRecord, Office, Wing } from './types';
import { CATEGORIES, PORTALS, SERVICES } from './services';
import type { Lang } from '../lib/i18n';

export const DOCUMENTS = (documentsJson as DocRecord[]).slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
// 92 captured notices carry only a file number as their English title (e.g. "12252"): treat that as no English title,
// so the Bangla title shows with a "Bangla only" tag instead of a bare number.
const numericOnly = (s?: string) => !!s && /^[\d\s./-]+$/.test(s);
export const NOTICES = (noticesJson as NoticeRecord[]).map((n) => (numericOnly(n.title.en) && n.title.bn ? { ...n, title: { bn: n.title.bn } } : n)).sort((a, b) => (b.date || '').localeCompare(a.date || '') || Number(b.serial || 0) - Number(a.serial || 0));
export const OFFICES = officesJson as Office[];
export { CATEGORIES, PORTALS, SERVICES };

export const CAPTURE_DATE = '2026-12-08';

export const DOC_TYPES: Record<DocType, { bn: string; en: string }> = {
  act: { bn: 'আইন', en: 'Act' },
  rule: { bn: 'বিধিমালা', en: 'Rules' },
  sro: { bn: 'এসআরও (প্রজ্ঞাপন)', en: 'SRO (notification)' },
  go: { bn: 'সাধারণ আদেশ', en: 'General order' },
  form: { bn: 'ফরম', en: 'Form' },
  paripatra: { bn: 'পরিপত্র', en: 'Paripatra (circular)' },
  publication: { bn: 'প্রকাশনা', en: 'Publication' },
  statistics: { bn: 'রাজস্ব পরিসংখ্যান', en: 'Revenue statistics' },
  baggage: { bn: 'ব্যাগেজ ও লাইসেন্সিং বিধি', en: 'Baggage and licensing rules' },
  ruling: { bn: 'অগ্রিম রুলিং', en: 'Advance ruling' },
  bond: { bn: 'বন্ড এনটাইটেলমেন্ট', en: 'Bond entitlement' },
  treaty: { bn: 'দ্বৈত কর পরিহার চুক্তি', en: 'Double taxation agreement' },
  charter: { bn: 'নাগরিক সনদ', en: 'Citizen charter' },
};
export const WINGS: Record<Wing, { bn: string; en: string }> = {
  'income-tax': { bn: 'আয়কর', en: 'Income tax' },
  vat: { bn: 'ভ্যাট', en: 'VAT' },
  customs: { bn: 'কাস্টমস', en: 'Customs' },
  excise: { bn: 'আবগারি', en: 'Excise' },
  general: { bn: 'সাধারণ', en: 'General' },
};
export const NOTICE_KINDS: Record<NoticeKind, { bn: string; en: string }> = {
  update: { bn: 'সর্বশেষ হালনাগাদ', en: 'Latest update' },
  press: { bn: 'প্রেস বিজ্ঞপ্তি', en: 'Press release' },
  news: { bn: 'সংবাদ ও মিডিয়া', en: 'News & media' },
  'public-notice': { bn: 'গণবিজ্ঞপ্তি', en: 'Public notice' },
  tender: { bn: 'দরপত্র ও নিলাম', en: 'Tender & auction' },
};
export const wingTag = (w: Wing) => (w === 'income-tax' ? 'it' : w === 'vat' ? 'vat' : w === 'customs' || w === 'excise' ? 'customs' : 'general');

/* ------------------------------------------------------------------ search */
const BN = '০১২৩৪৫৬৭৮৯';
export function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[০-৯]/g, (d) => String(BN.indexOf(d)))
    .replace(/[‌‍]/g, '')
    .replace(/[‐-―_/.,:;()[\]“”"'’‘|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
// Common equivalents people type (mixed script / acronyms / old names)
const SYNONYMS: [string, string[]][] = [
  ['vat', ['ভ্যাট', 'মূসক', 'mushak', 'musok', 'মূল্য সংযোজন']],
  ['tin', ['টিআইএন', 'etin', 'e tin']],
  ['bin', ['বিআইএন', 'ebin', 'e bin']],
  ['return', ['রিটার্ন', 'ereturn', 'e return']],
  ['sro', ['এসআরও', 'এস আর ও', 'প্রজ্ঞাপন']],
  ['customs', ['কাস্টমস', 'শুল্ক']],
  ['income tax', ['আয়কর', 'আয় কর', 'incometax']],
  ['paripatra', ['পরিপত্র', 'circular']],
  ['baggage', ['ব্যাগেজ', 'লাগেজ', 'luggage']],
  ['form', ['ফরম', 'ফর্ম']],
  ['challan', ['চালান', 'chalan', 'a chalan', 'এ চালান']],
];
export function expandQuery(q: string): string[] {
  const n = norm(q);
  const terms = n.split(' ').filter(Boolean);
  const out = new Set<string>([n]);
  for (const [k, vs] of SYNONYMS) {
    const group = [k, ...vs.map(norm)];
    if (group.some((g) => n.includes(g))) group.forEach((g) => out.add(n.replace(group.find((x) => n.includes(x))!, g)));
  }
  terms.forEach((t) => out.add(t));
  return [...out].filter((t) => t.length >= 2 || /\d/.test(t));
}

export type Hit =
  | { kind: 'service'; score: number; id: string; title: { bn: string; en?: string }; summary: { bn: string; en?: string }; to: string }
  | { kind: 'document'; score: number; doc: DocRecord }
  | { kind: 'notice'; score: number; notice: NoticeRecord }
  | { kind: 'office'; score: number; office: Office };

function scoreText(hay: string, q: string, variants: string[]): number {
  if (!hay) return 0;
  const h = norm(hay);
  if (h.includes(q)) return 10 + (h.startsWith(q) ? 3 : 0);
  let s = 0;
  const terms = q.split(' ');
  if (terms.length > 1 && terms.every((t) => h.includes(t))) s += 6;
  for (const v of variants) if (v !== q && v.length >= 2 && h.includes(v)) s += v.includes(' ') ? 4 : 2;
  return s;
}

export function search(q: string, _lang: Lang): Hit[] {
  const nq = norm(q);
  if (!nq) return [];
  const variants = expandQuery(q);
  const hits: Hit[] = [];
  for (const s of SERVICES) {
    const sc = scoreText(s.title.bn, nq, variants) * 2 + scoreText(s.title.en ?? '', nq, variants) * 2 + scoreText(s.keywords.join(' | '), nq, variants) * 1.5 + scoreText(s.summary.bn + ' ' + (s.summary.en ?? ''), nq, variants) * 0.5;
    if (sc > 0) hits.push({ kind: 'service', score: sc + 8, id: s.slug, title: s.title, summary: s.summary, to: `services/${s.category}/${s.slug}` });
  }
  for (const x of SCREENS) {
    const sc = scoreText(x.title.bn, nq, variants) * 2 + scoreText(x.title.en, nq, variants) * 2;
    if (sc > 0) hits.push({ kind: 'service', score: sc, id: `screen-${x.id}`, title: x.title, summary: groupOf(x.group).title, to: x.path });
  }
  for (const d of DOCUMENTS) {
    const sc = scoreText(`${d.title.bn ?? ''} ${d.title.en ?? ''}`, nq, variants) + scoreText(d.ref, nq, variants) * 1.5 + scoreText(`${DOC_TYPES[d.type].bn} ${DOC_TYPES[d.type].en}`, nq, variants) * 0.3;
    if (sc > 0) hits.push({ kind: 'document', score: sc, doc: d });
  }
  for (const n of NOTICES) {
    const sc = scoreText(`${n.title.bn ?? ''} ${n.title.en ?? ''}`, nq, variants) + (n.serial && nq === n.serial ? 20 : 0);
    if (sc > 0) hits.push({ kind: 'notice', score: sc, notice: n });
  }
  for (const o of OFFICES) {
    const sc = scoreText(`${o.name.bn ?? ''} ${o.name.en ?? ''}`, nq, variants) * 0.9;
    if (sc > 0) hits.push({ kind: 'office', score: sc, office: o });
  }
  return hits.sort((a, b) => b.score - a.score);
}

export const docById = (id?: string) => DOCUMENTS.find((d) => d.id === id);
export const noticeById = (id?: string) => NOTICES.find((n) => n.id === id);
