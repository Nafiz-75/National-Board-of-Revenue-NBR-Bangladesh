import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { GROUPS, SCREENS, groupOf, screenById, type ScreenDef } from '../data/screenList';
import { detectLang, num, useLang, type B } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { Crumbs } from '../components/Crumbs';
import { Ext } from '../components/Ext';
import { HeroArt } from '../components/HeroArt';
import { IconChevronRight } from '../components/Icons';
import { BlockView } from '../components/screens/Blocks';
import { Listing } from '../components/screens/Listing';
import { Shell } from '../components/screens/Shell';
import type { RowsBlock, ScreenData, TableBlock } from '../components/screens/types';
import { NotFound } from './NotFound';
import '../styles/screens.css';

const FILES = import.meta.glob<{ default: ScreenData }>('../data/screens/s*.json');

/** Project pages share one row of tabs, like the tabs on the original. */
const PROJECT_TABS: [string[], [string, B][]][] = [
  [['149', '153', '158', '159', '160', '161', '162', '163'], [
    ['153', { bn: 'সারসংক্ষেপ', en: 'Overview' }], ['158', { bn: 'দল', en: 'Team' }], ['159', { bn: 'অভিযোগ', en: 'Grievances' }], ['160', { bn: 'প্রস্তাব (ডিপিপি)', en: 'Proposal' }],
    ['161', { bn: 'ক্রয়', en: 'Procurement' }], ['162', { bn: 'নথি', en: 'Documents' }], ['163', { bn: 'সংবাদ', en: 'News' }]]],
  [['152', '157', '164', '165', '166'], [
    ['157', { bn: 'সারসংক্ষেপ', en: 'Overview' }], ['164', { bn: 'ক্রয়', en: 'Procurement' }], ['165', { bn: 'নথি', en: 'Documents' }], ['166', { bn: 'সংবাদ', en: 'News' }]]],
];

const NOTES: Record<string, B> = {
  '017': { bn: 'কর্মকর্তাদের ব্যক্তিগত মোবাইল নম্বর, ব্যক্তিগত ইমেইল ও ছবি এখানে পুনঃপ্রকাশ করা হয়নি। প্রয়োজনে সরকারি পাতা দেখুন।', en: 'Officers’ personal mobile numbers, personal email addresses and photographs are not repeated here. See the official page if you need them.' },
  '018': { bn: 'সরকারি তালিকার পরীক্ষামূলক সারিগুলো ও ছবি বাদ দেওয়া হয়েছে।', en: 'Placeholder rows and photographs on the official list are left out.' },
  '020': { bn: 'সরকারি পাতার কোনো কোনো ঠিকানা একে অন্যের সঙ্গে মিলে যায়। যাওয়ার আগে ফোনে নিশ্চিত হোন।', en: 'Some addresses on the official page repeat each other. Confirm by phone before you travel.' },
  '050': { bn: 'সরকারি ভ্যাট এডিআর তালিকার অর্থহীন নামের ফাইলগুলো বাদ দেওয়া হয়েছে।', en: 'Files with meaningless names in the official VAT ADR list are left out.' },
  '099': { bn: 'প্রতিষ্ঠানের যোগাযোগ নম্বর এখানে পুনঃপ্রকাশ করা হয়নি।', en: 'Contact numbers of the listed businesses are not repeated here.' },
  '144': { bn: 'সরকারি পাতায় শুধু একটি পরীক্ষামূলক রেকর্ড ছিল, তা এখানে দেখানো হয়নি।', en: 'The official page listed only a test record, which is not repeated here.' },
  '158': { bn: 'দলের সদস্যদের ব্যক্তিগত ফোন ও ইমেইল এখানে পুনঃপ্রকাশ করা হয়নি।', en: 'Team members’ personal phone numbers and email addresses are not repeated here.' },
};

/** Where to go when the official page itself has nothing on it. */
const NEXT: Record<string, [B, string][]> = {
  help: [[{ bn: 'সচরাচর জিজ্ঞাসা', en: 'Frequently asked questions' }, 'help/faq'], [{ bn: 'বিরোধ নিষ্পত্তি (এডিআর)', en: 'Dispute resolution' }, 'help/dispute-resolution'], [{ bn: 'যোগাযোগ', en: 'Contact NBR' }, 'contact']],
  about: [[{ bn: 'কর্মকর্তাবৃন্দ', en: 'NBR officers' }, 'about/officers'], [{ bn: 'যোগাযোগ', en: 'Contact NBR' }, 'contact']],
  rti: [[{ bn: 'তথ্য অধিকার', en: 'Right to information' }, 'about/right-to-information'], [{ bn: 'তথ্য অধিকার বিধি', en: 'Disclosure rules' }, 'rti/rules']],
  projects: [[{ bn: 'প্রকল্পসমূহ', en: 'All projects' }, 'explore/projects']],
};

function Empty({ def, soon }: { def: ScreenDef; soon: boolean }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const next = NEXT[def.group] ?? [[{ bn: 'নথি খুঁজুন', en: 'Find a document' }, 'documents'], [{ bn: 'যোগাযোগ', en: 'Contact NBR' }, 'contact']] as [B, string][];
  return (
    <div className="empty">
      <h2>{soon ? (bn ? 'এনবিআর এখনো এই পাতার তথ্য প্রকাশ করেনি' : 'NBR has not published this page yet') : (bn ? 'এই পাতায় কোনো রেকর্ড নেই' : 'Nothing is published on this page')}</h2>
      <p>{soon
        ? (bn ? 'সরকারি পাতায় শুধু “শীঘ্রই আসছে” বা “হালনাগাদ হচ্ছে” লেখা ছিল। আমরা কোনো তথ্য বানিয়ে দিইনি।' : 'The official page said only “Coming soon” or “Updating”. Nothing has been made up to fill it.')
        : (bn ? 'সংগ্রহের দিন সরকারি পাতাটি খালি ছিল।' : 'The official page was empty on the day it was captured.')}</p>
      <div className="sc-actions">{next.map(([label, to]) => <Link key={to} className="btn secondary" to={`/${lang}/${to}`}>{label[lang]}</Link>)}</div>
    </div>
  );
}

export function ScreenPage({ id }: { id: string }) {
  const lang = useLang();
  const bn = lang === 'bn';
  // The tariff schedule has two addresses on the original; both show the same chapters.
  const def = screenById(id);
  const [data, setData] = useState<ScreenData | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let live = true;
    setData(null);
    setFailed(false);
    const load = FILES[`../data/screens/s${id}.json`];
    if (!load) { setFailed(true); return; }
    load().then((m) => live && setData(m.default), () => live && setFailed(true));
    return () => { live = false; };
  }, [id]);
  if (!def) return <NotFound />;

  const tabs = PROJECT_TABS.find(([ids]) => ids.includes(id));
  let body: ReactNode = <p className="sc-loading" role="status">{bn ? 'লোড হচ্ছে…' : 'Loading…'}</p>;
  if (failed) body = <div className="empty" role="alert"><h2>{bn ? 'তালিকাটি লোড করা যায়নি' : 'This list could not be loaded'}</h2><button type="button" className="btn" onClick={() => location.reload()}>{bn ? 'আবার চেষ্টা করুন' : 'Try again'}</button></div>;
  else if (data && data.id === id) {
    const lists = data.blocks.filter((b): b is RowsBlock | TableBlock => b.type === 'rows' || b.type === 'table');
    const total = lists.find((b): b is RowsBlock => b.type === 'rows' && !!b.total)?.total;
    body = (
      <>
        {NOTES[id] && <p className="sc-note">{NOTES[id][lang]}</p>}
        {total && lists[0].rows.length < total && (
          <p className="sc-note">{bn ? `সরকারি তালিকায় ${num(total, lang)}টি আছে; এখানে সাম্প্রতিক ${num(lists[0].rows.length, lang)}টি।` : `The official list holds ${total}; the latest ${lists[0].rows.length} are shown here.`}</p>
        )}
        {data.empty ? <Empty def={def} soon={data.empty === 'soon'} />
          : lists.length && lists.length === data.blocks.length ? <Listing key={id} sections={lists} name={def.title[lang]} />
          : data.blocks.map((b, i) => <BlockView key={`${id}-${i}`} b={b} />)}
      </>
    );
  }

  return (
    <Shell title={def.title[lang]} intro={def.intro?.[lang]} art={def.art ?? groupOf(def.group).art} group={def.group} current={id} wide={def.wide}>
      {tabs && (
        <nav className="sc-tabs" aria-label={bn ? 'প্রকল্পের পাতা' : 'Project pages'}>
          {tabs[1].map(([to, label]) => <Link key={to} to={`/${lang}/${screenById(to)!.path}`} aria-current={to === id ? 'page' : undefined}>{label[lang]}</Link>)}
        </nav>
      )}
      {body}
      <p className="meta-note sc-source">
        {bn ? 'তথ্য সংগ্রহ: ৮–১৪ ডিসেম্বর ২০২৬। ' : 'Content captured 8–14 December 2026. '}
        <Ext href={`https://nbr.gov.bd${def.source}`} showDomain={false} lang={detectLang(bn ? 'সরকারি' : 'Official')}>{bn ? 'সরকারি মূল পাতা' : 'Official source page'}</Ext>
      </p>
    </Shell>
  );
}

/* ------------------------------------------------------------------ All sections */
export function Explore({ only }: { only?: string }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const groups = only ? GROUPS.filter((g) => g.id === only) : GROUPS;
  const title = only && groups[0] ? groups[0].title[lang] : (bn ? 'সব বিভাগ' : 'All sections');
  usePageTitle(title);
  if (only && !groups.length) return <NotFound />;
  return (
    <>
      <Crumbs items={only ? [{ label: bn ? 'সব বিভাগ' : 'All sections', to: `/${lang}/explore` }, { label: title }] : [{ label: title }]} />
      <div className="wrap">
        <header className="page-head has-art compact roomy">
          <div className="ph-text">
            <h1>{title}</h1>
            <p className="lede">{only ? groups[0].intro[lang] : (bn ? 'পুরোনো সাইটের প্রতিটি অংশের পাতা, বিষয় অনুযায়ী।' : 'A page for every part of the old site, grouped by subject.')}</p>
          </div>
          <HeroArt k={only ? groups[0].art : 'services'} />
        </header>
        <ul className="dir-cards">
          {groups.map((g) => (
            <li key={g.id} className={`dir-card${only ? ' sc-solo' : ''}`}>
              <div className="dir-card-head"><h2>{only ? <span>{g.title[lang]}</span> : <Link to={`/${lang}/explore/${g.id}`}>{g.title[lang]}</Link>}</h2></div>
              <p className="dir-who">{g.intro[lang]}</p>
              <ul className="dir-links">
                {SCREENS.filter((s) => s.group === g.id && (only || !s.child)).slice(0, only ? 999 : 6).map((s) => (
                  <li key={s.id}><Link to={`/${lang}/${s.path}`}><span>{s.title[lang]}</span><IconChevronRight size={18} /></Link></li>
                ))}
                {!only && SCREENS.filter((s) => s.group === g.id && !s.child).length > 6 && (
                  <li><Link to={`/${lang}/explore/${g.id}`}><span><b>{bn ? 'সব দেখুন' : 'See all'}</b></span><IconChevronRight size={18} /></Link></li>
                )}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
