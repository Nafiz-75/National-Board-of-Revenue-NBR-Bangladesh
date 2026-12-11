/** Illustrations for the task finder, one tile per task. Folder names follow the audience tabs. */
const files = import.meta.glob('../assets/tasks/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const taskArt = (folder: string, name: string): string => files[`../assets/tasks/${folder}__${name}.webp`] ?? '';

/** Per audience, in the same order as PERSONAS[].slugs / document types. */
export const PERSONA_ART: Record<string, { folder: string; names: string[] }> = {
  person: { folder: 'individual-taxpayer', names: ['file-e-return', 'register-e-tin', 'verify-return-psr', 'tax-deducted-at-source', 'pay-by-a-chalan', 'e-return-support'] },
  biz: { folder: 'business-owner', names: ['vat-registration', 'file-vat-returns', 'check-business-bin', 'vat-agents-and-advisers', 'learn-vat-online', 'pay-by-a-chalan'] },
  trade: { folder: 'importer-exporter', names: ['customs-declarations', 'trade-licenses-permits', 'duty-rates-and-hs-codes', 'bonded-businesses', 'customs-e-auctions', 'advance-rulings'] },
  travel: { folder: 'traveler', names: ['baggage-rules', 'pay-travel-tax'] },
  docs: { folder: 'document-or-number', names: ['sro-notification', 'general-order', 'form', 'act'] },
};
/** "Most needed": three subject columns, two tasks each. */
export const TOP_COLUMNS: { art: string; bn: string; en: string; tasks: number[] }[] = [
  { art: 'income-tax', bn: 'আয়কর', en: 'Income tax', tasks: [0, 1] },
  { art: 'vat-and-payments', bn: 'ভ্যাট ও পরিশোধ', en: 'VAT and payments', tasks: [2, 3] },
  { art: 'customs-and-travel', bn: 'কাস্টমস ও ভ্রমণ', en: 'Customs and travel', tasks: [4, 5] },
];
export const topArt = (n: string) => taskArt('most-needed-categories', n);

/** Illustration for a service guide, keyed `category/slug`. Each page gets its own subject; services without artwork show none. */
export const SERVICE_ART: Record<string, [string, string]> = {
  'income-tax/e-return': ['individual-taxpayer', 'file-e-return'],
  'income-tax/e-tin': ['individual-taxpayer', 'register-e-tin'],
  'income-tax/return-verify': ['individual-taxpayer', 'verify-return-psr'],
  'income-tax/source-tax': ['individual-taxpayer', 'tax-deducted-at-source'],
  'income-tax/support-ticket': ['individual-taxpayer', 'e-return-support'],
  'payments/a-chalan': ['individual-taxpayer', 'pay-by-a-chalan'],
  'vat/registration': ['business-owner', 'vat-registration'],
  'vat/returns': ['business-owner', 'file-vat-returns'],
  'vat/bin-search': ['business-owner', 'check-business-bin'],
  'vat/vat-agents': ['business-owner', 'vat-agents-and-advisers'],
  'vat/learn-vat': ['business-owner', 'learn-vat-online'],
  'customs/asycuda': ['importer-exporter', 'customs-declarations'],
  'customs/bsw': ['importer-exporter', 'trade-licenses-permits'],
  'customs/tariff': ['importer-exporter', 'duty-rates-and-hs-codes'],
  'customs/bond': ['importer-exporter', 'bonded-businesses'],
  'customs/e-auction': ['importer-exporter', 'customs-e-auctions'],
  'customs/advance-ruling': ['importer-exporter', 'advance-rulings'],
  'travel/baggage-rules': ['traveler', 'baggage-rules'],
  'travel/travel-tax': ['traveler', 'pay-travel-tax'],
};
export const serviceArt = (key: string): string => { const a = SERVICE_ART[key]; return a ? taskArt(a[0], a[1]) : ''; };
