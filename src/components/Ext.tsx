import type { ReactNode } from 'react';
import { IconExternal } from './Icons';
import { t, useLang } from '../lib/i18n';

export const hostOf = (url: string) => {
  try { return new URL(url).host.replace(/^www\./, ''); } catch { return url; }
};

/**
 * Link to an official destination outside this site.
 * Always shows the domain, so people can check where they are going before they click.
 * Opens in the same tab: browser Back returns here (no lost context, no surprise windows).
 */
export function Ext({ href, children, showDomain = true, className, lang: textLang }: { href: string; children: ReactNode; showDomain?: boolean; className?: string; lang?: string }) {
  const lang = useLang();
  const host = hostOf(href);
  return (
    <a href={href} className={className} rel="noopener external" data-external="true">
      <span lang={textLang}>{children}</span>
      <IconExternal />
      {showDomain && <> <span className="domain">{host}</span></>}
      <span className="visually-hidden"> ({t('opensOn', lang)} {host}, {t('officialSite', lang)})</span>
    </a>
  );
}

/** Primary handoff button to an external official system. */
export function HandoffButton({ href, children }: { href: string; children: ReactNode }) {
  const lang = useLang();
  const host = hostOf(href);
  return (
    <a href={href} className="btn external" rel="noopener external" data-external="true">
      <span>{children}</span>
      <IconExternal size={16} className="" />
      <span className="visually-hidden"> ({t('opensOn', lang)} {host})</span>
    </a>
  );
}
