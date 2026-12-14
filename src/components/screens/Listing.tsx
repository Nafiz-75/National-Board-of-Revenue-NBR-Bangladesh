import { useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { norm } from '../../data';
import { detectLang, fmtDate, num, t, useLang } from '../../lib/i18n';
import { Pager } from '../Pager';
import { fileExt } from '../Rows';
import { localPath } from '../../data/screenList';
import { hostOf } from '../Ext';
import { IconArrow, IconDoc, IconExternal, IconSearch } from '../Icons';
import { OutLink } from './Shell';
import { Link } from 'react-router-dom';
import type { Cell, RowsBlock, TableBlock } from './types';

const PAGE = 25;

function Action({ href, title }: { href: string; title: string }) {
  const lang = useLang();
  const local = localPath(href);
  if (local) {
    return <Link className="btn quiet" to={`/${lang}/${local}`} aria-label={`${lang === 'bn' ? 'দেখুন' : 'View'}: ${title}`}>{lang === 'bn' ? 'দেখুন' : 'View'} <IconArrow size={16} /></Link>;
  }
  const ext = fileExt(href);
  const file = /^(PDF|DOCX?|XLSX?|JPE?G|PNG|ZIP|PPTX?)$/.test(ext);
  return (
    <a className="btn quiet" href={href} rel="noopener external" data-external="true" aria-label={`${file ? ext : hostOf(href)}: ${title}`}>
      {file ? <IconDoc size={18} /> : <IconExternal size={16} />} {file ? ext : (lang === 'bn' ? 'খুলুন' : 'Open')}
    </a>
  );
}

/** Published documents and orders, in the same register layout as the document and notice pages. */
export function Register({ rows }: { rows: RowsBlock['rows'] }) {
  const lang = useLang();
  const dated = rows.some((r) => r.d);
  return (
    <div className={`reg${dated ? '' : ' undated'}`}>
      <div className="reg-head" aria-hidden="true">{dated && <span>{lang === 'bn' ? 'তারিখ' : 'Date'}</span>}<span>{lang === 'bn' ? 'শিরোনাম' : 'Title'}</span></div>
      <ul className="register">
        {rows.map((r, i) => (
          <li key={i}>
            {dated && <span className="r-date">{r.d ? fmtDate(r.d, lang) : '—'}</span>}
            <div><p className="r-title" lang={detectLang(r.t)}>{r.t}</p></div>
            <div className="r-action">{r.h ? <Action href={r.h} title={r.t} /> : <span className="sc-nofile">{lang === 'bn' ? 'ফাইল নেই' : 'No file'}</span>}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DataTable({ head, rows, label }: { head: string[]; rows: Cell[][]; label: string }) {
  return (
    <div className="sc-table table-scroll" tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead><tr>{head.map((h, i) => <th key={i} scope="col" lang={detectLang(h)}>{h}</th>)}</tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j} lang={detectLang(c.t)}>
                  {c.h ? <OutLink href={c.h} text={c.t} source={false} className="sc-link" /> : c.t || <span aria-hidden="true">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type Section = RowsBlock | TableBlock;
const textOf = (s: Section, i: number) =>
  s.type === 'rows' ? `${s.rows[i].t} ${s.rows[i].d ?? ''}` : s.rows[i].map((c) => c.t).join(' ');

/** One or more long lists: section tabs, search and pages, all kept in the address so Back works. */
export function Listing({ sections, name }: { sections: Section[]; name: string }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const [params, setParams] = useSearchParams();
  const tab = Math.min(Math.max(0, Number(params.get('section') || 0) || 0), sections.length - 1);
  const q = params.get('q') ?? '';
  const sec = sections[tab];
  const needle = norm(q);
  const hits = needle
    ? sec.rows.map((_, i) => i).filter((i) => needle.split(' ').every((w) => norm(textOf(sec, i)).includes(w)))
    : sec.rows.map((_, i) => i);
  const pages = Math.max(1, Math.ceil(hits.length / PAGE));
  const page = Math.min(pages, Math.max(1, Number(params.get('page') || 1) || 1));
  const shown = hits.slice((page - 1) * PAGE, page * PAGE);
  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    next.delete('page');
    setParams(next, { replace: true });
  };
  const label = (s: Section, i: number) => s.heading || `${bn ? 'তালিকা' : 'List'} ${num(i + 1, lang)}`;
  const searchable = sec.rows.length > 8;

  // The address updates a moment after each key, so a value bound to it throws the cursor to the end.
  // The box keeps its own text and takes the address's value only when someone else changes it.
  const box = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el && el !== document.activeElement && el.value !== q) el.value = q;
  }, [q]);

  return (
    <div className="sc-listing">
      {sections.length > 1 && (sections.length <= 7 ? (
        <div className="o-tabs" role="group" aria-label={bn ? 'অংশ' : 'Section'}>
          {sections.map((s, i) => (
            <button key={i} type="button" className={i === tab ? 'on' : ''} aria-pressed={i === tab} onClick={() => set('section', i ? String(i) : '')}>
              <span lang={detectLang(label(s, i))}>{label(s, i)}</span> <span className="num">({num(s.rows.length, lang)})</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="field sc-pick">
          <label htmlFor="sc-section">{bn ? 'অংশ বাছাই করুন' : 'Choose a section'}</label>
          <select id="sc-section" value={tab} onChange={(e) => set('section', e.target.value === '0' ? '' : e.target.value)}>
            {sections.map((s, i) => <option key={i} value={i}>{label(s, i)} ({num(s.rows.length, lang)})</option>)}
          </select>
        </div>
      ))}
      {sections.length === 1 && sec.heading && <h2 className="info-h" lang={detectLang(sec.heading)}>{sec.heading}</h2>}

      {searchable && (
        <form className="sc-find" role="search" onSubmit={(e) => e.preventDefault()}>
          <span className="find-input">
            <IconSearch size={18} />
            <input ref={box} type="search" defaultValue={q} onChange={(e) => set('q', e.target.value)} placeholder={bn ? 'এই তালিকায় খুঁজুন' : 'Search this list'} aria-label={`${bn ? 'খুঁজুন' : 'Search'}: ${name}`} />
          </span>
        </form>
      )}
      <p className="sc-count" role="status">{num(hits.length, lang)} {t('results', lang)}</p>

      {sec.rows.length === 0 ? (
        <div className="empty"><h2>{bn ? 'এই অংশে কোনো রেকর্ড নেই' : 'No records in this section'}</h2><p>{bn ? 'সংগ্রহের দিন সরকারি পাতায় কিছু প্রকাশিত ছিল না।' : 'Nothing was published on the official page when it was captured.'}</p></div>
      ) : hits.length === 0 ? (
        <div className="empty">
          <h2>{bn ? 'কিছু পাওয়া যায়নি' : 'No matches'}</h2>
          <p>{bn ? 'অন্য শব্দ দিয়ে চেষ্টা করুন, বাংলা বা ইংরেজিতে।' : 'Try another word, in Bangla or English.'}</p>
          <button type="button" className="btn secondary" onClick={() => set('q', '')}>{bn ? 'খোঁজ মুছুন' : 'Clear search'}</button>
        </div>
      ) : sec.type === 'rows' ? (
        <Register rows={shown.map((i) => sec.rows[i])} />
      ) : (
        <DataTable head={sec.head} rows={shown.map((i) => sec.rows[i])} label={label(sec, tab)} />
      )}
      <Pager page={page} pages={pages} total={hits.length} />
    </div>
  );
}
