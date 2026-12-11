/** The tasks people most often come for, and the audiences used to group the rest (case study §2). Routes are existing guides. */
export type TaskIcon = 'return' | 'id' | 'shop' | 'wallet' | 'bag' | 'ship';
export interface Task { to: string; bn: string; en: string; bnHint: string; enHint: string; icon: TaskIcon }

export const TOP_TASKS: Task[] = [
  { to: 'services/income-tax/e-return', bn: 'আয়কর রিটার্ন দাখিল', en: 'File an income-tax return', bnHint: 'অনলাইনে, etaxnbr.gov.bd', enHint: 'Online, at etaxnbr.gov.bd', icon: 'return' },
  { to: 'services/income-tax/e-tin', bn: 'টিআইএন নিবন্ধন', en: 'Get a TIN', bnHint: 'ই-টিআইএন, ১২ সংখ্যার নম্বর', enHint: 'e-TIN, a 12-digit number', icon: 'id' },
  { to: 'services/vat/registration', bn: 'ভ্যাট নিবন্ধন (বিআইএন)', en: 'Register for VAT (BIN)', bnHint: 'দোকান বা ব্যবসার জন্য', enHint: 'For a shop or business', icon: 'shop' },
  { to: 'services/payments/a-chalan', bn: 'কর পরিশোধ', en: 'Pay tax', bnHint: 'এ-চালান ও ই-পেমেন্ট', enHint: 'A-Chalan and ePayment', icon: 'wallet' },
  { to: 'services/travel/baggage-rules', bn: 'ব্যাগেজ রুলস', en: 'Baggage rules', bnHint: 'বিদেশ থেকে কী আনা যায়', enHint: 'What you can bring from abroad', icon: 'bag' },
  { to: 'services/customs/asycuda', bn: 'আমদানি-রপ্তানি শুল্কায়ন', en: 'Import and export clearance', bnHint: 'অ্যাসাইকুডা ও বিএসডব্লিউ', enHint: 'ASYCUDA and BSW', icon: 'ship' },
];

export interface Persona { id: string; bn: string; en: string; slugs?: string[]; docs?: boolean }
/** Slugs are `category/slug` of existing service guides. */
export const PERSONAS: Persona[] = [
  { id: 'top', bn: 'সবচেয়ে প্রয়োজনীয়', en: 'Most needed' },
  { id: 'person', bn: 'ব্যক্তি করদাতা', en: 'Individual taxpayer', slugs: ['income-tax/e-return', 'income-tax/e-tin', 'income-tax/return-verify', 'income-tax/source-tax', 'payments/a-chalan', 'income-tax/support-ticket'] },
  { id: 'biz', bn: 'ব্যবসা', en: 'Business owner', slugs: ['vat/registration', 'vat/returns', 'vat/bin-search', 'vat/vat-agents', 'vat/learn-vat', 'payments/a-chalan'] },
  { id: 'trade', bn: 'আমদানি-রপ্তানি', en: 'Importer or exporter', slugs: ['customs/asycuda', 'customs/bsw', 'customs/tariff', 'customs/bond', 'customs/e-auction', 'customs/advance-ruling'] },
  { id: 'travel', bn: 'ভ্রমণকারী', en: 'Traveller', slugs: ['travel/baggage-rules', 'travel/travel-tax'] },
  { id: 'docs', bn: 'নথি বা নম্বর', en: 'Document or number', docs: true },
];
