import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { CATEGORIES, DOCUMENTS, NOTICES, NOTICE_KINDS, DOC_TYPES, OFFICES, PORTALS, SERVICES } from '../data';
import type { NoticeKind, NoticeRecord } from '../data/types';
import { CATEGORY_PHOTO, PHOTOS } from '../data/photos';
import { isStaffNotice } from './Notices';
import { SearchForm } from '../components/SearchForm';
import { fileExt } from '../components/Rows';
import { Photo, PhotoCredit } from '../components/Photo';
import { CountUp, DUR, EASE_OUT, Reveal, itemVariants, listVariants } from '../components/Motion';
import { fmtDate, num, pick, t, useLang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { IconArrow, IconBag, IconChevronRight, IconDoc, IconExternal, IconIdCard, IconPhone, IconReturn, IconShip, IconShop, IconWallet } from '../components/Icons';

type Ico = ComponentType<{ size?: number; className?: string }>;
const TOP_TASKS: { to: string; bn: string; en: string; bnHint: string; enHint: string; Icon: Ico }[] = [
  { to: 'services/income-tax/e-return', bn: 'আয়কর রিটার্ন দাখিল', en: 'File an income-tax return', bnHint: 'অনলাইনে, etaxnbr.gov.bd', enHint: 'Online, at etaxnbr.gov.bd', Icon: IconReturn },
  { to: 'services/income-tax/e-tin', bn: 'টিআইএন নিবন্ধন', en: 'Get a TIN', bnHint: 'ই-টিআইএন, ১২ সংখ্যার নম্বর', enHint: 'e-TIN, a 12-digit number', Icon: IconIdCard },
  { to: 'services/vat/registration', bn: 'ভ্যাট নিবন্ধন (বিআইএন)', en: 'Register for VAT (BIN)', bnHint: 'দোকান বা ব্যবসার জন্য', enHint: 'For a shop or business', Icon: IconShop },
  { to: 'services/payments/a-chalan', bn: 'কর পরিশোধ', en: 'Pay tax', bnHint: 'এ-চালান ও ই-পেমেন্ট', enHint: 'A-Chalan and ePayment', Icon: IconWallet },
  { to: 'services/travel/baggage-rules', bn: 'ব্যাগেজ রুলস', en: 'Baggage rules', bnHint: 'বিদেশ থেকে কী আনা যায়', enHint: 'What you can bring from abroad', Icon: IconBag },
  { to: 'services/customs/asycuda', bn: 'আমদানি-রপ্তানি শুল্কায়ন', en: 'Import and export clearance', bnHint: 'অ্যাসাইকুডা ও বিএসডব্লিউ', enHint: 'ASYCUDA and BSW', Icon: IconShip },
];

const TABS: ('all' | NoticeKind)[] = ['all', 'press', 'update', 'public-notice', 'tender'];

export function Home() {
  const lang = useLang();
  const bn = lang === 'bn';
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  usePageTitle(bn ? 'প্রথম পাতা' : 'Home');
  const paripatra = DOCUMENTS.find((d) => d.type === 'paripatra');
  const counts = Object.fromEntries((['act', 'sro', 'form', 'go'] as const).map((k) => [k, DOCUMENTS.filter((d) => d.type === k).length]));
  // Hero load-in: skipped entirely with reduced motion.
  const rise = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: DUR.slow, ease: EASE_OUT, delay } });

  const facts = [
    { n: SERVICES.length, bn: 'সেবা গাইড', en: 'Service guides', to: 'services' },
    { n: PORTALS.length, bn: 'সরকারি অনলাইন সিস্টেম', en: 'Official online systems', to: 'portals' },
    { n: DOCUMENTS.length, bn: 'আইন, এসআরও ও আদেশ', en: 'Acts, SROs and orders', to: 'documents' },
    { n: OFFICES.length, bn: 'মাঠ অফিসের ঠিকানা', en: 'Field office addresses', to: 'contact' },
  ];
  const latest = NOTICES.filter((n) => !isStaffNotice(n)).slice(0, 3);
  const popular = bn ? ['ই-রিটার্ন', 'টিআইএন', 'কর পরিশোধ', 'ভ্যাট'] : ['e-Return', 'TIN', 'Tax payment', 'VAT'];

  return (
    <div className="home">
      <section className="hero" aria-labelledby="start-h" data-fc="Hero">
        <div className="hero-field">
          <div className="hero-copy">
            <motion.p className="hero-kicker" {...rise(0)}>{bn ? 'জাতীয় রাজস্ব বোর্ড · আয়কর, ভ্যাট ও কাস্টমস' : 'National Board of Revenue · Income tax, VAT and customs'}</motion.p>
            <motion.h1 id="start-h" {...rise(0.05)}>{bn ? 'আপনি কী করতে চান?' : 'What do you need to do?'}</motion.h1>
            <motion.p className="lede" {...rise(0.1)}>{bn
              ? 'আয়কর, ভ্যাট ও কাস্টমসের সেবা, ই-রিটার্ন, পরিশোধ, বিজ্ঞপ্তি ও তথ্য — এক জায়গায়। কোন বিভাগ বা পোর্টাল, তা জানার দরকার নেই।'
              : 'Find income tax, VAT and customs services, e-Return, payments, notices and information in one place — without needing to know which wing or portal handles it.'}</motion.p>
            <motion.div {...rise(0.16)}>
              <SearchForm big onSubmit={(v) => navigate(`/${lang}/search?q=${encodeURIComponent(v)}`)} />
              <p className="try">
                <span>{bn ? 'জনপ্রিয়:' : 'Popular:'}</span>
                {popular.map((q) => (
                  <Link key={q} className="try-chip" to={`/${lang}/search?q=${encodeURIComponent(q)}`}>{q}</Link>
                ))}
              </p>
            </motion.div>
          </div>
        </div>
        <div className="hero-stage">
          <Photo id="nbrHero" className="hero-photo" sizes="(min-width: 1024px) 45vw, 100vw" priority credit="none" />
          <motion.aside className="now-card" aria-labelledby="now-h" {...(reduce ? {} : { initial: { opacity: 0, y: 24 }, animate: { opacity: 1, y: 0 }, transition: { duration: DUR.slow, ease: EASE_OUT, delay: 0.3 } })}>
            <div className="now-head">
              <h2 id="now-h">{bn ? 'এখন যা চলছে' : 'Right now'}</h2>
              <Link className="more-link" to={`/${lang}/notices`}>{bn ? 'সব বিজ্ঞপ্তি' : 'All notices'} <IconArrow size={16} /></Link>
            </div>
            <ul className="now-list">
              {latest.map((n) => {
                const p = pick(n.title as { bn: string; en?: string }, lang);
                return (
                  <li key={n.id}>
                    <Link to={`/${lang}/notices/${n.id}`} lang={p.lang}>{p.text}</Link>
                    <span>{n.date && <time dateTime={n.date}>{fmtDate(n.date, lang)}</time>} · {NOTICE_KINDS[n.kind][lang]}</span>
                  </li>
                );
              })}
            </ul>
          </motion.aside>
          <a className="hero-disc" href="tel:333" aria-label={bn ? 'আয়কর সহায়তা ৩৩৩' : 'Income tax help 333'}>
            <small>{bn ? 'আয়কর সহায়তা' : 'Income tax help'}</small>{' '}
            <b>{num(333, lang)}</b>
          </a>
          <div className="hero-credit"><PhotoCredit id="nbrHero" /></div>
        </div>
      </section>

      <section className="wrap section tasks-section" aria-labelledby="tasks-h" data-fc="Most needed">
        <div className="section-head side-head-col">
          <h2 id="tasks-h">{bn ? 'সবচেয়ে বেশি প্রয়োজনীয়' : 'Most needed'}</h2>
          <Link className="more-link" to={`/${lang}/services`}>{bn ? 'সব সেবা দেখুন' : 'View all services'} <IconArrow size={16} /></Link>
        </div>
        <motion.ol className="task-grid" variants={reduce ? undefined : listVariants} initial={reduce ? undefined : 'hidden'} whileInView={reduce ? undefined : 'show'} viewport={{ once: true, amount: 0.2 }}>
          {TOP_TASKS.map((tk) => (
            <motion.li key={tk.to} variants={reduce ? undefined : itemVariants}>
              <Link to={`/${lang}/${tk.to}`} className="task-card" data-figma="Task card">
                <span className="task-ico" aria-hidden="true"><tk.Icon size={24} /></span>
                <span className="task-body"><b>{bn ? tk.bn : tk.en}</b><span>{bn ? tk.bnHint : tk.enHint}</span></span>
                <IconChevronRight className="task-arrow" />
              </Link>
            </motion.li>
          ))}
        </motion.ol>
      </section>

      <section className="wrap section" aria-labelledby="wings-h" data-fc="By subject">
        <div className="section-head">
          <h2 id="wings-h">{bn ? 'বিষয় অনুযায়ী' : 'By subject'}</h2>
          <Link className="more-link" to={`/${lang}/about-this-concept#photo-credits`}>{bn ? 'ছবির উৎস ও লাইসেন্স' : 'Photo sources and licences'} <IconArrow size={16} /></Link>
        </div>
        <ul className="subject-grid">
          {CATEGORIES.map((c, i) => {
            const ph = CATEGORY_PHOTO[c.slug];
            return (
              <Reveal as="li" key={c.slug} delay={reduce ? 0 : (i % 3) * 0.06}>
                <Link to={`/${lang}/services/${c.slug}`} className="subject-card" data-figma="Subject card">
                  {ph && (
                    <span className="subject-img">
                      <img src={PHOTOS[ph].src} srcSet={PHOTOS[ph].srcSet} sizes="(min-width: 1024px) 400px, (min-width: 700px) 50vw, 100vw"
                        width={PHOTOS[ph].width} height={PHOTOS[ph].height} alt="" loading="lazy" decoding="async" />
                    </span>
                  )}
                  <span className="subject-text">
                    <b>{c.title[lang]}</b>
                    <span>{c.intro[lang]}</span>
                    <span className="subject-more">{bn ? 'বিস্তারিত দেখুন' : 'Learn more'} <IconArrow size={16} /></span>
                  </span>
                </Link>
                {ph && <p className="subject-credit">{PHOTOS[ph].place[lang]} · <span lang="en">{PHOTOS[ph].author}</span>, {PHOTOS[ph].license}</p>}
              </Reveal>
            );
          })}
        </ul>
      </section>

      <div className="wrap home-grid section">
        <Reveal as="section" className="home-notices" labelledBy="notices-h">
          <div className="section-head">
            <h2 id="notices-h">{bn ? 'সর্বশেষ বিজ্ঞপ্তি' : 'Latest notices'}</h2>
            <Link className="more-link" to={`/${lang}/notices`}>{bn ? 'সব বিজ্ঞপ্তি' : 'All notices'} <IconArrow size={16} /></Link>
          </div>
          <NoticeTabs />
        </Reveal>

        <aside className="home-side" aria-label={bn ? 'সাহায্য ও এক নজরে' : 'Help and at a glance'}>
          <Reveal as="section" className="side-card help-card" delay={0.06} labelledBy="help-h">
            <h2 id="help-h">{bn ? 'ফোনে সাহায্য' : 'Help by phone'}</h2>
            <p className="side-label">{bn ? 'আয়কর তথ্য ও সেবা' : 'Income tax information'}</p>
            <p className="big-number"><IconPhone size={26} /><a href="tel:333">{num(333, lang)}</a></p>
            <dl className="hotlines">
              <div><dt>{bn ? 'ভ্যাট অনলাইন' : 'VAT online'}</dt><dd><a href="tel:16555">16555</a></dd></div>
              <div><dt>{bn ? 'ই-রিটার্ন' : 'e-Return'}</dt><dd><a href="tel:09643717171">09643 717171</a></dd></div>
              <div><dt>{bn ? 'বিএসডব্লিউ' : 'BSW'}</dt><dd><a href="tel:16139">16139</a></dd></div>
            </dl>
          </Reveal>
          <Reveal as="section" className="side-card stats-card" delay={0.12} labelledBy="facts-h">
            <div className="side-head">
              <h2 id="facts-h">{bn ? 'এই সাইটে এক নজরে' : 'This site at a glance'}</h2>
              <span>{fmtDate('2026-12-08', lang)}</span>
            </div>
            <ul className="stat-grid">
              {facts.map((f) => (
                <li key={f.to}><Link to={`/${lang}/${f.to}`} data-figma="Stat"><b><CountUp value={f.n} lang={lang} /></b><span>{bn ? f.bn : f.en}</span></Link></li>
              ))}
            </ul>
          </Reveal>
          <Reveal as="section" className="side-card pro-card" delay={0.18} labelledBy="pro-h">
            <h2 id="pro-h">{bn ? 'নম্বর বা নথি জানা আছে?' : 'Know the number or document?'}</h2>
            <ul className="doc-jump">
              {(['sro', 'go', 'form', 'act'] as const).map((k) => (
                <li key={k}><Link to={`/${lang}/documents?type=${k}`}>{DOC_TYPES[k][lang]}</Link> <span className="num">{num(counts[k], lang)}</span></li>
              ))}
            </ul>
            {paripatra && (
              <p className="pin"><span className="tag general">{DOC_TYPES.paripatra[lang]}</span>{' '}
                <Link to={`/${lang}/documents/${paripatra.id}`} lang={pick(paripatra.title, lang).lang}>{pick(paripatra.title, lang).text}</Link></p>
            )}
          </Reveal>
        </aside>
      </div>

      <section className="wrap section" aria-labelledby="cta-h">
        <Reveal className="cta-band">
          <div className="cta-copy">
            <h2 id="cta-h">{bn ? 'আয়কর রিটার্ন অনলাইনে দাখিল করুন' : 'File your income-tax return online'}</h2>
            <p>{bn
              ? 'ই-রিটার্ন দাখিল হয় এনবিআরের সরকারি সিস্টেম etaxnbr.gov.bd-তে। কী কী লাগবে আর কোন ধাপে কী করতে হবে, আগে দেখে নিন।'
              : 'e-Return is filed on NBR’s official system, etaxnbr.gov.bd. See what you need and each step before you start.'}</p>
            <div className="cluster">
              <Link className="btn red" to={`/${lang}/services/income-tax/e-return`}>{bn ? 'ই-রিটার্ন গাইড দেখুন' : 'Start the e-Return guide'} <IconArrow size={18} /></Link>
              <Link className="cta-sub" to={`/${lang}/portals`}>{bn ? 'সব সরকারি অনলাইন সিস্টেম' : 'All official online systems'}</Link>
            </div>
          </div>
          <Photo id="laptop" className="cta-photo" sizes="(min-width: 900px) 520px, 100vw" />
        </Reveal>
      </section>
    </div>
  );
}

/** Notices filtered by kind. ARIA tabs pattern: arrow keys move between tabs; the panel lists the six newest. */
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
  return (
    <>
      <div className="tabs" role="tablist" aria-label={bn ? 'বিজ্ঞপ্তির ধরন' : 'Notice type'}>
        {TABS.map((k, i) => (
          <button key={k} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" id={`nt-${k}`} aria-selected={tab === k} aria-controls="nt-panel"
            tabIndex={tab === k ? 0 : -1} className="tab" onClick={() => setTab(k)} onKeyDown={(e) => onKey(e, i)}>{label(k)}</button>
        ))}
      </div>
      <div id="nt-panel" role="tabpanel" aria-labelledby={`nt-${tab}`} className="notice-panel">
        <ul className="notice-list">
          {rows.map((n) => {
            const p = pick(n.title as { bn: string; en?: string }, lang);
            return (
              <li key={n.id} data-figma="Notice row">
                <span className="n-ico" aria-hidden="true"><IconDoc size={20} /></span>
                <div className="n-body">
                  <Link to={`/${lang}/notices/${n.id}`} state={{ from: loc.pathname }} lang={p.lang} className="n-title">{p.text}</Link>
                  <span className="n-meta">
                    {n.date && <time dateTime={n.date}>{fmtDate(n.date, lang)}</time>}
                    <span>{NOTICE_KINDS[n.kind][lang]}</span>
                    {p.lang !== lang && <span className="tag lang">{p.lang === 'bn' ? t('onlyBn', lang) : t('onlyEn', lang)}</span>}
                  </span>
                </div>
                <a className="btn outline sm" href={n.file} rel="noopener" aria-label={`${bn ? 'দেখুন' : 'View'} ${fileExt(n.file)}: ${p.text}`}>
                  {bn ? 'দেখুন' : 'View'} <IconExternal size={14} />
                </a>
              </li>
            );
          })}
        </ul>
        {rows.length === 0 && <p className="meta-note">{bn ? 'এই ধরনের কোনো সাম্প্রতিক বিজ্ঞপ্তি নেই।' : 'No recent notices of this type.'}</p>}
        <p className="meta-note">{bn
          ? `কর্মী প্রশাসনের আদেশ (বদলি, পিআরএল) এখানে নেই — বিজ্ঞপ্তি তালিকায় পাবেন। তথ্য সংগ্রহ: ${fmtDate('2026-12-08', lang)}।`
          : `Staff administration orders (transfers, PRL) are not shown here — find them in the notices list. Captured ${fmtDate('2026-12-08', lang)}.`}</p>
      </div>
    </>
  );
}
