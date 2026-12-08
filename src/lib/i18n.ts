import { useParams } from 'react-router-dom';

export type Lang = 'bn' | 'en';
export const LANGS: Lang[] = ['bn', 'en'];
export const isLang = (s: string | undefined): s is Lang => s === 'bn' || s === 'en';

/** Text in both languages. `en` may be missing where only Bangla exists officially. */
export type T = { bn: string; en?: string };
/** Text that always exists in both languages (UI chrome, categories). */
export type B = { bn: string; en: string };

export function useLang(): Lang {
  const { lang } = useParams();
  return isLang(lang) ? lang : 'bn';
}

/** Pick text for the UI language; returns the language actually used so callers can set lang="". */
export function pick(t: { bn?: string; en?: string } | string | undefined, lang: Lang): { text: string; lang: Lang } {
  if (!t) return { text: '', lang };
  if (typeof t === 'string') return { text: t, lang: detectLang(t) };
  if (lang === 'en' && t.en) return { text: t.en, lang: 'en' };
  if (lang === 'bn' && t.bn) return { text: t.bn, lang: 'bn' };
  return t.bn ? { text: t.bn, lang: 'bn' } : { text: t.en ?? '', lang: 'en' };
}

export function detectLang(s: string): Lang {
  const bn = (s.match(/[ঀ-৿]/g) || []).length;
  const latin = (s.match(/[A-Za-z]/g) || []).length;
  return bn >= latin * 0.5 && bn > 0 ? 'bn' : 'en';
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
export const toBnDigits = (s: string | number) => String(s).replace(/[0-9]/g, (d) => BN_DIGITS[Number(d)]);
export const num = (n: number | string, lang: Lang) => (lang === 'bn' ? toBnDigits(n) : String(n));

const MONTHS_BN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** ISO yyyy-mm-dd → "৮ ডিসেম্বর ২০২৬" / "8 Dec 2026" (no ambiguity between dd-mm and mm-dd). */
export function fmtDate(iso: string | undefined, lang: Lang): string {
  if (!iso) return lang === 'bn' ? 'তারিখ নেই' : 'No date';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m) return iso;
  if (lang === 'bn') return `${d ? toBnDigits(d) + ' ' : ''}${MONTHS_BN[m - 1]} ${toBnDigits(y)}`;
  return `${d ? d + ' ' : ''}${MONTHS_EN[m - 1]} ${y}`;
}

/** Swap the language segment of a path, keeping the rest of the route and the query. */
export function switchLangPath(pathname: string, search: string, to: Lang): string {
  const parts = pathname.split('/');
  if (isLang(parts[1])) parts[1] = to;
  else parts.splice(1, 0, to);
  return parts.join('/').replace(/\/$/, '') + search || `/${to}`;
}

/* ---------- UI strings ---------- */
const S = {
  siteName: { bn: 'জাতীয় রাজস্ব বোর্ড', en: 'National Board of Revenue' },
  siteSub: { bn: 'বাংলাদেশ · আয়কর, ভ্যাট ও কাস্টমস', en: 'Bangladesh · Income Tax, VAT and Customs' },
  conceptBar: {
    bn: 'স্বাধীন রিডিজাইন ধারণা — সরকারি ওয়েবসাইট নয়। আসল সেবার জন্য nbr.gov.bd ব্যবহার করুন।',
    en: 'Independent redesign concept — not an official website. For real services use nbr.gov.bd.',
  },
  aboutConcept: { bn: 'এই প্রকল্প সম্পর্কে', en: 'About this concept' },
  skip: { bn: 'মূল বিষয়ে যান', en: 'Skip to main content' },
  menu: { bn: 'মেনু', en: 'Menu' },
  close: { bn: 'বন্ধ', en: 'Close' },
  search: { bn: 'খুঁজুন', en: 'Search' },
  searchLabel: { bn: 'সেবা, ফরম, প্রজ্ঞাপন বা বিষয় খুঁজুন', en: 'Search services, forms, notices or topics' },
  searchPlaceholder: { bn: 'যেমন: ই-রিটার্ন, ব্যাগেজ রুলস, এসআরও ১২৫', en: 'e.g. e-Return, baggage rules, SRO 125' },
  switchTo: { bn: 'English', en: 'বাংলা' },
  switchToLabel: { bn: 'Switch to English', en: 'বাংলায় দেখুন' },
  home: { bn: 'প্রথম পাতা', en: 'Home' },
  services: { bn: 'সেবা', en: 'Services' },
  notices: { bn: 'প্রজ্ঞাপন ও নোটিশ', en: 'Notices' },
  documents: { bn: 'আইন, বিধি ও ফরম', en: 'Laws, rules & forms' },
  portals: { bn: 'অনলাইন সিস্টেম', en: 'Online systems' },
  offices: { bn: 'অফিস ও যোগাযোগ', en: 'Offices & contact' },
  about: { bn: 'এনবিআর সম্পর্কে', en: 'About NBR' },
  help: { bn: 'সাহায্য', en: 'Help' },
  sitemap: { bn: 'সাইটম্যাপ', en: 'Site map' },
  routeMap: { bn: 'পুরোনো লিংক ম্যাপ', en: 'Old link map' },
  opensOn: { bn: 'খুলবে', en: 'opens' },
  officialSite: { bn: 'সরকারি ওয়েবসাইট', en: 'official website' },
  leavingNote: { bn: 'এটি এনবিআরের আলাদা সরকারি সিস্টেমে খুলবে', en: 'This opens a separate official NBR system' },
  download: { bn: 'ডাউনলোড', en: 'Download' },
  openDoc: { bn: 'নথি খুলুন', en: 'Open document' },
  source: { bn: 'উৎস', en: 'Source' },
  issued: { bn: 'জারির তারিখ', en: 'Issued' },
  issuer: { bn: 'জারিকারী', en: 'Issued by' },
  ref: { bn: 'স্মারক/নম্বর', en: 'Reference' },
  type: { bn: 'ধরন', en: 'Type' },
  wing: { bn: 'বিভাগ', en: 'Wing' },
  year: { bn: 'বছর', en: 'Year' },
  all: { bn: 'সব', en: 'All' },
  clearFilters: { bn: 'সব ফিল্টার মুছুন', en: 'Clear all filters' },
  filters: { bn: 'ফিল্টার', en: 'Filters' },
  showFilters: { bn: 'ফিল্টার দেখান', en: 'Show filters' },
  hideFilters: { bn: 'ফিল্টার লুকান', en: 'Hide filters' },
  results: { bn: 'টি ফলাফল', en: 'results' },
  prev: { bn: 'আগের', en: 'Previous' },
  next: { bn: 'পরের', en: 'Next' },
  page: { bn: 'পৃষ্ঠা', en: 'Page' },
  onlyBn: { bn: 'শুধু বাংলায়', en: 'Bangla only' },
  onlyEn: { bn: 'শুধু ইংরেজিতে', en: 'English only' },
  sampleScope: { bn: 'নমুনা', en: 'Sample' },
  backToResults: { bn: 'ফলাফলে ফিরে যান', en: 'Back to results' },
  updated: { bn: 'তথ্য সংগ্রহ', en: 'Content captured' },
} satisfies Record<string, { bn: string; en: string }>;

export type StringKey = keyof typeof S;
export const t = (key: StringKey, lang: Lang) => S[key][lang];
