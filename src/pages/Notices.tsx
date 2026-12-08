import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { NOTICES, NOTICE_KINDS, expandQuery, noticeById, norm } from '../data';
import type { NoticeKind } from '../data/types';
import { Crumbs } from '../components/Crumbs';
import { Pager } from '../components/Pager';
import { NoticeRow, fileExt } from '../components/Rows';
import { Ext, hostOf } from '../components/Ext';
import { fmtDate, num, pick, t, useLang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { IconBack, IconDoc, IconFilter } from '../components/Icons';
import { NoResults } from './Documents';
import { NotFound } from './NotFound';

const PAGE = 20;
export const STAFF_RE = /(পিআরএল|অবসর|বদলি|পদায়ন|পাসপোর্ট|ছুটি|যোগদান|অব্যাহতি|অবমুক্ত|পদোন্নতি|অনাপত্তি|Transfer|posting|PRL|leave|NOC|joining|discharge)/i;
export const isStaffNotice = (n: { title: { bn?: string; en?: string } }) => STAFF_RE.test(`${n.title.bn ?? ''} ${n.title.en ?? ''}`);

export function Notices() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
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

  return (
    <>
      <Crumbs items={[{ label: t('notices', lang) }]} />
      <div className="wrap">
        <header className="page-head">
          <h1>{kind ? NOTICE_KINDS[kind][lang] : (bn ? 'বিজ্ঞপ্তি, প্রেস রিলিজ ও দরপত্র' : 'Notices, press releases and tenders')}</h1>
          <p className="lede">{bn ? 'তারিখ অনুযায়ী সাজানো — সবচেয়ে নতুন আগে। প্রতিটি সারিতে তারিখ, ধরন ও ক্রমিক নম্বর একসঙ্গে।' : 'Newest first. Each row shows the date, type and serial number together.'}</p>
        </header>
        <div className="layout-filter">
          <div>
            <button type="button" className="btn quiet filter-toggle" aria-expanded={open} aria-controls="n-filters" onClick={() => setOpen((o) => !o)}>
              <IconFilter size={18} /> {open ? t('hideFilters', lang) : t('showFilters', lang)}{active.length > 0 && ` (${num(active.length, lang)})`}
            </button>
            <form id="n-filters" className="filters" data-open={open} onSubmit={(e) => e.preventDefault()} aria-label={t('filters', lang)}>
              <div className="field">
                <label htmlFor="n-q">{bn ? 'শিরোনাম বা ক্রমিক' : 'Title or serial'}</label>
                <input id="n-q" type="search" defaultValue={q} key={q}
                  onKeyDown={(e) => { if (e.key === 'Enter') set('q', (e.target as HTMLInputElement).value.trim() || null); }}
                  onBlur={(e) => { if (e.target.value.trim() !== q) set('q', e.target.value.trim() || null); }} />
              </div>
              <fieldset>
                <legend>{t('type', lang)}</legend>
                <label><input type="radio" name="kind" checked={!kind} onChange={() => set('kind', null)} /> {t('all', lang)}</label>
                {(Object.keys(NOTICE_KINDS) as NoticeKind[]).filter((k) => NOTICES.some((n) => n.kind === k)).map((k) => (
                  <label key={k}><input type="radio" name="kind" checked={kind === k} onChange={() => set('kind', k)} /> {NOTICE_KINDS[k][lang]}</label>
                ))}
              </fieldset>
              <div className="field">
                <label htmlFor="n-year">{t('year', lang)}</label>
                <select id="n-year" value={year ?? ''} onChange={(e) => set('year', e.target.value || null)}>
                  <option value="">{t('all', lang)}</option>
                  {years.map((y) => <option key={y} value={y}>{num(y, lang)}</option>)}
                </select>
              </div>
              <fieldset>
                <legend>{bn ? 'কর্মী প্রশাসন' : 'Staff administration'}</legend>
                <label><input type="checkbox" checked={staff} onChange={(e) => set('staff', e.target.checked ? '1' : null)} /> {bn ? `বদলি, পিআরএল, ছুটির আদেশও দেখান (${num(hiddenStaff, lang)})` : `Also show transfer, PRL and leave orders (${hiddenStaff})`}</label>
              </fieldset>
            </form>
          </div>
          <section aria-labelledby="nres-h" aria-live="polite">
            <h2 id="nres-h" className="result-count">{num(results.length, lang)} {t('results', lang)}</h2>
            {active.length > 0 && (
              <div className="active-filters">
                {active.map((k) => (
                  <button key={k} type="button" className="chip" onClick={() => set(k, null)}>
                    {k === 'kind' ? NOTICE_KINDS[params.get(k) as NoticeKind]?.[lang] : k === 'year' ? num(params.get(k)!, lang) : `“${params.get(k)}”`} <span aria-hidden="true">×</span>
                    <span className="visually-hidden">{bn ? ' সরান' : ' remove'}</span>
                  </button>
                ))}
                <button type="button" className="linkish" onClick={() => setParams(new URLSearchParams())}>{t('clearFilters', lang)}</button>
              </div>
            )}
            {results.length ? (
              <ul className="register">{results.slice((page - 1) * PAGE, page * PAGE).map((n) => <NoticeRow key={n.id} n={n} />)}</ul>
            ) : <NoResults lang={lang} q={q || null} onClear={() => setParams(new URLSearchParams())} />}
            <Pager page={Math.min(page, pages)} pages={pages} total={results.length} />
            <p className="meta-note">{bn
              ? 'নমুনা: nbr.gov.bd-এর প্রথম পাতা ও বিজ্ঞপ্তি তালিকার প্রথম পৃষ্ঠাগুলো (৮ ডিসেম্বর ২০২৬)। পুরোনো বিজ্ঞপ্তি সরকারি আর্কাইভে:'
              : 'Sample: nbr.gov.bd homepage and the first pages of its notice lists (8 Dec 2026). Older notices are in the official archive:'}{' '}
              <Ext href="https://nbr.gov.bd/information-library/latest_updates/eng">latest_updates</Ext></p>
          </section>
        </div>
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
          {isStaffNotice(n) && <div className="callout"><p>{bn ? 'এটি কর্মী প্রশাসন সংক্রান্ত আদেশ।' : 'This is a staff administration order.'}</p></div>}
          <h2 className="h-small">{bn ? 'যে সরকারি পাতায় পাওয়া গেছে' : 'Listed on these official pages'}</h2>
          <ul>{n.sources.map((s) => <li key={s}><Ext href={s}>{s.replace('https://nbr.gov.bd/', '') || 'nbr.gov.bd'}</Ext></li>)}</ul>
        </article>
      </div>
    </>
  );
}
