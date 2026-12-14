// Old nbr.gov.bd URL → new route. Used by the /route-map page and by legacy-path redirects.
import { SERVICES } from './services';
import { INFO_PAGES } from './institution';
import { SCREENS } from './screenList';

export interface RouteMapRow { old: string; to: string; how: 'redirect' | 'merged' | 'handoff' | 'external-kept' | 'retired' ; note?: string }

const R = (old: string, to: string, how: RouteMapRow['how'] = 'redirect', note?: string): RouteMapRow => ({ old, to, how, note });

const REGISTERS: [string, string][] = [
  ['regulations/acts/finance-acts', 'documents?type=act&wing=general&q=finance'],
  ['regulations/acts/vat-acts', 'documents?type=act&wing=vat'],
  ['regulations/acts/customs-acts', 'documents?type=act&wing=customs'],
  ['regulations/acts/income-tax-acts', 'documents?type=act&wing=income-tax'],
  ['regulations/acts/excise-acts', 'documents?type=act&wing=excise'],
  ['regulations/acts/other-relevant-acts', 'documents?type=act&wing=general'],
  ['regulations/rules/vat-rules', 'documents?type=rule&wing=vat'],
  ['regulations/rules/income-tax-rules', 'documents?type=rule&wing=income-tax'],
  ['regulations/rules/customs-rules', 'documents?type=rule&wing=customs'],
  ['regulations/rules/excise-rules', 'documents?type=rule&wing=excise'],
  ['regulations/rules/other-relevant-rules', 'documents?type=rule&wing=general'],
  ['regulations/sros/vat-sros', 'documents?type=sro&wing=vat'],
  ['regulations/sros/income-tax-sros', 'documents?type=sro&wing=income-tax'],
  ['regulations/sros/customs-sros', 'documents?type=sro&wing=customs'],
  ['regulations/sros/excise-sros', 'documents?type=sro&wing=excise'],
  ['regulations/sros/other-relevant-sros', 'documents?type=sro&wing=general'],
  ['regulations/gos/vat-gos', 'documents?type=go&wing=vat'],
  ['regulations/gos/income-tax-gos', 'documents?type=go&wing=income-tax'],
  ['regulations/gos/customs-gos', 'documents?type=go&wing=customs'],
  ['regulations/gos/excise-gos', 'documents?type=go&wing=excise'],
  ['information-library/ARBD', 'documents?type=ruling'],
  ['information-library/BEBD', 'documents?type=bond'],
  ['information-library/baggage-rules', 'services/travel/baggage-rules'],
  ['form/vat/vat-1991', 'documents?type=form&wing=vat'],
  ['form/vat/vat-2012', 'documents?type=form&wing=vat'],
  ['form/income-tax', 'documents?type=form&wing=income-tax'],
  ['form/other-relevant-forms', 'documents?type=form&wing=general'],
  ['information-library/latest_updates', 'notices?kind=update'],
  ['information-library/press-notes', 'notices?kind=press'],
  ['information-library/news-media', 'notices?kind=news'],
  ['information-library/publicnotice', 'notices?kind=public-notice'],
  ['information-library/tendernotice', 'notices?kind=tender'],
];

/** Families of old detail/archive URLs, matched by pattern (path without host, ending /eng or /ban). */
export const PATTERNS: { re: string; to: string; how: RouteMapRow['how']; note: string }[] = [
  { re: '^(frontend_controllers/efd_controller/index)$', to: 'records/efd-businesses', how: 'redirect', note: 'EFD/SDC business list' },
  { re: '^information-library/apafieldoffice-details/', to: 'innovation/apa-field-offices', how: 'merged', note: 'APA field-office detail pages' },
  { re: '^information-library/(tender-notice|tendernotice)', to: 'notices?kind=tender', how: 'merged', note: 'Tender notice archive' },
  { re: '^information-library/notice-apa', to: 'innovation/apa', how: 'merged', note: 'APA notices' },
  { re: '^information-library/publicnotice-details/(income-tax|vat|customs|others)', to: 'notices?kind=public-notice', how: 'merged', note: 'Public notice by wing' },
  { re: '^about-us/photo-album-details/', to: 'media/albums', how: 'merged', note: 'Photo albums' },
  { re: '^taxtypes/vat-compliance-guides/details/', to: 'help/vat-guides', how: 'merged', note: 'VAT compliance guide details' },
  { re: '^budget/', to: 'budget', how: 'merged', note: 'Budget sub-pages' },
  { re: '^project/', to: 'explore/projects', how: 'merged', note: 'Project pages' },
  { re: '^(events-details|events)', to: 'media/events', how: 'merged', note: 'Event pages (latest 2015)' },
  { re: '^(grs1_details|see-more-grs1)', to: 'rti/secondary', how: 'merged', note: 'RTI detail pages' },
  { re: '^eservices/\\d+', to: 'portals/all', how: 'merged', note: 'Home page e-service tiles' },
  { re: '^information-library/(prlbd|passport|exbangladeshleave|rrlbd|JLBD|DOO|TransferPosting)', to: 'explore/staff', how: 'merged', note: 'Staff orders' },
  { re: '^all-faq/', to: 'help/faq', how: 'merged', note: 'FAQ sub-pages' },
  { re: '^nbr_transferposting', to: 'staff/transfers', how: 'merged', note: 'Staff orders' },
];

const PAGES: [string, string, RouteMapRow['how'], string?][] = [
  ['', '', 'redirect'],
  ['ban', '', 'redirect', 'Bangla homepage → /bn'],
  ['eng', '', 'redirect', 'English homepage → /en'],
  ['about-us/about-us', 'about/mandate', 'merged', 'Old page had no description'],
  ['site-map', 'sitemap', 'redirect'],
  ['taxtypes/vat-eservices', 'services/vat', 'merged', '8 VAT links all pointed to vat.gov.bd; collapsed to tasks'],
  ['eservices/callcenter', 'help', 'merged'],
];

function build(): RouteMapRow[] {
  const rows: RouteMapRow[] = [];
  // Screens first: an old page with its own screen always wins over a merged destination.
  for (const x of SCREENS) if (x.source !== '/') rows.push(R(`https://nbr.gov.bd${x.source.replace(/^\/+/, '/')}`, x.path));
  rows.push(R('https://nbr.gov.bd/e-services/vatcalculator/eng', 'tools/vat-calculator'), R('https://nbr.gov.bd/eservices/vatcalculator/eng', 'tools/vat-calculator'), R('https://nbr.gov.bd/form/e-return-training/eng', 'tools/e-return-training'));
  for (const [p, to] of REGISTERS) rows.push(R(`https://nbr.gov.bd/${p}/eng`, to, 'merged', 'Register → filtered list; bn twin …/ban maps to the same route'));
  for (const [p, to, how, note] of PAGES) rows.push(R(`https://nbr.gov.bd/${p}${p ? '/eng' : ''}`.replace('/ban/eng', '/ban').replace('/eng/eng', '/eng'), to, how, note));
  for (const s of SERVICES) for (const o of s.oldUrls ?? []) rows.push(R(o, `services/${s.category}/${s.slug}`, o.startsWith('http') && !o.includes('nbr.gov.bd/') ? 'handoff' : 'merged'));
  for (const p of INFO_PAGES) for (const o of p.oldUrls) rows.push(R(o, `about/${p.slug}`, o.includes('nbr.gov.bd/') ? 'merged' : 'external-kept'));
  const seen = new Set<string>();
  return rows.filter((r) => (seen.has(r.old) ? false : (seen.add(r.old), true)));
}

export const ROUTE_MAP = build();

/** Map a legacy nbr.gov.bd-style path (as typed under this site) to a new route, or null.
 *  Also repairs the live site's malformed links that returned HTTP 200 there (stacked relative paths,
 *  doubled domains, `/N/A` suffixes, raw HTML in hrefs), so bookmarks of those still land somewhere sensible. */
export function legacyTarget(pathname: string): { lang: 'bn' | 'en'; to: string } | null {
  let path = decodeURIComponent(pathname).replace(/\/+$/, '');
  path = path.replace(/^\/https?:\/+(www\.)?nbr\.gov\.bd/i, '');            // doubled own domain
  if (/^\/https?:\/+cevta\.gov\.bd/i.test(path)) return { lang: 'en', to: 'services/vat/vat-agents' };
  if (/^\/Citizen Charter,/i.test(path)) return { lang: 'en', to: 'about/citizen-charter' };
  if (/^\/privacy_policy\.php|^\/nbrstandard\/privacy-policy/i.test(path)) return { lang: /bng/.test(pathname) ? 'bn' : 'en', to: 'about/policies' };
  if (/^\/Publications_page\.php/i.test(path)) return { lang: 'en', to: 'documents?type=publication' };
  if (/^\/about-us\/gallery/i.test(path)) return { lang: /\/ban$/.test(path) ? 'bn' : 'en', to: 'about/media' };
  path = path.replace(/^(\/.+?)\/e-services\/vatcalculator(\/(eng|ban))$/, '$1$2');   // stacked relative link: live site served the first page
  path = path.replace(/^\/useful-link(\/N)+(\/A)?$/, '/useful-link/eng');
  if (/^\/eservices\/\d+\/</.test(path)) path = path.replace(/^(\/eservices\/\d+)\/.*$/, '$1/eng');
  const m = path.match(/^\/(.+?)\/(eng|ban)$/) || path.match(/^\/(ban|eng)$/);
  if (!m) return null;
  const lang = (m[2] ?? m[1]) === 'ban' ? 'bn' : 'en';
  const p = m[2] ? m[1] : '';
  const exact = ROUTE_MAP.find((r) => r.old === `https://nbr.gov.bd/${p}/eng` || (p === '' && r.old === 'https://nbr.gov.bd/'));
  if (exact) return { lang, to: exact.to };
  // paginated archive pages, e.g. regulations/sros/vat-sros/40
  const base = p.replace(/\/\d+$/, '');
  const paged = ROUTE_MAP.find((r) => r.old === `https://nbr.gov.bd/${base}/eng`);
  if (paged) return { lang, to: paged.to };
  const pat = PATTERNS.find((x) => new RegExp(x.re).test(p.replace(/^\/+/, '')));
  return pat ? { lang, to: pat.to } : null;
}
