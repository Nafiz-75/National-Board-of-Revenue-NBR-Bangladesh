import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { DOCUMENTS, DOC_TYPES, WINGS, docById, expandQuery, norm, wingTag } from '../data';
import type { DocType, Wing } from '../data/types';
import { Crumbs } from '../components/Crumbs';
import { Pager } from '../components/Pager';
import { DocRow, fileExt } from '../components/Rows';
import { Ext, hostOf } from '../components/Ext';
import { fmtDate, num, pick, t, useLang, type Lang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { IconBack, IconDoc, IconFilter } from '../components/Icons';
import { NotFound } from './NotFound';

const PAGE = 20;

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
  const [open, setOpen] = useState(false);
  const results = useFilteredDocs(params);
  const page = Math.max(1, Number(params.get('page') || 1));
  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const shown = results.slice((page - 1) * PAGE, page * PAGE);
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

  return (
    <>
      <Crumbs items={[{ label: t('documents', lang) }]} />
      <div className="wrap">
        <header className="page-head">
          <h1>{type ? DOC_TYPES[type][lang] : (bn ? 'আইন, বিধি, প্রজ্ঞাপন ও ফরম' : 'Laws, rules, notifications and forms')}</h1>
          <p className="lede">{bn
            ? 'শিরোনাম, তারিখ, নম্বর বা ধরন দিয়ে খুঁজুন। প্রতিটি নথি এনবিআরের সরকারি ফাইলে খোলে।'
            : 'Find by title, date, number or type. Every document opens the official NBR file.'}</p>
        </header>
        <div className="callout scope">
          <p><b>{t('sampleScope', lang)}:</b> {bn
            ? `${num(DOCUMENTS.length, lang)}টি নথি — ৮ ডিসেম্বর ২০২৬-এ nbr.gov.bd-এর প্রতিটি তালিকার প্রথম পৃষ্ঠা থেকে নেওয়া। বড় আর্কাইভগুলো (যেমন কাস্টমস এসআরও প্রায় ৭২১–৭৬০টি) সম্পূর্ণ দেখতে সংশ্লিষ্ট সরকারি তালিকা খুলুন।`
            : `${DOCUMENTS.length} documents — the first page of each nbr.gov.bd register, captured 8 Dec 2026. For complete archives (e.g. about 721–760 customs SROs) open the official register.`}</p>
        </div>
        <div className="layout-filter">
          <div>
            <button type="button" className="btn quiet filter-toggle" aria-expanded={open} aria-controls="doc-filters" onClick={() => setOpen((o) => !o)}>
              <IconFilter size={18} /> {open ? t('hideFilters', lang) : t('showFilters', lang)}{active.length > 0 && ` (${num(active.length, lang)})`}
            </button>
            <form id="doc-filters" className="filters" data-open={open} onSubmit={(e) => e.preventDefault()} aria-label={t('filters', lang)}>
              <div className="field">
                <label htmlFor="doc-q">{bn ? 'শিরোনাম বা নম্বর' : 'Title or number'}</label>
                <input id="doc-q" type="search" defaultValue={params.get('q') ?? ''} key={params.get('q') ?? ''}
                  onKeyDown={(e) => { if (e.key === 'Enter') set('q', (e.target as HTMLInputElement).value.trim() || null); }}
                  onBlur={(e) => { if (e.target.value.trim() !== (params.get('q') ?? '')) set('q', e.target.value.trim() || null); }}
                  placeholder={bn ? 'যেমন: ১৪৭, স্টার্টআপ, IT-11' : 'e.g. 147, startup, IT-11'} />
                <span className="hint">{bn ? 'বাংলা বা ইংরেজি সংখ্যা দুটোই চলে' : 'Bangla or English digits both work'}</span>
              </div>
              <fieldset>
                <legend>{t('type', lang)}</legend>
                <label><input type="radio" name="type" checked={!type} onChange={() => set('type', null)} /> {t('all', lang)}</label>
                {(Object.keys(DOC_TYPES) as DocType[]).map((k) => (
                  <label key={k}><input type="radio" name="type" checked={type === k} onChange={() => set('type', k)} /> {DOC_TYPES[k][lang]}</label>
                ))}
              </fieldset>
              <fieldset>
                <legend>{t('wing', lang)}</legend>
                <label><input type="radio" name="wing" checked={!params.get('wing')} onChange={() => set('wing', null)} /> {t('all', lang)}</label>
                {(Object.keys(WINGS) as Wing[]).map((k) => (
                  <label key={k}><input type="radio" name="wing" checked={params.get('wing') === k} onChange={() => set('wing', k)} /> {WINGS[k][lang]}</label>
                ))}
              </fieldset>
              <div className="field">
                <label htmlFor="doc-year">{t('year', lang)}</label>
                <select id="doc-year" value={params.get('year') ?? ''} onChange={(e) => set('year', e.target.value || null)}>
                  <option value="">{t('all', lang)}</option>
                  {years.map((y) => <option key={y} value={y}>{num(y, lang)}</option>)}
                </select>
              </div>
            </form>
          </div>
          <section aria-labelledby="res-h" aria-live="polite">
            <h2 id="res-h" className="result-count">{num(results.length, lang)} {t('results', lang)}</h2>
            {active.length > 0 && (
              <div className="active-filters">
                {active.map((k) => (
                  <button key={k} type="button" className="chip" onClick={() => set(k, null)} aria-label={`${bn ? 'সরান' : 'Remove'}: ${label(k, params.get(k)!)}`}>
                    {label(k, params.get(k)!)} <span aria-hidden="true">×</span>
                  </button>
                ))}
                <button type="button" className="linkish" onClick={() => setParams(new URLSearchParams())}>{t('clearFilters', lang)}</button>
              </div>
            )}
            {shown.length ? (
              <ul className="register">{shown.map((d) => <DocRow key={d.id} d={d} />)}</ul>
            ) : (
              <NoResults lang={lang} q={params.get('q')} onClear={() => setParams(new URLSearchParams())} />
            )}
            <Pager page={Math.min(page, pages)} pages={pages} total={results.length} />
          </section>
        </div>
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
        <li>{bn ? 'নথিটি পুরোনো হলে সরকারি আর্কাইভে থাকতে পারে:' : 'Older documents may be in the official archive:'} <Ext href="https://nbr.gov.bd/regulations/sros/vat-sros/eng">nbr.gov.bd</Ext></li>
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
          <div className="callout caution small-callout">
            <p>{bn
              ? 'ফাইলটি nbr.gov.bd থেকে খোলে। ফাইল না খুললে বা সরানো হলে নিচের সরকারি তালিকা পাতায় দেখুন। আইনগত ব্যবহারের আগে সর্বশেষ সংশোধনী যাচাই করুন।'
              : 'The file opens from nbr.gov.bd. If it does not open or has moved, check the official list page below. Check for later amendments before relying on it.'}</p>
          </div>
          <h2 className="h-small">{bn ? 'যে সরকারি তালিকায় পাওয়া গেছে' : 'Listed on these official pages'}</h2>
          <ul>{d.sources.map((s) => <li key={s}><Ext href={s}>{s.replace('https://nbr.gov.bd/', '')}</Ext></li>)}</ul>
        </article>
      </div>
    </>
  );
}
