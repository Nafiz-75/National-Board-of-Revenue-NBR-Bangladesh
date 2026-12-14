import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CATEGORIES, OFFICES, PORTALS, SERVICES, DOCUMENTS, NOTICES, search, DOC_TYPES, WINGS, NOTICE_KINDS } from '../data';
import { INFO_GROUPS, INFO_PAGES, infoPage, type InfoLink } from '../data/institution';
import boxOrg from '../assets/art/box-org.webp';
import boxGov from '../assets/art/box-gov.webp';
import boxProg from '../assets/art/box-prog.webp';
import { ROUTE_MAP } from '../data/routeMap';
import { HostStatus } from '../components/HostStatus';
import { HeroArt } from '../components/HeroArt';
import { Crumbs } from '../components/Crumbs';
import { Ext, hostOf } from '../components/Ext';
import { SearchForm } from '../components/SearchForm';
import { DocRow, NoticeRow } from '../components/Rows';
import { Pager } from '../components/Pager';
import { num, t, useLang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { IconArrow, IconPhone } from '../components/Icons';
import { NotFound } from './NotFound';
import { PHOTOS } from '../data/photos';
import { GROUPS, SCREENS, localPath } from '../data/screenList';
import { IconExternal, IconSearch } from '../components/Icons';


/* ------------------------------------------------------------------ Online systems */
export function Portals() {
  const lang = useLang();
  const bn = lang === 'bn';
  usePageTitle(t('portals', lang));
  const groups: { id: string; title: string }[] = [
    { id: 'income-tax', title: WINGS['income-tax'][lang] }, { id: 'vat', title: WINGS.vat[lang] },
    { id: 'customs', title: WINGS.customs[lang] }, { id: 'general', title: bn ? 'পরিশোধ, অভিযোগ ও অন্যান্য' : 'Payment, complaints and other' },
  ];
  const tabs = [{ id: 'all', title: bn ? 'সব সিস্টেম' : 'All systems' }, ...groups];
  const [tab, setTab] = useState('all');
  const [pq, setPq] = useState('');
  const rows = PORTALS.filter((p) => (tab === 'all' || p.wing === tab)
    && (!pq || `${p.name.bn ?? ''} ${p.name.en ?? ''} ${p.url}`.toLowerCase().includes(pq.toLowerCase())));
  return (
    <>
      <Crumbs items={[{ label: t('portals', lang) }]} />
      <div className="wrap">
        <header className="page-head has-art">
          <div className="ph-text">
            <h1>{bn ? 'সরকারি অনলাইন সিস্টেম' : 'Official online systems'}</h1>
            <p className="lede">{bn ? 'এনবিআরের লেনদেন এই আলাদা সাইটগুলোতে হয়।' : 'NBR transactions happen on these separate sites.'}</p>
          </div>
          <HeroArt k="portals" />
        </header>
        <p className="addr-check"><strong>{bn ? 'পাসওয়ার্ড দেওয়া বা টাকা পাঠানোর আগে ঠিকানা মিলিয়ে নিন।' : 'Check the address before entering passwords or making payments.'}</strong></p>
        <section className="section portal-find" aria-labelledby="pf-h">
          <div className="pf-head">
            <h2 id="pf-h">{bn ? 'একটি অনলাইন সিস্টেম খুঁজুন' : 'Find an online system'}</h2>
            <label className="pf-search">
              <span className="visually-hidden">{bn ? 'নাম বা ওয়েব ঠিকানা দিয়ে খুঁজুন' : 'Search by name or web address'}</span>
              <IconSearch size={20} />
              <input type="search" value={pq} onChange={(e) => setPq(e.target.value)} placeholder={bn ? 'নাম বা ওয়েব ঠিকানা দিয়ে খুঁজুন' : 'Search by name or web address'} />
            </label>
          </div>
          <div className="pf-tabs" role="tablist" aria-label={bn ? 'ধরন' : 'Type'}>
            {tabs.map((g) => (
              <button key={g.id} type="button" role="tab" aria-selected={tab === g.id} className={tab === g.id ? 'on' : undefined} onClick={() => setTab(g.id)}>{g.title}</button>
            ))}
          </div>
          <div className="table-scroll pf-panel" tabIndex={0} role="region" aria-labelledby="pf-h">
            <table className="data pf-table">
              <thead><tr><th scope="col">{bn ? 'সিস্টেম' : 'System'}</th><th scope="col">{bn ? 'যা করা যায়' : 'What you can do'}</th><th scope="col">{bn ? 'ঠিকানা' : 'Address'}</th><th scope="col"><span className="visually-hidden">{bn ? 'খুলুন' : 'Open'}</span></th></tr></thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} id={p.id}>
                    <th scope="row">{p.name[lang] ?? p.name.bn}</th>
                    <td>{p.does[lang] ?? p.does.bn}</td>
                    <td><span className="domain pf-domain">{hostOf(p.url)}</span> <HostStatus url={p.url} lang={lang} compact /></td>
                    <td className="pf-open"><Ext href={p.url} showDomain={false} className="btn outline pf-btn">{bn ? 'খুলুন' : 'Open'}</Ext></td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={4}>{bn ? 'কিছু পাওয়া যায়নি।' : 'No systems match.'}</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
        <p className="sc-actions">
          <Link className="btn secondary" to={`/${lang}/portals/all`}>{bn ? 'অনুবিভাগ অনুযায়ী সব ই-সেবা' : 'All e-services by wing'}</Link>
          <Link className="btn quiet" to={`/${lang}/tools/vat-calculator`}>{bn ? 'ভ্যাট ক্যালকুলেটর' : 'VAT calculator'}</Link>
          <Link className="btn quiet" to={`/${lang}/tools/bin-check`}>{bn ? 'বিআইএন যাচাই' : 'BIN check'}</Link>
        </p>
        <p className="meta-note">{bn
          ? '“৮ ডিসে. পরীক্ষা” মানে ৮ ডিসেম্বর ২০২৬-এ স্বয়ংক্রিয়ভাবে ঠিকানাটি খোলার চেষ্টা (ব্যর্থ হলে আরেকবার)। “সনদ-শৃঙ্খল অসম্পূর্ণ” মানে সাইটটি খোলে, তবে সার্ভার পূর্ণ নিরাপত্তা সনদ পাঠায় না; সাধারণ ব্রাউজার সাধারণত তা নিজে পূরণ করে। “সাড়া দেয়নি” মানে পরীক্ষার স্থান থেকে সে সময়ে সংযোগ হয়নি — সেবাটি বন্ধ, তা নয়।'
          : '“Checked 8 Dec” means an automated attempt to open the address on 8 Dec 2026 (retried once on failure). “Incomplete certificate chain” means the site loads but the server does not send its full certificate chain; ordinary browsers usually complete it themselves. “No response” means no connection from the test location at that moment — not that the service is closed.'}</p>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Contact & offices */
type OfficeTab = 'all' | 'income-tax' | 'vat' | 'customs' | 'other';
const officeKind = (name: string): OfficeTab => /custom(s)? house|customs house/i.test(name) ? 'customs' : /vat|excise/i.test(name) ? 'vat' : /tax/i.test(name) ? 'income-tax' : 'other';

export function Contact() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const group = params.get('group') as OfficeTab | null;
  const [tab, setTab] = useState<OfficeTab>(group && ['income-tax', 'vat', 'customs', 'other'].includes(group) ? group : 'all');
  const [all, setAll] = useState(false);
  usePageTitle(t('offices', lang));
  const tabs: [OfficeTab, string][] = [['all', bn ? 'সব অফিস' : 'All offices'], ['income-tax', bn ? 'আয়কর' : 'Income tax'], ['vat', bn ? 'ভ্যাট' : 'VAT'], ['customs', bn ? 'কাস্টমস' : 'Customs'], ['other', bn ? 'অন্যান্য' : 'Other']];
  const rows = useMemo(() => {
    const nq = q.trim().toLowerCase();
    return OFFICES.filter((o) => {
      const name = `${o.name.bn ?? ''} ${o.name.en ?? ''}`;
      if (tab !== 'all' && officeKind(name) !== tab) return false;
      return !nq || name.toLowerCase().includes(nq);
    });
  }, [q, tab]);
  const LIMIT = 12;
  const visible = all || q || tab !== 'all' ? rows : rows.slice(0, LIMIT);
  const hot: [string, string, string][] = [
    [bn ? 'আয়কর তথ্য ও সেবা' : 'Income tax information', '333', '333'],
    [bn ? 'ভ্যাট অনলাইন' : 'VAT online', '16555', '16555'],
    [bn ? 'ই-রিটার্ন' : 'e-Return', '09643 717171', '09643717171'],
    [bn ? 'বাংলাদেশ সিঙ্গেল উইন্ডো' : 'Bangladesh Single Window', '16139', '16139'],
    [bn ? 'উৎসে কর কর্তন/সংগ্রহ' : 'Tax deducted at source', '09612 282727', '09612282727'],
  ];
  return (
    <>
      <Crumbs items={[{ label: bn ? 'যোগাযোগ' : 'Contact' }]} />
      <div className="wrap">
        <header className="page-head has-art compact">
          <div className="ph-text">
            <h1>{bn ? 'যোগাযোগ ও মাঠ অফিস' : 'Contact and field offices'}</h1>
            <p className="lede">{bn ? 'হটলাইন খুঁজুন, অথবা কর, ভ্যাট বা কাস্টমস অফিস দেখুন।' : 'Find a helpline or look up a tax, VAT or customs office.'}</p>
          </div>
          <HeroArt k="contact" />
        </header>
        <section aria-labelledby="hot-h" className="helplines">
          <h2 id="hot-h">{bn ? 'হটলাইন' : 'Helplines'}</h2>
          <ul className="hl-cards">
            {hot.map(([label, shown, tel]) => (
              <li key={tel}>
                <span className="hl-ico" aria-hidden="true"><IconPhone size={22} /></span>
                <span className="hl-body"><span className="hl-label">{label}</span><a href={`tel:${tel}`} className="hl-num">{shown}</a></span>
              </li>
            ))}
          </ul>
        </section>
        <section id="offices" aria-labelledby="off-h" className="foffice">
          <h2 id="off-h">{bn ? 'মাঠ অফিস খুঁজুন' : 'Find a field office'}</h2>
          <div className="find-input wide">
            <IconSearch size={20} />
            <input id="off-q" type="search" value={q} onChange={(e) => { setQ(e.target.value); setAll(false); }} aria-label={bn ? 'অফিসের নাম বা শহর' : 'Office name or city'}
              placeholder={bn ? 'অফিসের নাম বা শহর দিয়ে খুঁজুন' : 'Search by office name or city'} />
          </div>
          <div className="o-tabs" role="group" aria-label={bn ? 'অফিসের ধরন' : 'Office type'}>
            {tabs.map(([k, l]) => <button key={k} type="button" aria-pressed={tab === k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setAll(false); }}>{l}</button>)}
          </div>
          {rows.length === 0 ? (
            <div className="empty" role="status"><p>{bn ? 'কোনো অফিস মেলেনি।' : 'No office matches.'} <button className="linkish" onClick={() => { setQ(''); setTab('all'); }}>{bn ? 'ফিল্টার মুছুন' : 'Clear filters'}</button></p></div>
          ) : (
            <div className="table-scroll o-table" tabIndex={0} role="region" aria-label={bn ? 'মাঠ অফিস' : 'Field offices'}>
              <table className="data">
                <thead><tr><th scope="col">{bn ? 'অফিস' : 'Office'}</th><th scope="col">{bn ? 'ফোন' : 'Phone'}</th><th scope="col">{bn ? 'ওয়েবসাইট' : 'Website'}</th><th scope="col"><span className="visually-hidden">{bn ? 'খুলুন' : 'Open'}</span></th></tr></thead>
                <tbody>
                  {visible.map((o) => {
                    const name = o.name[lang] ?? o.name.en ?? o.name.bn ?? '';
                    return (
                      <tr key={o.id}>
                        <th scope="row" lang={o.name[lang] ? lang : (o.name.en ? 'en' : 'bn')}>{name}</th>
                        <td className="num">{o.phone && o.phone !== 'N/A' ? <a href={`tel:${o.phone.replace(/[^\d+]/g, '')}`}>{o.phone}</a> : '–'}</td>
                        <td>{o.website ? <a href={o.website} rel="noopener" className="o-site">{bn ? 'অফিসের ওয়েবসাইট' : 'Office website'} <IconExternal size={13} /></a> : '–'}</td>
                        <td className="o-go">{o.website && <a href={o.website} rel="noopener" aria-label={`${name}: ${hostOf(o.website)}`}><IconExternal size={20} /></a>}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {!all && !q && tab === 'all' && rows.length > LIMIT && (
            <p className="o-more"><button type="button" className="btn outline" onClick={() => setAll(true)}>{bn ? `সব ${num(rows.length, lang)}টি অফিস দেখান` : `Show all ${rows.length} offices`}</button></p>
          )}
          <p className="meta-note">{bn ? 'উৎস:' : 'Source:'} <Ext href="https://nbr.gov.bd/useful-link/eng">nbr.gov.bd/useful-link</Ext>. {bn ? 'কর্মকর্তাদের ব্যক্তিগত ফোন নম্বর এখানে নেই; সরকারি কর্মকর্তা তালিকা দেখুন:' : 'Individual officers’ phone numbers are not repeated here; see the official officers list:'} <Ext href="https://nbr.gov.bd/about-us/nbr-officers-list/eng">nbr-officers-list</Ext></p>
        </section>
        <section className="section" id="business" aria-labelledby="biz-h">
          <div className="section-head"><h2 id="biz-h">{bn ? 'আরও যোগাযোগ' : 'More contacts'}</h2></div>
          <ul className="ol-list">
            {([['contact/useful-links', bn ? 'মাঠ কার্যালয়ের ওয়েবসাইট, ফেসবুক ও দরকারি লিংক' : 'Field office websites, Facebook pages and useful links'],
              ['contact/airport-customs', bn ? 'বিমানবন্দর কাস্টমস' : 'Airport customs'],
              ['about/officers', bn ? 'এনবিআরের কর্মকর্তাবৃন্দ' : 'NBR officers'],
              ['about/business-organisations', bn ? 'ব্যবসায়ী সংগঠন' : 'Business organisations']] as const).map(([to, label]) => (
              <li key={to}><Link className="ol" to={`/${lang}/${to}`}><span className="ol-label">{label}</span><IconArrow size={16} /></Link></li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Help */
export function Help() {
  const lang = useLang();
  const bn = lang === 'bn';
  usePageTitle(t('help', lang));
  return (
    <>
      <Crumbs items={[{ label: t('help', lang) }]} />
      <div className="wrap">
        <header className="page-head">
          <h1>{bn ? 'সাহায্য' : 'Help'}</h1>
          <p className="lede">{bn ? 'কোথায় আটকে গেছেন, সেটি বেছে নিন।' : 'Choose where you are stuck.'}</p>
        </header>
        <div className="help-grid">
          <section className="side-box">
            <h2>{bn ? 'কোন সেবা লাগবে বুঝতে পারছি না' : 'I don’t know which service I need'}</h2>
            <p>{bn ? 'কাজটি নিজের ভাষায় লিখে খুঁজুন, অথবা বিষয় অনুযায়ী দেখুন।' : 'Search for the task in your own words, or browse by subject.'}</p>
            <ul>{CATEGORIES.map((c) => <li key={c.slug}><Link to={`/${lang}/services/${c.slug}`}>{c.title[lang]}</Link></li>)}</ul>
          </section>
          <section className="side-box">
            <h2>{bn ? 'অনলাইন সিস্টেমে সমস্যা' : 'Problem with an online system'}</h2>
            <ul>
              <li>{bn ? 'ই-রিটার্ন:' : 'e-Return:'} <a href="tel:09643717171">09643 717171</a> · <Link to={`/${lang}/services/income-tax/support-ticket`}>{bn ? 'সাপোর্ট টিকেট' : 'support ticket'}</Link></li>
              <li>{bn ? 'ভ্যাট অনলাইন:' : 'VAT online:'} <a href="tel:16555">16555</a></li>
              <li>{bn ? 'আয়কর তথ্য:' : 'Income tax information:'} <a href="tel:333">333</a></li>
              <li>BSW: <a href="tel:16139">16139</a></li>
            </ul>
          </section>
          <section className="side-box">
            <h2>{bn ? 'অভিযোগ বা তথ্য চাই' : 'Complaint or information request'}</h2>
            <ul>
              <li><Link to={`/${lang}/services/help/complaints`}>{bn ? 'অভিযোগ প্রতিকার ব্যবস্থা (জিআরএস)' : 'Grievance redress system (GRS)'}</Link></li>
              <li><Link to={`/${lang}/about/right-to-information`}>{bn ? 'তথ্য অধিকার আবেদন' : 'Right to information request'}</Link></li>
              <li><Link to={`/${lang}/about/citizen-charter`}>{bn ? 'নাগরিক সনদ' : 'Citizen charter'}</Link></li>
            </ul>
          </section>
          <section className="side-box" id="faq">
            <h2>{bn ? 'প্রশ্নোত্তর ও নির্দেশিকা' : 'Questions and guides'}</h2>
            <ul>
              <li><Link to={`/${lang}/help/faq`}>{bn ? 'সব প্রশ্ন খুঁজুন' : 'Search all questions'}</Link></li>
              <li><Link to={`/${lang}/help/faq/income-tax`}>{bn ? 'আয়কর প্রশ্নোত্তর' : 'Income tax FAQ'}</Link></li>
              <li><Link to={`/${lang}/help/faq/vat`}>{bn ? 'ভ্যাট প্রশ্নোত্তর' : 'VAT FAQ'}</Link></li>
              <li><Link to={`/${lang}/help/faq/customs`}>{bn ? 'কাস্টমস প্রশ্নোত্তর' : 'Customs FAQ'}</Link></li>
              <li><Link to={`/${lang}/help/vat-guides`}>{bn ? 'ভ্যাট পরিপালন নির্দেশিকা' : 'VAT compliance guides'}</Link></li>
              <li><Link to={`/${lang}/help/dispute-resolution`}>{bn ? 'বিরোধ নিষ্পত্তি (এডিআর)' : 'Dispute resolution (ADR)'}</Link></li>
              <li><Link to={`/${lang}/tools/e-return-training`}>{bn ? 'ই-রিটার্ন প্রশিক্ষণ নিবন্ধন' : 'e-Return training registration'}</Link></li>
              <li><Ext href="https://nbr.gov.bd/uploads/news-scroller/FAQ_e-Return_-_2026.pdf">{bn ? 'ই-রিটার্ন প্রশ্নোত্তর ২০২৬ (পিডিএফ)' : 'e-Return FAQ 2026 (PDF)'}</Ext></li>
            </ul>
          </section>
        </div>
        <div className="fraud-note"><p>{bn
          ? 'সতর্কতা: এনবিআর প্রতারণা নিয়ে প্রেস বিজ্ঞপ্তি দিয়েছে। কেউ ফোনে বা মেসেজে পাসওয়ার্ড, ওটিপি বা টাকা চাইলে দেবেন না। শুধু সরকারি অনলাইন সিস্টেমের তালিকার ঠিকানা ব্যবহার করুন।'
          : 'Warning: NBR has issued press releases about fraud. Never give a password, OTP or money to someone who asks by phone or message. Use only the addresses in the official online systems list.'}</p>
          <p><Link to={`/${lang}/notices?q=${encodeURIComponent('প্রতারক')}`}>{bn ? 'প্রতারণা বিষয়ক বিজ্ঞপ্তি' : 'Fraud alert notices'}</Link> · <Link to={`/${lang}/portals`}>{bn ? 'সরকারি অনলাইন সিস্টেম' : 'Official online systems'}</Link></p>
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ About */
const boxArt: Record<string, string> = { structure: boxOrg, charter: boxGov, careers: boxProg };
const GROUP_ART: Record<string, string> = { about: 'structure', governance: 'charter', programmes: 'careers' };
const IconChevron = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>;
const PAGE_ART: Record<string, string> = { mandate: 'mandate', leadership: 'leadership', structure: 'structure', media: 'media', careers: 'careers', 'citizen-charter': 'charter', 'right-to-information': 'rti' };
const GROUP_PAGE_ART: Record<string, string> = { about: 'about', governance: 'charter', programmes: 'careers', staff: 'structure' };

export function AboutIndex() {
  const lang = useLang();
  const bn = lang === 'bn';
  usePageTitle(t('about', lang));
  const staff = INFO_PAGES.find((p) => p.group === 'staff');
  return (
    <>
      <Crumbs items={[{ label: t('about', lang) }]} />
      <div className="wrap">
        <header className="page-head has-art compact roomy">
          <div className="ph-text">
            <h1>{bn ? 'জাতীয় রাজস্ব বোর্ড সম্পর্কে' : 'About the National Board of Revenue'}</h1>
            <p className="lede">{bn ? 'বাংলাদেশের কর প্রশাসনের শীর্ষ সংস্থা — আয়কর, ভ্যাট ও কাস্টমস।' : 'The apex body of tax administration in Bangladesh, covering income tax, VAT and customs.'}</p>
          </div>
          <HeroArt k="about" />
        </header>
        <ul className="dir-cards about-cards">
          {INFO_GROUPS.filter((g) => g.id !== 'staff').map((g) => (
            <li key={g.id} className="dir-card">
              <div className="dir-card-head">
                <h2 id={`ig-${g.id}`}>{g.title[lang]}</h2>
                <img src={boxArt[GROUP_ART[g.id]]} alt="" width="120" height="96" loading="lazy" decoding="async" />
              </div>
              <p className="dir-who">{g.intro[lang]}</p>
              <ul className="dir-links" aria-labelledby={`ig-${g.id}`}>
                {INFO_PAGES.filter((p) => p.group === g.id).map((p) => <li key={p.slug}><Link to={`/${lang}/about/${p.slug}`}><span>{p.title[lang]}</span><IconArrow size={18} /></Link></li>)}
                {g.id === 'about' && <li><Link to={`/${lang}/contact`}><span>{bn ? 'মাঠ অফিস ও যোগাযোগ' : 'Field offices and contact'}</span><IconArrow size={18} /></Link></li>}
                {g.id === 'about' && <li><Link to={`/${lang}/about/policies`}><span>{bn ? 'গোপনীয়তা ও ব্যবহারের শর্ত' : 'Privacy and terms'}</span><IconArrow size={18} /></Link></li>}
              </ul>
            </li>
          ))}
        </ul>
        {staff && (
          <section className="staff-band" aria-labelledby="staff-h">
            <h2 id="staff-h">{bn ? 'কর্মকর্তা-কর্মচারীদের প্রশাসনিক আদেশ' : 'Staff administrative orders'}</h2>
            <p>{bn ? 'বদলি-পদায়ন, অবসর-উত্তর ছুটি ও পাসপোর্ট এনওসি।' : 'Transfers, postings, post-retirement leave and passport NOCs.'}</p>
            <Link to={`/${lang}/about/${staff.slug}`}><span>{staff.title[lang]}</span><IconArrow size={18} /></Link>
          </section>
        )}
      </div>
    </>
  );
}

function OfficialLink({ l, lang }: { l: InfoLink; lang: 'bn' | 'en' }) {
  const host = hostOf(l.url);
  const local = localPath(l.url);
  if (local) {
    return (
      <Link className="ol" to={`/${lang}/${local}`}>
        <span className="ol-label">{l.label[lang]}</span>
        <span className="ol-src">{lang === 'bn' ? 'এই সাইটে' : 'On this site'} <IconArrow size={16} /></span>
      </Link>
    );
  }
  return (
    <a className="ol" href={l.url} rel="noopener external" data-external="true">
      <span className="ol-label">{l.label[lang]}</span>
      <span className="ol-src">{host} <IconExternal size={18} /></span>
      <span className="visually-hidden"> ({t('opensOn', lang)} {host}, {t('officialSite', lang)})</span>
    </a>
  );
}

const WingIcon = ({ k }: { k: 'it' | 'vat' | 'customs' }) => (
  <svg width="56" height="56" viewBox="0 0 56 56" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {k === 'it' && <><path d="M12 8h22l8 8v32H12z" /><path d="M34 8v8h8M18 20h10M18 26h14" /><rect x="26" y="32" width="18" height="18" rx="2" /><path d="M30 37h10M30 42h2M34 42h2M38 42h2M30 46h2M34 46h2M38 46h2" /></>}
    {k === 'vat' && <><ellipse cx="22" cy="18" rx="14" ry="5.5" /><path d="M8 18v8c0 3 6 5.5 14 5.5s14-2.500 14-5.500v-8M8 26v8c0 3 6 5.500 14 5.500" /><ellipse cx="36" cy="36" rx="12" ry="5" /><path d="M24 36v6c0 2.800 5.400 5 12 5s12-2.200 12-5v-6" /></>}
    {k === 'customs' && <><path d="M6 38h44l-5 10H12z" /><path d="M14 38V28h26v10M20 28v-6h12v6M26 22v-8M26 14h8l-3 3 3 3h-8" /><path d="M22 33h2M28 33h2M34 33h2" /></>}
  </svg>
);

const LAYOUT: Record<string, { groups?: { title: { bn: string; en: string }; idx: number[] }[]; tiles?: number[]; feature?: boolean; table?: boolean; rest?: boolean; social?: number[] }> = {
  leadership: { groups: [{ title: { bn: 'অর্থমন্ত্রী', en: 'Finance Minister' }, idx: [0, 1] }, { title: { bn: 'এনবিআর চেয়ারম্যান', en: 'NBR Chairman' }, idx: [2, 3] }], rest: true },
  careers: { groups: [{ title: { bn: 'নিয়োগ', en: 'Recruitment' }, idx: [0] }, { title: { bn: 'প্রশিক্ষণ', en: 'Training' }, idx: [1, 2] }] },
  structure: { table: true },
  media: { tiles: [0, 1], rest: true, social: [3, 4] },
  'citizen-charter': { feature: true },
  'right-to-information': { tiles: [0, 1], rest: true },
};

export function InfoView() {
  const lang = useLang();
  const bn = lang === 'bn';
  const { slug } = useParams();
  const p = infoPage(slug);
  usePageTitle(p ? p.title[lang] : '');
  if (!p) return <NotFound />;
  const g = INFO_GROUPS.find((x) => x.id === p.group)!;
  const lay = LAYOUT[p.slug] ?? {};
  const used = new Set<number>([...(lay.groups?.flatMap((x) => x.idx) ?? []), ...(lay.tiles ?? []), ...(lay.social ?? [])]);
  const restLinks = p.links.map((l, i) => ({ l, i })).filter(({ i }) => !used.has(i) && !(lay.feature && i === 0));
  const Note = ({ l }: { l: InfoLink }) => (l.note ? <p className="ol-note">{l.note[lang]}</p> : null);
  const art = PAGE_ART[p.slug] ?? GROUP_PAGE_ART[p.group];
  const mandate = p.slug === 'mandate';
  const strip = (b: { bn: string; en: string }) => ({ bn: b.bn.replace(/^[^:]*:\s*/, ''), en: b.en.replace(/^[^:]*:\s*/, '') });
  const wings: { k: 'it' | 'vat' | 'customs'; t: { bn: string; en: string } }[] = [
    { k: 'it', t: { bn: 'আয়কর', en: 'Income Tax' } }, { k: 'vat', t: { bn: 'মূল্য সংযোজন কর (ভ্যাট)', en: 'Value Added Tax (VAT)' } }, { k: 'customs', t: { bn: 'কাস্টমস', en: 'Customs' } },
  ];
  return (
    <>
      <Crumbs items={[{ label: t('about', lang), to: `/${lang}/about` }, { label: p.title[lang] }]} />
      <div className="wrap">
        <header className="page-head has-art compact roomy">
          <div className="ph-text">
            {p.group !== 'about' && <p className="ph-kicker">{g.title[lang]}</p>}
            <h1>{p.title[lang]}</h1>
            <p className="lede">{p.intro[lang]}</p>
          </div>
          <HeroArt k={art} />
        </header>
        <div className="layout-split info-split">
          <article>
            {mandate && p.body && (
              <>
                <h2 className="info-h">{bn ? 'এনবিআরের তিনটি প্রধান অনুবিভাগ' : 'NBR’s three main wings'}</h2>
                <ul className="wing-cards">{wings.map((w) => <li key={w.k}><span className="wing-ico"><WingIcon k={w.k} /></span><b>{w.t[lang]}</b></li>)}</ul>
                <p className="info-p">{bn ? 'আবগারি শুল্ক ও সারচার্জ সংক্রান্ত আইন-বিধিও এনবিআর প্রকাশ করে।' : 'NBR also publishes laws and rules on excise duty and surcharges.'}</p>
                <dl className="vm"><div><dt>{bn ? 'রূপকল্প' : 'Vision'}</dt><dd>{strip(p.body[1])[lang]}</dd></div><div><dt>{bn ? 'অভিলক্ষ্য' : 'Mission'}</dt><dd>{strip(p.body[2])[lang]}</dd></div></dl>
                <p className="info-p">{bn ? 'এখানে সেবা ও নথি খুঁজুন। রিটার্ন দাখিল, নিবন্ধন, শুল্কায়ন ও পরিশোধ আলাদা সরকারি সিস্টেমে হয়।' : 'Find services and documents here. Filing, registration, customs declarations and payments happen on separate official systems.'}</p>
              </>
            )}
            {!mandate && p.body?.map((b, i) => <p key={i} className="info-p">{b[lang]}</p>)}
            <h2 className="info-h">{bn ? 'সরকারি পাতা ও নথি' : 'Official pages and documents'}</h2>

            {lay.feature && p.links[0] && <div className="ol-feature"><OfficialLink l={p.links[0]} lang={lang} /><Note l={p.links[0]} /></div>}
            {lay.tiles && (
              <div className="ol-tiles">{lay.tiles.map((i) => <div key={i} className="ol-tile"><OfficialLink l={p.links[i]} lang={lang} /><Note l={p.links[i]} /></div>)}</div>
            )}
            {lay.groups && (
              <div className={`ol-groups${lay.groups.length > 1 && p.slug === 'leadership' ? ' two' : ''}`}>
                {lay.groups.map((gr) => (
                  <section key={gr.title.en} className="ol-group">
                    <h3>{gr.title[lang]}</h3>
                    <ul>{gr.idx.map((i) => <li key={i}><OfficialLink l={p.links[i]} lang={lang} /><Note l={p.links[i]} /></li>)}</ul>
                  </section>
                ))}
              </div>
            )}
            {lay.table ? (
              <div className="ol-table" role="table" aria-label={bn ? 'সরকারি নথি' : 'Official documents'}>
                <div className="ol-thead" role="row"><span role="columnheader">{bn ? 'নথি' : 'Document'}</span><span role="columnheader">{bn ? 'কোথায়' : 'Where'}</span></div>
                {p.links.map((l) => <div key={l.url} role="row" className="ol-trow"><OfficialLink l={l} lang={lang} /><Note l={l} /></div>)}
              </div>
            ) : restLinks.length > 0 && (
              <ul className="ol-list">{restLinks.map(({ l }) => <li key={l.url}><OfficialLink l={l} lang={lang} /><Note l={l} /></li>)}</ul>
            )}
            {lay.social && (
              <>
                <h2 className="info-h sm">{bn ? 'সামাজিক মাধ্যম' : 'Social channels'}</h2>
                <ul className="ol-social">{lay.social.map((i) => <li key={i}><Ext href={p.links[i].url}>{p.links[i].label[lang]}</Ext></li>)}</ul>
              </>
            )}
          </article>
          <aside className="service-side">
            <section className="side-card" aria-labelledby="more-h">
              <h2 id="more-h">{bn ? 'এই অংশে আরও' : 'More in this section'}</h2>
              <ul>{INFO_PAGES.filter((x) => x.group === p.group && x.slug !== p.slug).map((x) => <li key={x.slug}><Link to={`/${lang}/about/${x.slug}`}><IconChevron /><span>{x.title[lang]}</span></Link></li>)}</ul>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}

export function Policies() {
  const lang = useLang();
  const bn = lang === 'bn';
  usePageTitle(bn ? 'গোপনীয়তা ও ব্যবহারের শর্ত' : 'Privacy and terms');
  return (
    <>
      <Crumbs items={[{ label: t('about', lang), to: `/${lang}/about` }, { label: bn ? 'গোপনীয়তা ও শর্ত' : 'Privacy and terms' }]} />
      <div className="wrap">
        <header className="page-head"><h1>{bn ? 'গোপনীয়তা ও ব্যবহারের শর্ত' : 'Privacy and terms'}</h1></header>
        <h2>{bn ? 'এই কনসেপ্ট সাইট' : 'This concept site'}</h2>
        <p>{bn ? 'এই সাইট কোনো ফর্ম জমা নেয় না, কুকি বা অ্যানালিটিক্স ব্যবহার করে না, এবং কোনো ব্যক্তিগত তথ্য সংরক্ষণ করে না। খোঁজার শব্দ শুধু ঠিকানার (URL) অংশ হিসেবে আপনার ব্রাউজারে থাকে।' : 'This site submits no forms, uses no cookies or analytics, and stores no personal data. Search terms live only in the address (URL) in your browser.'}</p>
        <h2>{bn ? 'এনবিআরের সরকারি নীতি' : 'NBR’s official policies'}</h2>
        <ul>
          <li><Link to={`/${lang}/about/privacy-policy`}>{bn ? 'গোপনীয়তা নীতি' : 'Privacy policy'}</Link></li>
          <li><Link to={`/${lang}/about/terms-of-use`}>{bn ? 'ব্যবহারের শর্তাবলী' : 'Terms of use'}</Link></li>
        </ul>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Search */
export function SearchPage() {
  const lang = useLang();
  const bn = lang === 'bn';
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const type = params.get('type') ?? 'all';
  const page = Math.max(1, Number(params.get('page') || 1));
  usePageTitle(q ? `${bn ? 'খুঁজুন' : 'Search'}: ${q}` : (bn ? 'খুঁজুন' : 'Search'));
  const hits = useMemo(() => search(q, lang), [q, lang]);
  const counts = { all: hits.length, service: hits.filter((h) => h.kind === 'service').length, document: hits.filter((h) => h.kind === 'document').length, notice: hits.filter((h) => h.kind === 'notice').length, office: hits.filter((h) => h.kind === 'office').length };
  const filtered = type === 'all' ? hits : hits.filter((h) => h.kind === type);
  const PAGE = 20;
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice((page - 1) * PAGE, page * PAGE);
  const tabs: [string, string][] = [['all', t('all', lang)], ['service', bn ? 'সেবা ও পাতা' : 'Services and pages'], ['document', bn ? 'নথি' : 'Documents'], ['notice', bn ? 'বিজ্ঞপ্তি' : 'Notices'], ['office', bn ? 'অফিস' : 'Offices']];
  const go = (nq: string) => navigate(`/${lang}/search?q=${encodeURIComponent(nq)}`);
  const services = shown.filter((h) => h.kind === 'service');

  return (
    <>
      <Crumbs items={[{ label: bn ? 'খুঁজুন' : 'Search' }]} />
      <div className="wrap">
        <header className="page-head">
          <h1>{q ? (bn ? <>“<span>{q}</span>”-এর ফলাফল</> : <>Results for “<span>{q}</span>”</>) : (bn ? 'খুঁজুন' : 'Search')}</h1>
          <SearchForm initial={q} onSubmit={go} autoFocus={!q} />
        </header>
        {q && (
          <>
            <nav className="result-tabs" aria-label={bn ? 'ফলাফলের ধরন' : 'Result type'}>
              <ul>
                {tabs.map(([k, l]) => (
                  <li key={k}>
                    <Link to={`/${lang}/search?q=${encodeURIComponent(q)}${k !== 'all' ? `&type=${k}` : ''}`} aria-current={type === k ? 'page' : undefined}>
                      {l} <span className="num">({num(counts[k as keyof typeof counts], lang)})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div aria-live="polite">
              {filtered.length === 0 ? (
                <div className="empty" role="status">
                  <h2>{bn ? `“${q}” দিয়ে কিছু পাওয়া যায়নি` : `Nothing found for “${q}”`}</h2>
                  <ul>
                    <li>{bn ? 'ছোট বা ভিন্ন শব্দ লিখুন (যেমন “রিটার্ন” বা “return”)।' : 'Try a shorter or different word (e.g. “return” or “রিটার্ন”).'}</li>
                    <li>{bn ? 'বিষয় অনুযায়ী দেখুন:' : 'Browse by subject:'} {CATEGORIES.map((c, i) => <span key={c.slug}>{i > 0 && ' · '}<Link to={`/${lang}/services/${c.slug}`}>{c.title[lang]}</Link></span>)}</li>
                    <li><Link to={`/${lang}/documents?q=${encodeURIComponent(q)}`}>{bn ? 'নথি তালিকায় খুঁজুন' : 'Search the document register'}</Link></li>
                    <li>{bn ? 'অথবা ফোন করুন ৩৩৩ (আয়কর) বা ১৬৫৫৫ (ভ্যাট)।' : 'Or call 333 (income tax) or 16555 (VAT).'}</li>
                  </ul>
                </div>
              ) : (
                <>
                  {services.length > 0 && (
                    <ul className="service-list hits">
                      {services.map((h) => h.kind === 'service' && (
                        <li key={h.id}>
                          <p className="kicker">{bn ? 'সেবা' : 'Service'}</p>
                          <h2><Link to={`/${lang}/${h.to}`}>{h.title[lang] ?? h.title.bn}</Link></h2>
                          <p>{h.summary[lang] ?? h.summary.bn}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  <ul className="register">
                    {shown.map((h) => h.kind === 'document' ? <DocRow key={h.doc.id} d={h.doc} />
                      : h.kind === 'notice' ? <NoticeRow key={h.notice.id} n={h.notice} />
                      : h.kind === 'office' ? (
                        <li key={h.office.id}>
                          <div className="r-date">{bn ? 'অফিস' : 'Office'}</div>
                          <div><div className="r-title"><Link to={`/${lang}/contact?q=${encodeURIComponent(h.office.name.en ?? h.office.name.bn ?? '')}`}>{h.office.name[lang] ?? h.office.name.en ?? h.office.name.bn}</Link></div>
                            <div className="r-meta">{h.office.phone && <span className="num">{h.office.phone}</span>}{h.office.website && <span className="domain">{hostOf(h.office.website)}</span>}</div></div>
                          <div />
                        </li>
                      ) : null)}
                  </ul>
                  <Pager page={Math.min(page, pages)} pages={pages} total={filtered.length} />
                </>
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ Sitemap, route map, concept */
export function Sitemap() {
  const lang = useLang();
  const bn = lang === 'bn';
  usePageTitle(t('sitemap', lang));
  return (
    <>
      <Crumbs items={[{ label: t('sitemap', lang) }]} />
      <div className="wrap">
        <header className="page-head"><h1>{t('sitemap', lang)}</h1></header>
        <div className="directory">
          <section className="dir-group"><h2><Link to={`/${lang}/services`}>{t('services', lang)}</Link></h2>
            <ul className="dir-list">{CATEGORIES.map((c) => <li key={c.slug}><Link to={`/${lang}/services/${c.slug}`}>{c.title[lang]}</Link>
              <ul>{SERVICES.filter((s) => s.category === c.slug).map((s) => <li key={s.slug}><Link to={`/${lang}/services/${c.slug}/${s.slug}`}>{s.title[lang] ?? s.title.bn}</Link></li>)}</ul></li>)}</ul>
          </section>
          <section className="dir-group"><h2><Link to={`/${lang}/documents`}>{t('documents', lang)}</Link></h2>
            <ul className="dir-list">{(Object.keys(DOC_TYPES) as (keyof typeof DOC_TYPES)[]).map((k) => <li key={k}><Link to={`/${lang}/documents?type=${k}`}>{DOC_TYPES[k][lang]}</Link> <span className="num small">{num(DOCUMENTS.filter((d) => d.type === k).length, lang)}</span></li>)}</ul>
          </section>
          <section className="dir-group"><h2><Link to={`/${lang}/notices`}>{t('notices', lang)}</Link></h2>
            <ul className="dir-list">{(Object.keys(NOTICE_KINDS) as (keyof typeof NOTICE_KINDS)[]).map((k) => <li key={k}><Link to={`/${lang}/notices?kind=${k}`}>{NOTICE_KINDS[k][lang]}</Link> <span className="num small">{num(NOTICES.filter((n) => n.kind === k).length, lang)}</span></li>)}</ul>
          </section>
          <section className="dir-group"><h2><Link to={`/${lang}/about`}>{t('about', lang)}</Link></h2>
            <ul className="dir-list">{INFO_PAGES.map((p) => <li key={p.slug}><Link to={`/${lang}/about/${p.slug}`}>{p.title[lang]}</Link></li>)}
              <li><Link to={`/${lang}/about/policies`}>{bn ? 'গোপনীয়তা ও শর্ত' : 'Privacy and terms'}</Link></li></ul>
          </section>
          {GROUPS.map((g) => (
            <section key={g.id} className="dir-group"><h2><Link to={`/${lang}/explore/${g.id}`}>{g.title[lang]}</Link></h2>
              <ul className="dir-list">{SCREENS.filter((x) => x.group === g.id).map((x) => <li key={x.id}><Link to={`/${lang}/${x.path}`}>{x.title[lang]}</Link></li>)}</ul>
            </section>
          ))}
          <section className="dir-group"><h2>{bn ? 'টুল' : 'Tools'}</h2>
            <ul className="dir-list">
              <li><Link to={`/${lang}/tools/bin-check`}>{bn ? 'বিআইএন যাচাই' : 'BIN check'}</Link></li>
              <li><Link to={`/${lang}/tools/vat-calculator`}>{bn ? 'ভ্যাট ক্যালকুলেটর' : 'VAT calculator'}</Link></li>
              <li><Link to={`/${lang}/tools/e-return-training`}>{bn ? 'ই-রিটার্ন প্রশিক্ষণ নিবন্ধন' : 'e-Return training registration'}</Link></li>
              <li><Link to={`/${lang}/tools/taxpayer-survey`}>{bn ? 'করদাতা জরিপ' : 'Taxpayer survey'}</Link></li>
            </ul>
          </section>
          <section className="dir-group"><h2>{bn ? 'অন্যান্য' : 'Other'}</h2>
            <ul className="dir-list">
              <li><Link to={`/${lang}/portals`}>{t('portals', lang)}</Link></li>
              <li><Link to={`/${lang}/contact`}>{t('offices', lang)}</Link></li>
              <li><Link to={`/${lang}/help`}>{t('help', lang)}</Link></li>
              <li><Link to={`/${lang}/search`}>{t('search', lang)}</Link></li>
              <li><Link to={`/${lang}/route-map`}>{t('routeMap', lang)}</Link></li>
              <li><Link to={`/${lang}/explore`}>{bn ? 'সব বিভাগ' : 'All sections'}</Link></li>
              <li><Link to={`/${lang}/about-this-concept`}>{t('aboutConcept', lang)}</Link></li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

export function RouteMapPage() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  usePageTitle(t('routeMap', lang));
  const rows = ROUTE_MAP.filter((r) => !q || r.old.toLowerCase().includes(q.toLowerCase()) || r.to.includes(q.toLowerCase()));
  const HOW = { redirect: bn ? 'সরাসরি' : 'Redirect', merged: bn ? 'একীভূত' : 'Merged', handoff: bn ? 'সরকারি পোর্টাল' : 'Official portal', 'external-kept': bn ? 'সরকারি সাইটে রাখা' : 'Kept on official site', retired: bn ? 'বাতিল (ফাঁকা পাতা)' : 'Retired (empty page)' } as const;
  return (
    <>
      <Crumbs items={[{ label: t('routeMap', lang) }]} />
      <div className="wrap">
        <header className="page-head">
          <h1>{bn ? 'পুরোনো লিংক কোথায় গেল' : 'Where old links went'}</h1>
          <p className="lede">{bn ? 'nbr.gov.bd-এর পাতা ও মেনু আইটেম এই কনসেপ্টের কোন পাতায় আছে। পুরোনো পথ (যেমন /regulations/sros/vat-sros/eng) এই সাইটে লিখলে স্বয়ংক্রিয়ভাবে নতুন পাতায় যাবে।' : 'Where each nbr.gov.bd page and menu item lives in this concept. Typing an old path (e.g. /regulations/sros/vat-sros/eng) on this site redirects to the new page.'}</p>
        </header>
        <div className="field" style={{ maxWidth: 480 }}>
          <label htmlFor="rm-q">{bn ? 'পুরোনো ঠিকানা বা মেনুর নাম' : 'Old address or menu label'}</label>
          <input id="rm-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <p className="result-count" aria-live="polite">{num(rows.length, lang)} {t('results', lang)}</p>
        <div className="table-scroll" tabIndex={0} role="region" aria-label={t('routeMap', lang)}>
          <table className="data route-table">
            <thead><tr><th scope="col">{bn ? 'পুরোনো' : 'Old'}</th><th scope="col">{bn ? 'নতুন' : 'New'}</th><th scope="col">{bn ? 'কীভাবে' : 'How'}</th><th scope="col">{bn ? 'নোট' : 'Note'}</th></tr></thead>
            <tbody>{rows.map((r) => (
              <tr key={r.old}><th scope="row" className="mono" lang="en">{r.old.replace('https://', '')}</th><td><Link to={`/${lang}/${r.to}`}>/{lang}/{r.to}</Link></td><td>{HOW[r.how]}</td><td lang="en">{r.note ?? ''}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </>
  );
}

export function AboutConcept() {
  const lang = useLang();
  const bn = lang === 'bn';
  usePageTitle(t('aboutConcept', lang));
  return (
    <>
      <Crumbs items={[{ label: t('aboutConcept', lang) }]} />
      <div className="wrap">
        <header className="page-head">
          <h1>{bn ? 'এই প্রকল্প সম্পর্কে' : 'About this concept'}</h1>
          <p className="lede">{bn ? 'জাতীয় রাজস্ব বোর্ডের ওয়েবসাইটের একটি স্বাধীন ইউএক্স রিডিজাইন ধারণা।' : 'An independent UX redesign concept for the National Board of Revenue website.'}</p>
        </header>
        <div className="layout-split"><article>
          <h2>{bn ? 'এটি কী নয়' : 'What this is not'}</h2>
          <ul>
            <li>{bn ? 'এটি এনবিআরের সরকারি ওয়েবসাইট নয় এবং এনবিআর এটি অনুমোদন করেনি।' : 'It is not NBR’s official website and NBR has not approved it.'}</li>
            <li>{bn ? 'এখানে কোনো লগইন, পেমেন্ট, টিআইএন/বিআইএন বা করদাতার তথ্য নেওয়া হয় না।' : 'It collects no logins, payments, TIN/BIN numbers or taxpayer records.'}</li>
            <li>{bn ? 'লোগোটি এনবিআরের সরকারি লোগো নয়; পতাকার রঙে তৈরি একটি সাধারণ চিহ্ন।' : 'The mark is not NBR’s official logo; it is a simple sign in the flag’s colours.'}</li>
          </ul>
          <h2>{bn ? 'তথ্য কোথা থেকে' : 'Where the content comes from'}</h2>
          <p>{bn ? `${num(DOCUMENTS.length, lang)}টি নথি, ${num(NOTICES.length, lang)}টি বিজ্ঞপ্তি, ${num(OFFICES.length, lang)}টি মাঠ অফিস ও ${num(PORTALS.length, lang)}টি সরকারি অনলাইন সিস্টেমের তথ্য এখানে আছে। প্রতিটি নথির লিংক এনবিআরের আসল ফাইলে যায়।` : `${DOCUMENTS.length} documents, ${NOTICES.length} notices, ${OFFICES.length} field offices and ${PORTALS.length} official online systems are listed here. Every document link opens NBR’s original file.`}</p>
          <p>{bn ? 'সেবার বিবরণ এনবিআরের প্রশ্নোত্তর পাতা ও পোর্টালের নিজস্ব পাতা থেকে; প্রতিটি সেবা পাতায় উৎস দেওয়া আছে।' : 'Service guidance comes from NBR’s FAQ pages and the portals’ own pages; each service page lists its sources.'}</p>
          <h2 id="ui-credits">{bn ? 'ইন্টারফেস উপাদানের উৎস' : 'Interface components and libraries'}</h2>
          <p>{bn
            ? 'অ্যানিমেশন ও ইন্টারঅ্যাকশনে এই কাজগুলো থেকে ধারণা ও কাঠামো নেওয়া হয়েছে এবং এই সাইটের নিজস্ব স্টাইলে নতুন করে লেখা হয়েছে।'
            : 'These sources supplied the patterns behind the motion and interactions. Each was rewritten in this site’s own markup and styles.'}</p>
          <ul>
            <li><a href="https://21st.dev/@rafa-porto/components/command-palette" rel="noopener external">21st.dev, Command Palette</a>: {bn ? 'Ctrl K অনুসন্ধান প্যালেট, বিভাগ ও কীবোর্ড নেভিগেশন।' : 'the Ctrl K search palette: sections and keyboard navigation.'}</li>
            <li><a href="https://21st.dev/@educalvolpz/components/animated-tabs" rel="noopener external">21st.dev, Animated Tabs</a>: {bn ? 'স্লাইডিং ট্যাব সূচক (শেয়ার্ড লেআউট)।' : 'the sliding tab indicator (shared layout).'}</li>
            <li><a href="https://github.com/WatermelonCorp/watermelon-platform" rel="noopener external">Watermelon animate-ui</a> (MIT): {bn ? 'নেভিগেশনে গ্লাইড হাইলাইট ও স্প্রিং স্ক্রল-প্রগ্রেস।' : 'the gliding highlight in the navigation and the spring scroll-progress bar.'}</li>
            <li><a href="https://gsap.com/" rel="noopener external">GSAP</a> + ScrollTrigger, <a href="https://motion.dev/" rel="noopener external">Motion</a> (MIT).</li>
          </ul>
          <p>{bn
            ? 'Uiverse.io থেকে কোনো উপাদান নেওয়া হয়নি: সাইটটি স্বয়ংক্রিয় অনুরোধে সাড়া দেয়নি, তাই লাইসেন্স পড়া যায়নি।'
            : 'Nothing was taken from Uiverse.io: the site refused automated requests, so its licence could not be read.'}</p>
          <h2 id="photo-credits">{bn ? 'ছবির উৎস ও লাইসেন্স' : 'Photo sources and licences'}</h2>
          <p>{bn
            ? 'সব ছবি উইকিমিডিয়া কমন্স থেকে নেওয়া আসল আলোকচিত্র, উন্মুক্ত লাইসেন্সে। আকার ছোট করা ও কাটা (ক্রপ) হয়েছে; পরিবর্তিত ছবিও একই লাইসেন্সে। কোনো ছবি এআই দিয়ে তৈরি নয়, এবং এনবিআরের লোগো ব্যবহার করা হয়নি।'
            : 'Every photo is a real photograph from Wikimedia Commons, used under an open licence. They have been cropped and resized; the adapted versions keep the same licence. No image is AI-generated, and NBR’s logo is not used.'}</p>
          <ul className="credits">
            {Object.values(PHOTOS).map((p) => (
              <li key={p.id}>
                <img src={p.src} alt="" width={88} height={66} loading="lazy" decoding="async" />
                <p>
                  <b>{p.place[lang]}</b><br />
                  {bn ? 'ছবি' : 'Photo'}: <span lang="en">{p.author}</span> · {num(p.taken.slice(0, 4), lang)}<br />
                  <a href={p.licenseUrl} rel="noopener external license">{p.license}</a>
                  {' · '}
                  <a href={p.source} rel="noopener external">{bn ? 'মূল ফাইল' : 'Original file'}<IconExternal /></a>
                </p>
              </li>
            ))}
          </ul>
          <h2>{bn ? 'কেস স্টাডি' : 'Case study'}</h2>
          <p>{bn ? 'গবেষণা, সমস্যা, নকশার সিদ্ধান্ত ও পরীক্ষার ফলাফল প্রকল্পের docs/case-study.md ফাইলে।' : 'Research, findings, design decisions and test results are in the project’s docs/case-study.md.'}</p>
        </article></div>
      </div>
    </>
  );
}
