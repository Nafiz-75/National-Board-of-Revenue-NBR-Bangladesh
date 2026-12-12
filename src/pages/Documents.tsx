import { useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { DOCUMENTS, DOC_TYPES, WINGS, docById, expandQuery, norm, wingTag } from '../data';
import type { DocType, Wing } from '../data/types';
import { Crumbs } from '../components/Crumbs';
import { Pager } from '../components/Pager';
import { DocRow, fileExt } from '../components/Rows';
import { Ext, hostOf } from '../components/Ext';
import { fmtDate, num, pick, t, useLang, type Lang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { IconBack, IconDoc, IconSearch } from '../components/Icons';
import { HeroArt } from '../components/HeroArt';
import { NotFound } from './NotFound';

const PAGE = 20;
const T2 = (en: string, bn: string) => ({ en, bn });
const TYPE_TITLE: Partial<Record<DocType, { bn: string; en: string }>> = { act: T2('Acts', 'আইন'), form: T2('Forms', 'ফরম') };
const TYPE_LEDE: Partial<Record<DocType, { bn: string; en: string }>> = {
  act: T2('Find Acts by title or document number.', 'শিরোনাম বা নথির নম্বর দিয়ে আইন খুঁজুন।'),
  rule: T2('Find rules by title or document number.', 'শিরোনাম বা নথির নম্বর দিয়ে বিধিমালা খুঁজুন।'),
  sro: T2('Find notifications by title or SRO number.', 'শিরোনাম বা এসআরও নম্বর দিয়ে প্রজ্ঞাপন খুঁজুন।'),
  go: T2('Find general orders by title or order number.', 'শিরোনাম বা আদেশের নম্বর দিয়ে সাধারণ আদেশ খুঁজুন।'),
  paripatra: T2('Find circulars by title or document number.', 'শিরোনাম বা নথির নম্বর দিয়ে পরিপত্র খুঁজুন।'),
  form: T2('Find forms by title or document number.', 'শিরোনাম বা নথির নম্বর দিয়ে ফরম খুঁজুন।'),
};
const ART_KEY: Partial<Record<DocType, string>> = { act: 'act', rule: 'rule', sro: 'sro', go: 'go', paripatra: 'paripatra', form: 'form' };

export function useFilteredDocs(params: URLSearchParams) {
  const type = params.get('type') as DocType | null;
  const wing = params.get('wing') as Wing | null;
  const year = params.get('year');
  const q = params.get('q') ?? '';
  return useMemo(() => {
    const variants = q ? expandQuery(q) : [];
    const nq = norm(q);
    return DOCUMENTS.filter((d) => {
      if (type && d.type !== type) return false;
      if (wing && d.wing !== wing) return false;
      if (year && !d.date.startsWith(year)) return false;
      if (nq) {
        const hay = norm(`${d.title.bn ?? ''} ${d.title.en ?? ''} ${d.ref}`);
        if (!hay.includes(nq) && !nq.split(' ').every((w) => hay.includes(w)) && !variants.some((v) => v.length > 2 && hay.includes(v))) return false;
      }
      return true;
    });
  }, [type, wing, year, q]);
}

export function Documents() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [params, setParams] = useSearchParams();
  const results = useFilteredDocs(params);
  const page = Math.max(1, Number(params.get('page') || 1));
  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const years = useMemo(() => [...new Set(DOCUMENTS.map((d) => d.date.slice(0, 4)).filter(Boolean))].sort().reverse(), []);
  const type = params.get('type') as DocType | null;
  usePageTitle(type ? DOC_TYPES[type][lang] : t('documents', lang));

  const set = (k: string, v: string | null) => {
    const n = new URLSearchParams(params);
    if (v) n.set(k, v); else n.delete(k);
    n.delete('page');
    setParams(n);
  };
  const active = (['type', 'wing', 'year', 'q'] as const).filter((k) => params.get(k));
  const label = (k: string, v: string) => k === 'type' ? DOC_TYPES[v as DocType]?.[lang] : k === 'wing' ? WINGS[v as Wing]?.[lang] : k === 'year' ? num(v, lang) : `“${v}”`;

  const sort = params.get('sort') === 'old' ? 'old' : 'new';
  const dated = results.some((d) => d.date);
  const ordered = useMemo(() => (sort === 'old' ? [...results].reverse() : results), [results, sort]);
  const shownRows = ordered.slice((page - 1) * PAGE, page * PAGE);
  const title = type ? (TYPE_TITLE[type]?.[lang] ?? DOC_TYPES[type][lang]) : (bn ? 'আইন, বিধি, প্রজ্ঞাপন ও ফরম' : 'Laws, rules, notifications and forms');
  const lede = type
    ? (TYPE_LEDE[type]?.[lang] ?? (bn ? 'শিরোনাম বা নম্বর দিয়ে খুঁজুন।' : 'Find documents of this type by title or number.'))
    : (bn ? 'শিরোনাম, তারিখ, নম্বর বা ধরন দিয়ে খুঁজুন। প্রতিটি নথি এনবিআরের সরকারি ফাইলে খোলে।' : 'Find by title, date, number or type. Every document opens the official NBR file.');
  const art = type && ART_KEY[type] ? ART_KEY[type]! : 'docs';
  const crumbs = type
    ? [{ label: bn ? 'আইন, বিধি ও ফরম' : 'Laws, rules & forms', to: `/${lang}/documents` }, { label: title }]
    : [{ label: bn ? 'আইন, বিধি ও ফরম' : 'Laws, rules & forms' }];

  return (
    <>
      <Crumbs items={crumbs} />
      <div className="wrap">
        <header className="page-head has-art compact roomy">
          <div className="ph-text">
            <h1>{title}</h1>
            <p className="lede">{lede}</p>
          </div>
          <HeroArt k={art} />
        </header>
        <section className="find" aria-labelledby="find-h">
          <div className="find-top">
            <h2 id="find-h">{bn ? 'নথি খুঁজুন' : 'Find a document'}</h2>
            <form className="find-search" role="search" onSubmit={(e) => { e.preventDefault(); set('q', ((e.currentTarget.elements.namedItem('q') as HTMLInputElement).value || '').trim() || null); }}>
              <span className="find-input">
                <IconSearch size={20} />
                <input name="q" type="search" defaultValue={params.get('q') ?? ''} key={params.get('q') ?? ''} aria-label={bn ? 'শিরোনাম বা নথির নম্বর' : 'Title or document number'}
                  placeholder={bn ? 'শিরোনাম বা নথির নম্বর দিয়ে খুঁজুন' : 'Search by title or document number'} />
              </span>
              <button type="submit" className="btn find-btn">{t('search', lang)}</button>
            </form>
          </div>
          <div className="find-filters" role="group" aria-label={t('filters', lang)}>
            <div className="field">
              <label htmlFor="doc-type">{bn ? 'নথির ধরন' : 'Document type'}</label>
              <select id="doc-type" value={type ?? ''} onChange={(e) => set('type', e.target.value || null)}>
                <option value="">{bn ? 'সব ধরন' : 'All types'}</option>
                {(Object.keys(DOC_TYPES) as DocType[]).map((k) => <option key={k} value={k}>{DOC_TYPES[k][lang]}</option>)}
              </select>
              <span className="hint">{bn ? 'বাংলা বা ইংরেজি সংখ্যা দুটোই চলে' : 'Search with Bangla or English digits.'}</span>
            </div>
            <div className="field">
              <label htmlFor="doc-wing">{t('wing', lang)}</label>
              <select id="doc-wing" value={params.get('wing') ?? ''} onChange={(e) => set('wing', e.target.value || null)}>
                <option value="">{bn ? 'সব শাখা' : 'All wings'}</option>
                {(Object.keys(WINGS) as Wing[]).map((k) => <option key={k} value={k}>{WINGS[k][lang]}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="doc-year">{t('year', lang)}</label>
              <select id="doc-year" value={params.get('year') ?? ''} onChange={(e) => set('year', e.target.value || null)}>
                <option value="">{bn ? 'সব বছর' : 'All years'}</option>
                {years.map((y) => <option key={y} value={y}>{num(y, lang)}</option>)}
              </select>
            </div>
            <button type="button" className="find-clear" onClick={() => setParams(new URLSearchParams())}>{bn ? 'ফিল্টার মুছুন' : 'Clear filters'}</button>
          </div>
        </section>
        <section aria-labelledby="res-h" aria-live="polite" className="res">
          <div className="res-head">
            <h2 id="res-h" className="result-count">{num(results.length, lang)} {t('results', lang)}</h2>
            {active.map((k) => (
              <button key={k} type="button" className="chip" onClick={() => set(k, null)} aria-label={`${bn ? 'সরান' : 'Remove'}: ${label(k, params.get(k)!)}`}>
                {label(k, params.get(k)!)} <span aria-hidden="true">×</span>
              </button>
            ))}
            <span className="res-tools">
              <Ext href="https://nbr.gov.bd/regulations/sros/vat-sros/eng" showDomain={false}>{bn ? 'সরকারি তালিকা খুলুন' : 'Open official registers'}</Ext>
              <label className="sort">{bn ? 'সাজান:' : 'Sort:'}
                {dated ? (
                  <select value={sort} onChange={(e) => set('sort', e.target.value === 'old' ? 'old' : null)}>
                    <option value="new">{bn ? 'নতুন আগে' : 'Newest first'}</option>
                    <option value="old">{bn ? 'পুরোনো আগে' : 'Oldest first'}</option>
                  </select>
                ) : <b>{bn ? 'তালিকার ক্রম' : 'Register order'}</b>}
              </label>
            </span>
          </div>
          {shownRows.length ? (
            <div className="reg">
              {type !== 'form' && <div className="reg-head" aria-hidden="true"><span>{bn ? 'তারিখ' : 'Date'}</span><span>{bn ? 'নথির শিরোনাম' : 'Document title'}</span></div>}
              <ul className="register">{shownRows.map((d) => <DocRow key={d.id} d={d} />)}</ul>
            </div>
          ) : (
            <NoResults lang={lang} q={params.get('q')} onClear={() => setParams(new URLSearchParams())} />
          )}
          <Pager page={Math.min(page, pages)} pages={pages} total={results.length} />
        </section>
      </div>
    </>
  );
}

export function NoResults({ lang, q, onClear }: { lang: Lang; q: string | null; onClear: () => void }) {
  const bn = lang === 'bn';
  return (
    <div className="empty" role="status">
      <h2>{bn ? 'কিছু পাওয়া যায়নি' : 'Nothing found'}</h2>
      <ul>
        <li>{bn ? 'বানান বা সংখ্যা আবার দেখুন; বাংলা ও ইংরেজি দুটোই চেষ্টা করুন (যেমন “মূসক” ও “VAT”)।' : 'Check the spelling or number; try both Bangla and English (e.g. “মূসক” and “VAT”).'}</li>
        <li>{bn ? 'একটি ফিল্টার সরিয়ে দেখুন।' : 'Remove a filter.'} <button type="button" className="linkish" onClick={onClear}>{bn ? 'সব ফিল্টার মুছুন' : 'Clear all filters'}</button></li>
        {q && <li><Link to={`/${lang}/search?q=${encodeURIComponent(q)}`}>{bn ? `পুরো সাইটে “${q}” খুঁজুন` : `Search the whole site for “${q}”`}</Link></li>}
        <li>{bn ? 'নথিটি পুরোনো হলে সরকারি আর্কাইভে থাকতে পারে:' : 'Older documents may be in the official archive:'} <Ext href="https://nbr.gov.bd/regulations/sros/vat-sros/eng" showDomain={false}>nbr.gov.bd</Ext></li>
      </ul>
    </div>
  );
}

export function DocumentPage() {
  const lang = useLang();
  const bn = lang === 'bn';
  const { id } = useParams();
  const loc = useLocation();
  const navigate = useNavigate();
  const d = docById(id);
  const p = d ? pick(d.title as { bn: string }, lang) : null;
  usePageTitle(p?.text ?? '');
  if (!d || !p) return <NotFound kind="document" />;
  const from = (loc.state as { from?: string } | null)?.from;
  const alt = lang === 'bn' ? d.title.en : d.title.bn;
  const ext = fileExt(d.file);
  return (
    <>
      <Crumbs items={[{ label: t('documents', lang), to: `/${lang}/documents` }, { label: DOC_TYPES[d.type][lang], to: `/${lang}/documents?type=${d.type}` }, { label: p.text.length > 60 ? p.text.slice(0, 57) + '…' : p.text, lang: p.lang }]} />
      <div className="wrap">
        {from && <p className="back-link"><button type="button" className="linkish" onClick={() => navigate(-1)}><IconBack size={16} /> {t('backToResults', lang)}</button></p>}
        <article className="circular">
          <header className="circular-head">
            <p className="kicker"><span className={`tag ${wingTag(d.wing)}`}>{WINGS[d.wing][lang]}</span> {DOC_TYPES[d.type][lang]}</p>
            <h1 lang={p.lang}>{p.text}</h1>
            {alt && alt !== p.text && <p className="alt-title" lang={lang === 'bn' ? 'en' : 'bn'}>{alt}</p>}
            {!d.bilingual && <p className="small">{p.lang === 'bn' ? (bn ? 'এই নথির শিরোনাম শুধু বাংলায় প্রকাশিত।' : 'This document’s title is published in Bangla only.') : (bn ? 'এই নথির শিরোনাম শুধু ইংরেজিতে প্রকাশিত।' : 'This document’s title is published in English only.')}</p>}
          </header>
          <dl className="memo">
            <div><dt>{t('ref', lang)}</dt><dd className="doc-id">{d.ref || (bn ? 'উল্লেখ নেই' : 'Not stated')}</dd></div>
            <div><dt>{t('issued', lang)}</dt><dd>{d.date ? <time dateTime={d.date}>{fmtDate(d.date, lang)}</time> : (bn ? 'উল্লেখ নেই' : 'Not stated')}</dd></div>
            <div><dt>{t('issuer', lang)}</dt><dd>{bn ? 'জাতীয় রাজস্ব বোর্ড' : 'National Board of Revenue'}{d.wing !== 'general' && ` — ${WINGS[d.wing][lang]}`}</dd></div>
            <div><dt>{bn ? 'ফাইল' : 'File'}</dt><dd>{ext} · <span className="domain">{hostOf(d.file)}</span></dd></div>
            {d.amendedBy && <div><dt>{bn ? 'সংশোধিত' : 'Amended by'}</dt><dd>{d.amendedBy}</dd></div>}
          </dl>
          <div className="doc-actions">
            <a className="btn" href={d.file} rel="noopener"><IconDoc size={18} /> {t('openDoc', lang)} ({ext})</a>
            <Link className="btn quiet" to={`/${lang}/documents?type=${d.type}&wing=${d.wing}`}>{bn ? 'একই ধরনের আরও নথি' : 'More like this'}</Link>
          </div>
          <h2 className="h-small">{bn ? 'যে সরকারি তালিকায় পাওয়া গেছে' : 'Listed on these official pages'}</h2>
          <ul>{d.sources.map((s) => <li key={s}><Ext href={s}>{s.replace('https://nbr.gov.bd/', '')}</Ext></li>)}</ul>
        </article>
      </div>
    </>
  );
}
