import { useMemo } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { NOTICES, NOTICE_KINDS, expandQuery, noticeById, norm } from '../data';
import type { NoticeKind } from '../data/types';
import { Crumbs } from '../components/Crumbs';
import { Pager } from '../components/Pager';
import { NoticeRow, fileExt } from '../components/Rows';
import { Ext, hostOf } from '../components/Ext';
import { fmtDate, num, pick, t, useLang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { IconBack, IconDoc, IconSearch } from '../components/Icons';
import { HeroArt } from '../components/HeroArt';
import { NoResults } from './Documents';
import { NotFound } from './NotFound';

const PAGE = 20;
export const STAFF_RE = /(পিআরএল|অবসর|বদলি|পদায়ন|পাসপোর্ট|ছুটি|যোগদান|অব্যাহতি|অবমুক্ত|পদোন্নতি|অনাপত্তি|Transfer|posting|PRL|leave|NOC|joining|discharge)/i;
export const isStaffNotice = (n: { title: { bn?: string; en?: string } }) => STAFF_RE.test(`${n.title.bn ?? ''} ${n.title.en ?? ''}`);

export function Notices() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [params, setParams] = useSearchParams();
  const kind = params.get('kind') as NoticeKind | null;
  const year = params.get('year');
  const q = params.get('q') ?? '';
  const staff = params.get('staff') === '1';
  usePageTitle(kind ? NOTICE_KINDS[kind][lang] : t('notices', lang));

  const results = useMemo(() => {
    const nq = norm(q); const variants = q ? expandQuery(q) : [];
    return NOTICES.filter((n) => {
      if (kind && n.kind !== kind) return false;
      if (year && !n.date.startsWith(year)) return false;
      if (!staff && isStaffNotice(n)) return false;
      if (nq) {
        const hay = norm(`${n.title.bn ?? ''} ${n.title.en ?? ''} ${n.serial}`);
        if (!hay.includes(nq) && !variants.some((v) => v.length > 2 && hay.includes(v))) return false;
      }
      return true;
    });
  }, [kind, year, q, staff]);
  const hiddenStaff = useMemo(() => NOTICES.filter(isStaffNotice).length, []);
  const years = useMemo(() => [...new Set(NOTICES.map((n) => n.date.slice(0, 4)).filter(Boolean))].sort().reverse(), []);
  const page = Math.max(1, Number(params.get('page') || 1));
  const pages = Math.max(1, Math.ceil(results.length / PAGE));
  const set = (k: string, v: string | null) => { const n = new URLSearchParams(params); if (v) n.set(k, v); else n.delete(k); n.delete('page'); setParams(n); };
  const active = (['kind', 'year', 'q'] as const).filter((k) => params.get(k));

  const sort = params.get('sort') === 'old' ? 'old' : 'new';
  const ordered = useMemo(() => (sort === 'old' ? [...results].reverse() : results), [results, sort]);
  return (
    <>
      <Crumbs items={[{ label: t('notices', lang) }]} />
      <div className="wrap">
        <header className="page-head has-art compact">
          <div className="ph-text">
            <h1>{kind ? NOTICE_KINDS[kind][lang] : (bn ? 'বিজ্ঞপ্তি, প্রেস রিলিজ ও দরপত্র' : 'Notices, press releases and tenders')}</h1>
            <p className="lede">{bn ? 'তারিখ, ধরন বা ক্রমিক নম্বর দিয়ে বিজ্ঞপ্তি দেখুন।' : 'Browse notices by date, type or serial number.'}</p>
          </div>
          <HeroArt k="notices" />
        </header>
        <section className="find" aria-labelledby="nfind-h">
          <div className="find-top">
            <h2 id="nfind-h">{bn ? 'বিজ্ঞপ্তি খুঁজুন' : 'Find a notice'}</h2>
            <form className="find-search" role="search" onSubmit={(e) => { e.preventDefault(); set('q', ((e.currentTarget.elements.namedItem('q') as HTMLInputElement).value || '').trim() || null); }}>
              <span className="find-input">
                <IconSearch size={20} />
                <input name="q" type="search" defaultValue={q} key={q} aria-label={bn ? 'শিরোনাম বা ক্রমিক নম্বর' : 'Title or serial number'}
                  placeholder={bn ? 'শিরোনাম বা ক্রমিক নম্বর দিয়ে খুঁজুন' : 'Search by title or serial number'} />
              </span>
              <button type="submit" className="btn find-btn">{t('search', lang)}</button>
            </form>
          </div>
          <div className="find-filters nf" role="group" aria-label={t('filters', lang)}>
            <div className="field">
              <label htmlFor="n-kind">{t('type', lang)}</label>
              <select id="n-kind" value={kind ?? ''} onChange={(e) => set('kind', e.target.value || null)}>
                <option value="">{bn ? 'সব ধরন' : 'All types'}</option>
                {(Object.keys(NOTICE_KINDS) as NoticeKind[]).filter((k) => NOTICES.some((n) => n.kind === k)).map((k) => <option key={k} value={k}>{NOTICE_KINDS[k][lang]}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="n-year">{t('year', lang)}</label>
              <select id="n-year" value={year ?? ''} onChange={(e) => set('year', e.target.value || null)}>
                <option value="">{bn ? 'সব বছর' : 'All years'}</option>
                {years.map((y) => <option key={y} value={y}>{num(y, lang)}</option>)}
              </select>
            </div>
            <label className="find-check"><input type="checkbox" checked={staff} onChange={(e) => set('staff', e.target.checked ? '1' : null)} /> {bn ? `কর্মী প্রশাসনের আদেশও দেখান (${num(hiddenStaff, lang)})` : `Include staff administration orders (${hiddenStaff})`}</label>
            <button type="button" className="find-clear" onClick={() => setParams(new URLSearchParams())}>{bn ? 'ফিল্টার মুছুন' : 'Clear filters'}</button>
          </div>
        </section>
        <section aria-labelledby="nres-h" aria-live="polite" className="res">
          <div className="res-head">
            <h2 id="nres-h" className="result-count">{num(results.length, lang)} {t('results', lang)}</h2>
            {active.map((k) => (
              <button key={k} type="button" className="chip" onClick={() => set(k, null)}>
                {k === 'kind' ? NOTICE_KINDS[params.get(k) as NoticeKind]?.[lang] : k === 'year' ? num(params.get(k)!, lang) : `“${params.get(k)}”`} <span aria-hidden="true">×</span>
                <span className="visually-hidden">{bn ? ' সরান' : ' remove'}</span>
              </button>
            ))}
            <span className="res-tools">
              <Ext href="https://nbr.gov.bd/information-library/latest_updates/eng" showDomain={false}>{bn ? 'সরকারি বিজ্ঞপ্তি আর্কাইভ খুলুন' : 'Open official notice archive'}</Ext>
              <label className="sort">{bn ? 'সাজান:' : 'Sort:'}
                <select value={sort} onChange={(e) => set('sort', e.target.value === 'old' ? 'old' : null)}>
                  <option value="new">{bn ? 'নতুন আগে' : 'Newest first'}</option>
                  <option value="old">{bn ? 'পুরোনো আগে' : 'Oldest first'}</option>
                </select>
              </label>
            </span>
          </div>
          {results.length ? (
            <div className="reg"><ul className="register">{ordered.slice((page - 1) * PAGE, page * PAGE).map((n) => <NoticeRow key={n.id} n={n} />)}</ul></div>
          ) : <NoResults lang={lang} q={q || null} onClear={() => setParams(new URLSearchParams())} />}
          <Pager page={Math.min(page, pages)} pages={pages} total={results.length} />
        </section>
      </div>
    </>
  );
}

export function NoticePage() {
  const lang = useLang();
  const bn = lang === 'bn';
  const { id } = useParams();
  const loc = useLocation();
  const navigate = useNavigate();
  const n = noticeById(id);
  const p = n ? pick(n.title as { bn: string }, lang) : null;
  usePageTitle(p?.text ?? '');
  if (!n || !p) return <NotFound kind="notice" />;
  const from = (loc.state as { from?: string } | null)?.from;
  return (
    <>
      <Crumbs items={[{ label: t('notices', lang), to: `/${lang}/notices` }, { label: NOTICE_KINDS[n.kind][lang], to: `/${lang}/notices?kind=${n.kind}` }, { label: p.text.length > 60 ? p.text.slice(0, 57) + '…' : p.text, lang: p.lang }]} />
      <div className="wrap">
        {from && <p className="back-link"><button type="button" className="linkish" onClick={() => navigate(-1)}><IconBack size={16} /> {t('backToResults', lang)}</button></p>}
        <article className="circular">
          <header className="circular-head">
            <p className="kicker">{NOTICE_KINDS[n.kind][lang]}</p>
            <h1 lang={p.lang}>{p.text}</h1>
          </header>
          <dl className="memo">
            <div><dt>{t('issued', lang)}</dt><dd>{n.date ? <time dateTime={n.date}>{fmtDate(n.date, lang)}</time> : '—'}</dd></div>
            <div><dt>{bn ? 'ক্রমিক' : 'Serial'}</dt><dd className="doc-id">{n.serial ? num(n.serial, lang) : (bn ? 'উল্লেখ নেই' : 'Not stated')}</dd></div>
            <div><dt>{t('issuer', lang)}</dt><dd>{bn ? 'জাতীয় রাজস্ব বোর্ড (প্রকাশক)' : 'National Board of Revenue (publisher)'}</dd></div>
            <div><dt>{bn ? 'ফাইল' : 'File'}</dt><dd>{fileExt(n.file)} · <span className="domain">{hostOf(n.file)}</span></dd></div>
          </dl>
          <p className="small">{bn ? 'জারিকারী শাখা বা স্মারক নম্বর এনবিআরের তালিকায় দেওয়া নেই; মূল নথিতে দেখুন।' : 'NBR’s list does not state the issuing section or memo number; see the original document.'}</p>
          <div className="doc-actions">
            <a className="btn" href={n.file} rel="noopener"><IconDoc size={18} /> {t('openDoc', lang)} ({fileExt(n.file)})</a>
            <Link className="btn quiet" to={`/${lang}/notices?kind=${n.kind}`}>{bn ? 'একই ধরনের বিজ্ঞপ্তি' : 'More of this type'}</Link>
          </div>
          <h2 className="h-small">{bn ? 'যে সরকারি পাতায় পাওয়া গেছে' : 'Listed on these official pages'}</h2>
          <ul>{n.sources.map((s) => <li key={s}><Ext href={s}>{s.replace('https://nbr.gov.bd/', '') || 'nbr.gov.bd'}</Ext></li>)}</ul>
        </article>
      </div>
    </>
  );
}
