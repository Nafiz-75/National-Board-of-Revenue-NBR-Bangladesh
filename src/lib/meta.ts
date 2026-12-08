import { useEffect } from 'react';
import { useLang } from './i18n';

/** Sets a unique document title per page: "<page> — <site>" (WCAG 2.4.2). */
export function usePageTitle(title: string) {
  const lang = useLang();
  useEffect(() => {
    const site = lang === 'bn' ? 'জাতীয় রাজস্ব বোর্ড (ধারণা)' : 'NBR (concept)';
    document.title = title ? `${title} — ${site}` : site;
  }, [title, lang]);
}
