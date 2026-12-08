import portalChecks from '../data/portal-checks.json';
import type { Lang } from '../lib/i18n';
import { hostOf } from './Ext';

type Check = { status: number | null; state: 'ok' | 'http' | 'cert-chain' | 'dns' | 'no-response'; rechecked?: boolean };
const CHECKS = portalChecks as Record<string, Check>;

export function hostCheck(url: string): Check | undefined {
  const h = hostOf(url);
  return CHECKS[h] ?? CHECKS['www.' + h] ?? CHECKS[h.replace(/^www\./, '')];
}

const TEXT: Record<Check['state'], { bn: string; en: string }> = {
  ok: { bn: 'খুলেছে', en: 'Loaded' },
  http: { bn: 'সার্ভার ত্রুটি', en: 'Server error' },
  'cert-chain': { bn: 'খুলেছে (সনদ-শৃঙ্খল অসম্পূর্ণ)', en: 'Loaded (incomplete certificate chain)' },
  dns: { bn: 'ঠিকানা পাওয়া যায়নি', en: 'Address not found' },
  'no-response': { bn: 'সাড়া দেয়নি', en: 'No response' },
};

/** One-line status from the 8 Dec 2026 automated check. `compact` omits the "ok" case. */
export function HostStatus({ url, lang, compact }: { url: string; lang: Lang; compact?: boolean }) {
  const c = hostCheck(url);
  if (!c) return compact ? null : <span className="small">{lang === 'bn' ? 'পরীক্ষা হয়নি' : 'Not checked'}</span>;
  if (c.state === 'ok' && compact) return null;
  const label = TEXT[c.state][lang] + (c.state === 'http' && c.status ? ` (HTTP ${c.status})` : '');
  return <span className={c.state === 'ok' || c.state === 'cert-chain' ? 'small' : 'warn-text'}>{label}</span>;
}
