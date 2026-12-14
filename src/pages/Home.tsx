import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BinLookup } from '../components/screens/BinLookup';
import { motion } from 'motion/react';
import { useRef, useState, type KeyboardEvent } from 'react';
import { DOCUMENTS, NOTICES, NOTICE_KINDS, DOC_TYPES, OFFICES, PORTALS, SERVICES } from '../data';
import type { NoticeKind, NoticeRecord } from '../data/types';
import { isStaffNotice } from './Notices';
import { SearchForm } from '../components/SearchForm';
import { fileExt } from '../components/Rows';
import { CountUp, Reveal } from '../components/Motion';
import { Intents } from '../components/Intents';
import { PortalBand } from '../components/Marquee';
import { Subjects } from '../components/Subjects';
import phone from '../assets/art/phone.webp';
import heroArt from '../assets/art/hero-1962.webp';
import heroArtSm from '../assets/art/hero-1200.webp';
import weave from '../assets/art/weave.webp';
import { ScrollTrigger, useGsap } from '../lib/fx';
import { fmtDate, num, pick, t, useLang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { IconArrow, IconDoc, IconExternal, IconPhone } from '../components/Icons';

/** Splits a line into words so GSAP can lift them one by one; the text stays whole for screen readers and without JS. */
const Words = ({ text }: { text: string }) => (
  <>{text.split(' ').map((w, i) => (<span key={i}><span className="w"><span className="wi">{w}</span></span>{' '}</span>))}</>
);

const TABS: ('all' | NoticeKind)[] = ['all', 'press', 'update', 'public-notice', 'tender'];

export function Home() {
  const lang = useLang();
  const bn = lang === 'bn';
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  usePageTitle(bn ? 'প্রথম পাতা' : 'Home');
  const paripatra = DOCUMENTS.find((d) => d.type === 'paripatra');
  const counts = Object.fromEntries((['act', 'sro', 'form', 'go'] as const).map((k) => [k, DOCUMENTS.filter((d) => d.type === k).length]));

  const facts = [
    { n: SERVICES.length, bn: 'সেবা গাইড', en: 'Service guides', to: 'services' },
    { n: PORTALS.length, bn: 'সরকারি অনলাইন সিস্টেম', en: 'Official online systems', to: 'portals' },
    { n: DOCUMENTS.length, bn: 'আইন, এসআরও ও আদেশ', en: 'Acts, SROs and orders', to: 'documents' },
    { n: OFFICES.length, bn: 'মাঠ অফিসের ঠিকানা', en: 'Field office addresses', to: 'contact' },
  ];
  const popular = bn ? ['ই-রিটার্ন', 'টিআইএন', 'কর পরিশোধ', 'ভ্যাট'] : ['e-Return', 'TIN', 'Tax payment', 'VAT'];
  const latest = NOTICES.filter((n) => !isStaffNotice(n)).slice(0, 3);

  // Hero: one timeline. Words lift out of their masks, then the search and the artwork settle in.
  useGsap(root, (g) => {
    const tl = g.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero6-kicker', { opacity: 0, y: 14, duration: 0.5 })
      .from('.hero6 h1 .wi', { yPercent: 115, duration: 0.8, stagger: 0.07 }, '-=0.25')
      .from('.hero6 .lede', { opacity: 0, y: 18, duration: 0.6 }, '-=0.45')
      .from('.hero6 .search-form', { opacity: 0, y: 22, duration: 0.6 }, '-=0.4')
      .from('.hero6 .try > *', { opacity: 0, y: 10, duration: 0.4, stagger: 0.05 }, '-=0.35')
      .from('.hero6-help', { opacity: 0, y: 10, duration: 0.4 }, '-=0.2')
      .from('.hero6-art', { opacity: 0, scale: 1.04, duration: 1.2, ease: 'power2.out' }, 0.1)
      .from('.notes6-item', { opacity: 0, y: 16, duration: 0.5, stagger: 0.08 }, 0.7);
    // section headings: a red rule draws under each, once
    g.utils.toArray<HTMLElement>('.section-head h2').forEach((h) => {
      g.fromTo(h, { '--rule': 0 }, { '--rule': 1, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });
    return () => ScrollTrigger.getAll().forEach((s) => s.kill());
  }, []);

  return (
    <div className="home" ref={root}>
      <section className="hero6" aria-labelledby="start-h" data-fc="Hero">
        <img className="hero6-art" src={heroArt} srcSet={`${heroArtSm} 1200w, ${heroArt} 1962w`} sizes="100vw" width="1962" height="801" alt=""
          fetchPriority="high" decoding="async" />
        <div className="wrap hero6-grid">
          <div className="hero6-copy">
            <p className="hero6-kicker">{bn ? 'জাতীয় রাজস্ব বোর্ড · আয়কর, ভ্যাট ও কাস্টমস' : 'National Board of Revenue · Income tax, VAT and customs'}</p>
            <h1 id="start-h" aria-label={bn ? 'আপনি কী করতে চান?' : 'What do you need to do?'}><span aria-hidden="true"><Words text={bn ? 'আপনি কী করতে চান?' : 'What do you need to do?'} /></span></h1>
            <p className="lede">{bn ? 'আয়কর, ভ্যাট ও কাস্টমসের সেবা এক জায়গায় খুঁজুন।' : 'Find income tax, VAT and customs services in one place.'}</p>
            <SearchForm big onSubmit={(v) => navigate(`/${lang}/search?q=${encodeURIComponent(v)}`)} />
            <p className="try">
              <span>{bn ? 'জনপ্রিয়:' : 'Popular:'}</span>
              {popular.map((q) => (<Link key={q} className="try-chip" to={`/${lang}/search?q=${encodeURIComponent(q)}`}>{q}</Link>))}
            </p>
            <a className="hero6-help" href="tel:333" aria-label={bn ? 'আয়কর সহায়তা ৩৩৩' : 'Income tax help 333'}>
              <span>{bn ? 'আয়কর সহায়তা' : 'Income tax help'}</span> <b>{num(333, lang)}</b>
            </a>
          </div>
        </div>
      </section>

      <section className="notes6" aria-labelledby="now-h">
        <div className="wrap notes6-grid">
          <div className="notes6-title">
            <h2 id="now-h"><span className="dot" aria-hidden="true" />{bn ? 'সর্বশেষ বিজ্ঞপ্তি' : 'Latest notices'}</h2>
            <Link className="notes6-all" to={`/${lang}/notices`}>{bn ? 'সব বিজ্ঞপ্তি' : 'All notices'} <IconArrow size={16} /></Link>
          </div>
          {latest.map((n) => {
            const p = pick(n.title as { bn: string; en?: string }, lang);
            return (
              <article key={n.id} className="notes6-item">
                {n.date && <time dateTime={n.date}>{fmtDate(n.date, lang)}</time>}
                <Link to={`/${lang}/notices/${n.id}`} lang={p.lang}>{p.text}</Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="wrap section tasks-section" aria-labelledby="tasks-h" data-fc="Most needed">
        <div className="section-head">
          <h2 id="tasks-h">{bn ? 'আপনার কাজ খুঁজুন' : 'Find your task'}</h2>
          <Link className="more-link" to={`/${lang}/services`}>{bn ? 'সব সেবা দেখুন' : 'View all services'} <IconArrow size={16} /></Link>
        </div>
        <Intents />
      </section>

      <PortalBand />

      <div className="wrap sc-home">
        <BinLookup />
        <section className="side-card" aria-labelledby="also-h">
          <h2 id="also-h">{bn ? 'এনবিআর থেকে আরও' : 'Also from NBR'}</h2>
          <ul>
            {([['about/chairman-message', bn ? 'চেয়ারম্যানের বাণী' : 'Chairman’s message'],
              ['records/announcements', bn ? 'প্রথম পাতার ঘোষণা ও ফাইল' : 'Announcements and files'],
              ['media/events', bn ? 'অনুষ্ঠান' : 'Events'],
              ['tools/vat-calculator', bn ? 'ভ্যাট ক্যালকুলেটর' : 'VAT calculator'],
              ['tools/taxpayer-survey', bn ? 'করদাতা জরিপ' : 'Taxpayer survey'],
              ['explore', bn ? 'সব বিভাগ দেখুন' : 'Browse all sections']] as const).map(([to, label]) => (
              <li key={to}><Link to={`/${lang}/${to}`}><IconArrow size={16} /><span>{label}</span></Link></li>
            ))}
          </ul>
        </section>
      </div>

      <section className="wrap section subjects-section" aria-labelledby="wings-h" data-fc="By subject">
        <div className="section-head">
          <h2 id="wings-h">{bn ? 'বিষয় অনুযায়ী' : 'Browse by subject'}</h2>
        </div>
        <Subjects />
        <p className="subjects-foot"><Link className="more-link" to={`/${lang}/about-this-concept#photo-credits`}>{bn ? 'ছবির উৎস ও লাইসেন্স' : 'Photo sources and licences'} <IconExternal size={14} /></Link></p>
      </section>

      <section className="wrap section news6" aria-labelledby="notices-h">
        <div className="news6-card">
        <div className="news6-grid">
          <Reveal className="news6-main">
            <div className="news6-head">
              <h2 id="notices-h">{bn ? 'সর্বশেষ বিজ্ঞপ্তি' : 'Latest notices'}</h2>
              <span className="news6-rule" aria-hidden="true" />
              <Link className="news6-all" to={`/${lang}/notices`}>{bn ? 'বিজ্ঞপ্তির আর্কাইভ' : 'View notice archive'} <IconArrow size={18} /></Link>
            </div>
            <NoticeTabs />
          </Reveal>
          <aside className="news6-side" aria-label={bn ? 'সাহায্য ও নথি' : 'Help and documents'}>
            <Reveal as="section" className="news6-help" delay={0.06} labelledBy="help-h">
              <img className="news6-phone" src={phone} width="640" height="438" alt="" loading="lazy" decoding="async" />
              <h2 id="help-h">{bn ? 'ফোনে সাহায্য' : 'Help by phone'}</h2>
              <p className="side-label">{bn ? 'আয়কর তথ্য ও সেবা' : 'Income tax information'}</p>
              <p className="big-number"><IconPhone size={30} /><a href="tel:333">{num(333, lang)}</a></p>
              <dl className="hotlines">
                <div><dt>{bn ? 'ভ্যাট অনলাইন' : 'VAT online'}</dt><dd><a href="tel:16555">16555</a></dd></div>
                <div><dt>{bn ? 'ই-রিটার্ন' : 'e-Return'}</dt><dd><a href="tel:09643717171">09643 717171</a></dd></div>
                <div><dt>{bn ? 'বিএসডব্লিউ' : 'BSW'}</dt><dd><a href="tel:16139">16139</a></dd></div>
              </dl>
              <h2 className="news6-doc-h" id="pro-h">{bn ? 'নথি খুঁজুন' : 'Find a document'}</h2>
              <ul className="doc-jump">
                {(['sro', 'go', 'form', 'act'] as const).map((k) => (
                  <li key={k}><Link to={`/${lang}/documents?type=${k}`}>{DOC_TYPES[k][lang]}</Link> <span className="num">{num(counts[k], lang)}</span></li>
                ))}
              </ul>
              {paripatra && (
                <Link className="news6-circular" to={`/${lang}/documents/${paripatra.id}`} lang={pick(paripatra.title, lang).lang}>
                  <span>{pick(paripatra.title, lang).text}</span> <IconArrow size={18} />
                </Link>
              )}
            </Reveal>
          </aside>
        </div>
        <Reveal as="section" className="news6-glance" labelledBy="facts-h">
          <h2 id="facts-h">{bn ? 'এই সাইটে এক নজরে' : 'This site at a glance'}</h2>
          <ul>
            {facts.map((f) => (
              <li key={f.to}><Link to={`/${lang}/${f.to}`} data-figma="Stat"><b><CountUp value={f.n} lang={lang} /></b><span>{bn ? f.bn : f.en}</span></Link></li>
            ))}
          </ul>
        </Reveal>
        </div>
      </section>

      <section className="wrap section" aria-labelledby="cta-h">
        <Reveal className="cta6">
          <div className="cta6-copy">
            <h2 id="cta-h">{bn ? 'আয়কর রিটার্ন অনলাইনে দাখিল করুন' : 'File your income tax return online'}</h2>
            <p>{bn ? 'কী কী লাগবে আর কীভাবে দাখিল করবেন, এনবিআরের সরকারি ই-রিটার্ন সিস্টেমে দেখে নিন।' : 'See what you need and how to file on NBR’s official e-Return system.'}</p>
            <p className="cta6-portal">{bn ? 'সরকারি পোর্টাল:' : 'Official portal:'} <b>etaxnbr.gov.bd</b></p>
            <div className="cluster">
              <Link className="btn red" to={`/${lang}/services/income-tax/e-return`}>{bn ? 'ই-রিটার্ন গাইড খুলুন' : 'Open the e-Return guide'} <IconArrow size={18} /></Link>
              <Link className="cta6-sub" to={`/${lang}/portals`}>{bn ? 'সব সরকারি অনলাইন সিস্টেম' : 'All official online systems'}</Link>
            </div>
            <ol className="cta6-steps">
              <li>{bn ? 'তথ্য প্রস্তুত করুন' : 'Prepare your details'}</li>
              <li>{bn ? 'রিটার্ন পূরণ করুন' : 'Complete your return'}</li>
              <li>{bn ? 'যাচাই করে জমা দিন' : 'Review and submit'}</li>
            </ol>
          </div>
          <img className="cta6-art" src={weave} alt="" width="907" height="523" loading="lazy" decoding="async" />
        </Reveal>
      </section>
    </div>
  );
}

/** Notices filtered by kind. ARIA tabs pattern: arrow keys move between tabs; the panel lists the six newest, grouped on a dated rail. */
function NoticeTabs() {
  const lang = useLang();
  const bn = lang === 'bn';
  const loc = useLocation();
  const [tab, setTab] = useState<(typeof TABS)[number]>('all');
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  // Public-facing notices only: staff-administration items (PRL, transfers) are in the full list.
  const rows: NoticeRecord[] = NOTICES.filter((n) => !isStaffNotice(n) && (tab === 'all' || n.kind === tab)).slice(0, 6);
  const label = (k: (typeof TABS)[number]) => (k === 'all' ? (bn ? 'সব বিজ্ঞপ্তি' : 'All notices') : NOTICE_KINDS[k][lang]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'Home' ? -i : e.key === 'End' ? TABS.length - 1 - i : 0;
    if (!d) return;
    e.preventDefault();
    const j = (i + d + TABS.length) % TABS.length;
    setTab(TABS[j]);
    refs.current[j]?.focus();
  };
  const parts = (iso?: string) => {
    if (!iso) return null;
    const d = new Date(`${iso}T00:00:00Z`);
    const loc2 = bn ? 'bn-BD' : 'en-GB';
    return {
      day: num(d.getUTCDate(), lang).toString().padStart(bn ? 1 : 2, '0'),
      month: d.toLocaleDateString(loc2, { month: 'short', timeZone: 'UTC' }),
      year: d.toLocaleDateString(loc2, { year: 'numeric', timeZone: 'UTC' }),
    };
  };
  return (
    <>
      <div className="tabs news6-tabs" role="tablist" aria-label={bn ? 'বিজ্ঞপ্তির ধরন' : 'Notice type'}>
        {TABS.map((k, i) => (
          <button key={k} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" id={`nt-${k}`} aria-selected={tab === k} aria-controls="nt-panel"
            tabIndex={tab === k ? 0 : -1} className="tab" onClick={() => setTab(k)} onKeyDown={(e) => onKey(e, i)}>
            <span>{label(k)}</span>
            {tab === k && <motion.span layoutId="notice-line" className="intent-line red" transition={{ type: 'spring', stiffness: 460, damping: 38 }} />}
          </button>
        ))}
      </div>
      <div id="nt-panel" role="tabpanel" aria-labelledby={`nt-${tab}`} className="notice-panel">
        <ol className="notice-rail">
          {rows.map((n, i) => {
            const p = pick(n.title as { bn: string; en?: string }, lang);
            const dt = parts(n.date);
            const first = i === 0 || rows[i - 1].date !== n.date;
            return (
              <li key={n.id} className={first ? 'is-first' : undefined} data-figma="Notice row">
                <span className="n-date">{first && dt && (<><b>{dt.day}</b><span>{dt.month}</span><span>{dt.year}</span></>)}</span>
                <span className="n-dot" aria-hidden="true" />
                <span className="n-ico" aria-hidden="true"><IconDoc size={22} /></span>
                <div className="n-body">
                  <Link to={`/${lang}/notices/${n.id}`} state={{ from: loc.pathname }} lang={p.lang} className="n-title">{p.text}</Link>
                  <span className="n-meta">
                    {n.date && <time dateTime={n.date}>{fmtDate(n.date, lang)}</time>}
                    <span>{NOTICE_KINDS[n.kind][lang]}</span>
                    {p.lang !== lang && <span className="tag lang">{p.lang === 'bn' ? t('onlyBn', lang) : t('onlyEn', lang)}</span>}
                  </span>
                </div>
                <a className="n-open" href={n.file} rel="noopener" aria-label={`${bn ? 'দেখুন' : 'View'} ${fileExt(n.file)}: ${p.text}`}><IconArrow size={22} /></a>
              </li>
            );
          })}
        </ol>
        {rows.length === 0 && <p className="meta-note">{bn ? 'এই ধরনের কোনো সাম্প্রতিক বিজ্ঞপ্তি নেই।' : 'No recent notices of this type.'}</p>}
        <p className="meta-note">{bn
          ? `কর্মী প্রশাসনের আদেশ (বদলি, পিআরএল) এখানে নেই — বিজ্ঞপ্তি তালিকায় পাবেন।`
          : `Staff administration orders (transfers, PRL) are not shown here — find them in the notices list.`}</p>
      </div>
    </>
  );
}
