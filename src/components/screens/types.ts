export type LinkItem = { t: string; h?: string; sub?: LinkItem[] };
export type Row = { t: string; h?: string; d?: string; x?: string };
export type Cell = { t: string; h?: string };
export type RowsBlock = { type: 'rows'; heading?: string | null; rows: Row[]; total?: number | null };
export type TableBlock = { type: 'table'; heading?: string | null; head: string[]; rows: Cell[][] };
export type FaqGroup = { top: string; title: string; qa: { q: string; a: (TableBlock | { type: 'p'; t: string } | { type: 'ul'; items: string[] })[] }[] };

export type Block =
  | { type: 'h' | 'p'; t: string }
  | { type: 'ul'; items: string[] }
  | { type: 'links'; tiles?: boolean; items: LinkItem[] }
  | { type: 'groups'; compact?: boolean; groups: { title: string; items: LinkItem[] }[] }
  | { type: 'facts'; rows: [string, string][] }
  | RowsBlock
  | TableBlock
  | { type: 'faq'; groups: FaqGroup[] }
  | { type: 'tree'; items: LinkItem[] }
  | { type: 'honour'; rows: { name: string; from: string | null; to: string | null }[] }
  | { type: 'cards'; items: { title: string; meta: [string, string][]; links: { t: string; h: string }[] }[] }
  | { type: 'albums'; items: { id: string; title: string; slug: string }[] }
  | { type: 'photos'; items: { thumb: string; full: string }[] }
  | { type: 'videos'; items: { id: string; title: string }[] }
  | { type: 'budget'; year: string; docs: LinkItem[]; wings: { name: string; groups: { name: string; items: LinkItem[] }[] }[] }
  | { type: 'tariff'; year: string; sections: { no: number; chapters: { t: string; h: string }[] }[] };

export type ScreenData = { id: string; empty: 'none' | 'soon' | null; blocks: Block[] };
