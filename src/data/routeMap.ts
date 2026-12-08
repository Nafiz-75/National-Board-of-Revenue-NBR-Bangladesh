// Old nbr.gov.bd URL → new route. Used by the /route-map page and by legacy-path redirects.
import { SERVICES } from './services';
import { INFO_PAGES } from './institution';

export interface RouteMapRow { old: string; to: string; how: 'redirect' | 'merged' | 'handoff' | 'external-kept' | 'retired' ; note?: string }

const R = (old: string, to: string, how: RouteMapRow['how'] = 'redirect', note?: string): RouteMapRow => ({ old, to, how, note });

const REGISTERS: [string, string][] = [
  ['regulations/acts/finance-acts', 'documents?type=act&wing=general&q=finance'],
  ['regulations/acts/vat-acts', 'documents?type=act&wing=vat'],
  ['regulations/acts/customs-acts', 'documents?type=act&wing=customs'],
  ['regulations/acts/income-tax-acts', 'documents?type=act&wing=income-tax'],
  ['regulations/acts/excise-acts', 'documents?type=act&wing=excise'],
  ['regulations/acts/administrative-acts', 'documents?type=act&wing=general'],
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
  ['regulations/policy', 'documents?q=policy'],
  ['information-library/ARBD', 'documents?type=ruling'],
  ['information-library/BEBD', 'documents?type=bond'],
  ['information-library/baggage-rules', 'services/travel/baggage-rules'],
  ['form/vat/vat-1991', 'documents?type=form&wing=vat'],
  ['form/vat/vat-2012', 'documents?type=form&wing=vat'],
  ['form/income-tax', 'documents?type=form&wing=income-tax'],
  ['form/other-relevant-forms', 'documents?type=form&wing=general'],
  ['taxtypes/income-tax/income-tax-paripatra', 'documents?type=paripatra'],
  ['publications/vat', 'documents?type=publication&wing=vat'],
  ['publications/income-tax', 'documents?type=publication&wing=income-tax'],
  ['publications/customs', 'documents?type=publication&wing=customs'],
  ['publications/general', 'documents?type=publication&wing=general'],
  ['publications/research-statistics', 'documents?type=statistics'],
  ['publications/all-publication', 'documents?type=publication'],
  ['information-library/latest_updates', 'notices?kind=update'],
  ['information-library/press-notes', 'notices?kind=press'],
  ['information-library/news-media', 'notices?kind=news'],
  ['information-library/publicnotice', 'notices?kind=public-notice'],
  ['information-library/tendernotice', 'notices?kind=tender'],
  ['information-library/double-taxation-avoidance-agreement', 'documents?q=double%20taxation'],
  ['information-library/survey-reports', 'documents?q=survey'],
  ['information-library/airport-customs', 'documents?wing=customs&type=publication'],
  ['information-library/adr-content', 'documents?q=ADR'],
  ['information-library/cconbr', 'about/citizen-charter'],
  ['information-library/citizen-charters/1', 'about/citizen-charter'],
];

/** Families of old detail/archive URLs, matched by pattern (path without host, ending /eng or /ban). */
export const PATTERNS: { re: string; to: string; how: RouteMapRow['how']; note: string }[] = [
  { re: '^(frontend_controllers/efd_controller/index)$', to: 'about/efdms', how: 'external-kept', note: '4.3 MB list kept on nbr.gov.bd, linked with a size warning' },
  { re: '^information-library/apafieldoffice-details/', to: 'about/performance', how: 'merged', note: 'APA field-office detail pages' },
  { re: '^information-library/(fpbd|fpomc|qame)', to: 'about/citizen-charter', how: 'merged', note: 'Focal point pages' },
  { re: '^information-library/(tender-notice|tendernotice)', to: 'notices?kind=tender', how: 'merged', note: 'Tender notice archive' },
  { re: '^information-library/notice-apa', to: 'about/performance', how: 'merged', note: 'APA notices' },
  { re: '^information-library/publicnotice-details/(income-tax|vat|customs|others)', to: 'notices?kind=public-notice', how: 'merged', note: 'Public notice by wing' },
  { re: '^about-us/photo-album-details/', to: 'about/media', how: 'external-kept', note: 'Photo albums stay on nbr.gov.bd' },
  { re: '^taxtypes/vat-compliance-guides/details/', to: 'documents?wing=vat&type=publication', how: 'merged', note: 'VAT compliance guide details' },
  { re: '^budget/', to: 'about/budget', how: 'merged', note: 'Budget sub-pages' },
  { re: '^project/', to: 'about/projects', how: 'merged', note: 'Project overview pages' },
  { re: '^(events-details|events)', to: 'about/media', how: 'merged', note: 'Event pages (latest 2015)' },
  { re: '^(grs1_details|see-more-grs1)', to: 'about/right-to-information', how: 'merged', note: 'RTI detail pages' },
  { re: '^eservices/\\d+', to: 'about/grievance', how: 'merged', note: 'Homepage banner e-service pages (grievance redress)' },
  { re: '^information-library/(prlbd|passport|exbangladeshleave|rrlbd|JLBD|DOO|TransferPosting)', to: 'about/staff-orders', how: 'merged', note: 'Staff orders' },
  { re: '^all-faq/', to: 'help#faq', how: 'merged', note: 'FAQ sub-pages' },
  { re: '^nbr_transferposting', to: 'about/staff-orders', how: 'merged', note: 'Staff orders' },
];

const PAGES: [string, string, RouteMapRow['how'], string?][] = [
  ['', '', 'redirect'],
  ['ban', '', 'redirect', 'Bangla homepage → /bn'],
  ['eng', '', 'redirect', 'English homepage → /en'],
  ['all-faq', 'help', 'merged', 'FAQ hub; long FAQ pages stay on nbr.gov.bd and are linked by wing'],
  ['faq/income-tax-faq', 'help#faq', 'merged'],
  ['faq/vat-faq', 'help#faq', 'merged'],
  ['faq/customs-faq', 'help#faq', 'merged'],
  ['useful-link', 'contact', 'merged', 'Field offices directory'],
  ['about-us/about-us', 'about/mandate', 'merged', 'Old page had no description'],
  ['about-us/vision-mission', 'about/mandate', 'merged'],
  ['site-map', 'sitemap', 'redirect'],
  ['az-index', 'sitemap', 'merged'],
  ['privacy-policy', 'about/policies', 'merged'],
  ['terms-of-use', 'about/policies', 'merged'],
  ['business-org', 'contact#business', 'merged'],
  ['all-eservices', 'portals', 'merged'],
  ['taxtypes/vat-eservices', 'services/vat', 'merged', '8 VAT links all pointed to vat.gov.bd; collapsed to tasks'],
  ['e-services/vatcalculator', 'portals#vat-calculator', 'external-kept', 'Calculator kept on nbr.gov.bd; concept does not recalculate tax'],
  ['eservices/vatcalculator', 'portals#vat-calculator', 'external-kept'],
  ['eservices/callcenter', 'help', 'merged'],
  ['taxtypes/vat-stratigic-statment', 'documents?wing=vat', 'merged', 'Page body empty on 8 Dec 2026'],
  ['taxtypes/vat-compliance-guides', 'documents?wing=vat&type=publication', 'merged', 'Page body empty on 8 Dec 2026'],
  ['taxtypes/vat-appeal', 'services/help/complaints', 'retired', 'Old page said “Coming Soon”'],
  ['taxtypes/customs-appeal', 'services/help/complaints', 'retired', 'Old page said “Coming Soon”'],
  ['taxtypes/income-tax-appeal', 'services/help/complaints', 'retired', 'Old page said “Coming Soon”'],
  ['taxtypes/surcharge', 'documents?q=surcharge', 'retired', 'Old page said “Coming Soon”'],
  ['taxtype/tariff-schedule', 'about/budget', 'merged'],
  ['budget/budget', 'about/budget', 'merged'],
  ['see-more-grs1', 'about/right-to-information', 'merged'],
  ['events', 'about/media', 'merged'],
  ['old-webmail', 'about/staff-orders', 'merged'],
  ['nbr_transferposting', 'about/staff-orders', 'merged'],
];

function build(): RouteMapRow[] {
  const rows: RouteMapRow[] = [];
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
