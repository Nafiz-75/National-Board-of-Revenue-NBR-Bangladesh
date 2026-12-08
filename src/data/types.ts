import type { B, T } from '../lib/i18n';

export type Wing = 'income-tax' | 'vat' | 'customs' | 'excise' | 'general';
export type DocType = 'act' | 'rule' | 'sro' | 'go' | 'form' | 'publication' | 'statistics' | 'paripatra' | 'baggage' | 'ruling' | 'bond' | 'treaty' | 'charter';
export type NoticeKind = 'update' | 'press' | 'news' | 'public-notice' | 'tender';

export interface DocRecord {
  id: string;
  type: DocType;
  wing: Wing;
  title: { bn?: string; en?: string };
  ref: string;
  date: string;          // ISO yyyy-mm-dd or ''
  file: string;          // official file URL on nbr.gov.bd
  sources: string[];     // nbr.gov.bd list pages where it appeared
  amendedBy?: string;
  bilingual?: boolean;
}

export interface NoticeRecord {
  id: string;
  kind: NoticeKind;
  title: { bn?: string; en?: string };
  date: string;
  serial: string;
  file: string;
  sources: string[];
}

export interface Office {
  id: string;
  group: { bn?: string; en?: string };
  name: { bn?: string; en?: string };
  website: string;
  facebook: string;
  phone: string;
}

/** How sure we are about a statement shown to the public. */
export type Verification =
  | 'official-faq'      // stated in an NBR FAQ page captured 8 Dec 2026
  | 'official-portal'   // stated on the official portal's own landing page
  | 'menu-label'        // only the NBR menu label and link target are known
  ;

export interface Portal {
  id: string;
  name: T;
  url: string;
  does: T;               // what you can do there (from the portal's or NBR's own wording)
  wing: Wing;
  verification: Verification;
  audience?: T;
  checked?: { status: number | null; finalUrl?: string; note?: string };
}

export interface Step { title: T; body?: T }

export interface Service {
  slug: string;
  category: string;
  title: T;
  summary: T;                 // one sentence: what this gets you
  keywords: string[];         // extra search terms incl. common Bangla/English/acronym variants
  portalId?: string;          // primary handoff
  actionLabel?: T;
  before?: T[];               // what you need beforehand (only verified items)
  steps?: Step[];
  notes?: { tone: 'info' | 'caution'; text: T }[];
  related?: { label: T; to: string }[];      // internal routes (lang-less, e.g. 'documents?type=form&wing=income-tax')
  help?: T[];
  sources: { label: string; url: string }[];
  verification: Verification;
  oldUrls?: string[];         // nbr.gov.bd pages/menu paths this replaces
  /** Documents to list on the guide: register type + title regexes (case-insensitive). */
  documents?: { type: DocType; include: string; exclude?: string; limit?: number; title: T; otherTitle?: T };
}

export interface Category {
  slug: string;
  title: B;
  intro: B;
  who: B;
  wing: Wing;
}
