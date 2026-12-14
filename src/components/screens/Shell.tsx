import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { GROUPS, SCREENS, groupOf, localPath, type GroupId } from '../../data/screenList';
import { detectLang, t, useLang } from '../../lib/i18n';
import { usePageTitle } from '../../lib/meta';
import { Crumbs, type Crumb } from '../Crumbs';
import { HeroArt } from '../HeroArt';
import { hostOf } from '../Ext';
import { IconChevronRight, IconExternal } from '../Icons';
import '../../styles/screens.css';

/** A link from captured content: stays on this site when the page has a screen here, otherwise opens the official file. */
export function OutLink({ href, text, source = true, className = 'ol' }: { href: string; text: string; source?: boolean; className?: string }) {
  const lang = useLang();
  const local = localPath(href);
  const textLang = detectLang(text);
  if (local) {
    return (
      <Link className={className} to={`/${lang}/${local}`}>
        <span className="ol-label" lang={textLang}>{text}</span>
        {source && <IconChevronRight size={18} />}
      </Link>
    );
  }
  const host = hostOf(href);
  return (
    <a className={className} href={href} rel="noopener external" data-external="true">
      <span className="ol-label" lang={textLang}>{text}</span>
      {source ? <span className="ol-src">{host} <IconExternal size={16} /></span> : <IconExternal size={14} />}
      <span className="visually-hidden"> ({t('opensOn', lang)} {host}, {t('officialSite', lang)})</span>
    </a>
  );
}

type Props = {
  title: string;
  intro?: string;
  art: string;
  group: GroupId;
  /** Screen id, so the side menu can leave the current page out. */
  current?: string;
  wide?: boolean;
  crumbs?: Crumb[];
  children: ReactNode;
};

export function Shell({ title, intro, art, group, current, wide, crumbs, children }: Props) {
  const lang = useLang();
  const bn = lang === 'bn';
  usePageTitle(title);
  const g = groupOf(group);
  const siblings = SCREENS.filter((x) => x.group === group && !x.child && x.id !== current);
  return (
    <>
      <Crumbs items={[{ label: bn ? 'সব বিভাগ' : 'All sections', to: `/${lang}/explore` }, { label: g.title[lang], to: `/${lang}/explore/${g.id}` }, ...(crumbs ?? []), { label: title }]} />
      <div className="wrap">
        <header className="page-head has-art compact roomy">
          <div className="ph-text">
            <p className="ph-kicker">{g.title[lang]}</p>
            <h1>{title}</h1>
            {intro && <p className="lede">{intro}</p>}
          </div>
          <HeroArt k={art} />
        </header>
        <div className={wide ? 'sc-full' : 'layout-split info-split'}>
          <article className="sc-main">{children}</article>
          {!wide && (
            <aside className="service-side">
              <section className="side-card" aria-labelledby="more-h">
                <h2 id="more-h">{bn ? 'এই অংশে আরও' : 'More in this section'}</h2>
                <ul>
                  {siblings.slice(0, 9).map((x) => <li key={x.id}><Link to={`/${lang}/${x.path}`}><IconChevronRight size={18} /><span>{x.title[lang]}</span></Link></li>)}
                  <li><Link to={`/${lang}/explore/${g.id}`}><IconChevronRight size={18} /><span>{bn ? 'এই অংশের সব পাতা' : 'Everything in this section'}</span></Link></li>
                </ul>
              </section>
              <section className="side-card" aria-labelledby="other-h">
                <h2 id="other-h">{bn ? 'অন্য অংশ' : 'Other sections'}</h2>
                <ul>{GROUPS.filter((x) => x.id !== group).slice(0, 5).map((x) => <li key={x.id}><Link to={`/${lang}/explore/${x.id}`}><IconChevronRight size={18} /><span>{x.title[lang]}</span></Link></li>)}</ul>
              </section>
            </aside>
          )}
        </div>
      </div>
    </>
  );
}
