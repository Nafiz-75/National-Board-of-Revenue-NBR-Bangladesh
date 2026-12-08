import { Link, useLocation } from 'react-router-dom';
import type { DocRecord, NoticeRecord } from '../data/types';
import { DOC_TYPES, NOTICE_KINDS, WINGS, wingTag } from '../data';
import { fmtDate, num, pick, t, useLang } from '../lib/i18n';
import { IconDoc } from './Icons';

export const fileExt = (url: string) => (url.match(/\.([a-z0-9]+)(?:\?|$)/i)?.[1] ?? '').toUpperCase();

/** The title is shown in the UI language when available, otherwise in its original language with a label. */
function Title({ title, to, state }: { title: { bn?: string; en?: string }; to: string; state?: unknown }) {
  const lang = useLang();
  const p = pick(title as { bn: string; en?: string }, lang);
  const other = p.lang !== lang;
  return (
    <>
      <Link to={to} state={state} lang={p.lang}>{p.text || '—'}</Link>
      {other && <span className="tag lang">{p.lang === 'bn' ? t('onlyBn', lang) : t('onlyEn', lang)}</span>}
    </>
  );
}

export function DocRow({ d }: { d: DocRecord }) {
  const lang = useLang();
  const loc = useLocation();
  return (
    <li>
      <div className="r-date">{d.date ? <time dateTime={d.date}>{fmtDate(d.date, lang)}</time> : <span>{lang === 'bn' ? 'তারিখ নেই' : 'No date'}</span>}</div>
      <div>
        <div className="r-title"><Title title={d.title} to={`/${lang}/documents/${d.id}`} state={{ from: loc.pathname + loc.search }} /></div>
        <div className="r-meta">
          <span className={`tag ${wingTag(d.wing)}`}>{WINGS[d.wing][lang]}</span>
          <span>{DOC_TYPES[d.type][lang]}</span>
          {d.ref && <span className="doc-id" lang={/[ঀ-৿]/.test(d.ref) ? 'bn' : 'en'}>{d.ref}</span>}
        </div>
      </div>
      <div className="r-action">
        <a className="btn quiet" href={d.file} rel="noopener" aria-label={`${t('download', lang)} ${fileExt(d.file)}: ${pick(d.title as { bn: string }, lang).text}`}>
          <IconDoc size={18} /> {fileExt(d.file) || t('download', lang)}
        </a>
      </div>
    </li>
  );
}

export function NoticeRow({ n }: { n: NoticeRecord }) {
  const lang = useLang();
  const loc = useLocation();
  return (
    <li>
      <div className="r-date">{n.date ? <time dateTime={n.date}>{fmtDate(n.date, lang)}</time> : '—'}</div>
      <div>
        <div className="r-title"><Title title={n.title} to={`/${lang}/notices/${n.id}`} state={{ from: loc.pathname + loc.search }} /></div>
        <div className="r-meta">
          <span>{NOTICE_KINDS[n.kind][lang]}</span>
          {n.serial && <span className="doc-id">{lang === 'bn' ? 'ক্রমিক' : 'No.'} {num(n.serial, lang)}</span>}
          <span className="doc-id">{fileExt(n.file)}</span>
        </div>
      </div>
      <div className="r-action">
        <a className="btn quiet" href={n.file} rel="noopener" aria-label={`${t('download', lang)} ${fileExt(n.file)}: ${pick(n.title as { bn: string }, lang).text}`}>
          <IconDoc size={18} /> {fileExt(n.file)}
        </a>
      </div>
    </li>
  );
}
