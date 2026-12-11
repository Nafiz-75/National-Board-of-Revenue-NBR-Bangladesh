import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import { lazy, Suspense, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { CATEGORIES, DOCUMENTS, NOTICES, NOTICE_KINDS, DOC_TYPES, OFFICES, PORTALS, SERVICES } from '../data';
import type { NoticeKind, NoticeRecord } from '../data/types';
import { CATEGORY_PHOTO, PHOTOS } from '../data/photos';
import { isStaffNotice } from './Notices';
import { SearchForm } from '../components/SearchForm';
import { fileExt } from '../components/Rows';
import { Photo, PhotoCredit } from '../components/Photo';
import { CountUp, Reveal } from '../components/Motion';
import { Intents } from '../components/Intents';
import { SystemsTicker } from '../components/Marquee';
import type { OrbitNode } from '../components/Hero3D';
import { ScrollTrigger, useGsap, useMagnetic, prefersReduced } from '../lib/fx';
import { fmtDate, num, pick, t, useLang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { IconArrow, IconDoc, IconExternal, IconPhone } from '../components/Icons';

const Hero3D = lazy(() => import('../components/Hero3D'));

/** Splits a line into words so GSAP can lift them one by one; the text stays whole for screen readers and without JS. */
const Words = ({ text }: { text: string }) => (
  <>{text.split(' ').map((w, i) => (<span key={i}><span className="w"><span className="wi">{w}</span></span>{' '}</span>))}</>
);

const TABS: ('all' | NoticeKind)[] = ['all', 'press', 'update', 'public-notice', 'tender'];

export function Home() {
  const lang = useLang();
  const bn = lang === 'bn';
  const navigate = useNavigate();
  const reduce = useReducedMotion() ?? false;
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

  // Six subject areas, three rings, opposite sides of each ring
  const SHORT: Record<string, { bn: string; en: string }> = {
    'income-tax': { bn: 'আয়কর', en: 'Income tax' }, vat: { bn: 'ভ্যাট', en: 'VAT' }, customs: { bn: 'কাস্টমস', en: 'Customs' },
    travel: { bn: 'ভ্রমণ', en: 'Travel' }, payments: { bn: 'পরিশোধ', en: 'Payments' }, help: { bn: 'সাহায্য', en: 'Help' },
  };
  const nodes: OrbitNode[] = useMemo(() => CATEGORIES.map((c, i) => ({
    id: c.slug, label: (SHORT[c.slug] ?? c.title)[lang], to: `/${lang}/services/${c.slug}`, ring: (i % 3) as 0 | 1 | 2, phase: i * 1.9 + 0.4,
  })), [lang]); // eslint-disable-line react-hooks/exhaustive-deps

  useMagnetic(root);

  // Hero: one timeline. Words lift out of their masks, the disc scales in, the nodes and notice cards follow.
  useGsap(root, (g) => {
    const tl = g.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero-kicker', { opacity: 0, y: 14, duration: 0.5 })
      .from('.hero h1 .wi', { yPercent: 115, duration: 0.8, stagger: 0.07 }, '-=0.25')
      .from('.hero .lede', { opacity: 0, y: 18, duration: 0.6 }, '-=0.45')
      .from('.hero .search-form', { opacity: 0, y: 22, scale: 0.98, duration: 0.6 }, '-=0.4')
      .from('.hero .try > *', { opacity: 0, y: 10, duration: 0.4, stagger: 0.05 }, '-=0.35')
      .from('.orbit-disc', { scale: 0.7, opacity: 0, duration: 1.1, ease: 'expo.out' }, 0.2)
      .from('.hero-disc', { scale: 0, rotate: -40, duration: 0.8, ease: 'back.out(1.8)' }, 0.9)
      .from('.orbit-node', { opacity: 0, scale: 0.6, duration: 0.5, stagger: 0.08 }, 1.0)
      .from('.now-card', { opacity: 0, y: 46, duration: 0.7, stagger: 0.1 }, 0.9);
    // the stage drifts slower than the page; the copy holds
    g.to('.orbit-stage', { yPercent: -7, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    // section headings: a red rule draws under each, once
    g.utils.toArray<HTMLElement>('.section-head h2').forEach((h) => {
      g.fromTo(h, { '--rule': 0 }, { '--rule': 1, duration: 0.7, ease: 'power2.out', scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });
    // photographs in the subject mosaic move a little against their frames
    g.utils.toArray<HTMLElement>('.subject-img img').forEach((img) => {
      g.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('li'), start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    return () => ScrollTrigger.getAll().forEach((s) => s.kill());
  }, []);

  return (
    <div className="home" ref={root}>
      <section className="hero" aria-labelledby="start-h" data-fc="Hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker">{bn ? 'জাতীয় রাজস্ব বোর্ড · আয়কর, ভ্যাট ও কাস্টমস' : 'National Board of Revenue · Income tax, VAT and customs'}</p>
            <h1 id="start-h" aria-label={bn ? 'আপনি কী করতে চান?' : 'What do you need to do?'}><span aria-hidden="true"><Words text={bn ? 'আপনি কী করতে চান?' : 'What do you need to do?'} /></span></h1>
            <p className="lede">{bn
              ? 'আয়কর, ভ্যাট ও কাস্টমসের সেবা, ই-রিটার্ন, পরিশোধ, বিজ্ঞপ্তি ও তথ্য — এক জায়গায়। কোন বিভাগ বা পোর্টাল, তা জানার দরকার নেই।'
              : 'Find income tax, VAT and customs services, e-Return, payments, notices and information in one place — without needing to know which wing or portal handles it.'}</p>
            <SearchForm big onSubmit={(v) => navigate(`/${lang}/search?q=${encodeURIComponent(v)}`)} />
            <p className="try">
              <span>{bn ? 'জনপ্রিয়:' : 'Popular:'}</span>
              {popular.map((q) => (<Link key={q} className="try-chip" to={`/${lang}/search?q=${encodeURIComponent(q)}`}>{q}</Link>))}
            </p>
          </div>

          <div className="orbit-stage">
            <figure className="orbit-disc">
              <Photo id="nbrHero" className="orbit-photo" sizes="(min-width: 1100px) 44vw, 90vw" priority credit="none" />
            </figure>
            <Suspense fallback={null}><Hero3D nodes={nodes} reduced={reduce || prefersReduced()} /></Suspense>
            <a className="hero-disc" href="tel:333" data-magnet aria-label={bn ? 'আয়কর সহায়তা ৩৩৩' : 'Income tax help 333'}>
              <small>{bn ? 'আয়কর সহায়তা' : 'Income tax help'}</small>{' '}
              <b>{num(333, lang)}</b>
            </a>
            <div className="hero-credit"><PhotoCredit id="nbrHero" /></div>
          </div>
          <ul className="orbit-chips" aria-label={bn ? 'বিষয়' : 'Subjects'}>
            {CATEGORIES.map((c) => (<li key={c.slug}><Link to={`/${lang}/services/${c.slug}`}>{c.title[lang]}</Link></li>))}
          </ul>
        </div>

        <div className="wrap now-band" aria-labelledby="now-h">
          <div className="now-title">
            <h2 id="now-h">{bn ? 'এখন যা চলছে' : 'Right now'}</h2>
            <Link className="more-link" to={`/${lang}/notices`}>{bn ? 'সব বিজ্ঞপ্তি' : 'All notices'} <IconArrow size={16} /></Link>
          </div>
          {latest.map((n) => {
            const p = pick(n.title as { bn: string; en?: string }, lang);
            return (
              <article key={n.id} className="now-card" data-spot>
                <p className="now-meta">{n.date && <time dateTime={n.date}>{fmtDate(n.date, lang)}</time>}<span>{NOTICE_KINDS[n.kind][lang]}</span></p>
                <Link to={`/${lang}/notices/${n.id}`} lang={p.lang} className="now-link">{p.text}</Link>
              </article>
            );
          })}
        </div>
      </section>

      <section className="wrap section tasks-section" aria-labelledby="tasks-h" data-fc="Most needed">
        <div className="section-head side-head-col">
          <h2 id="tasks-h">{bn ? 'আপনার কাজ খুঁজুন' : 'Find your task'}</h2>
          <p className="section-sub">{bn ? 'আপনি কে, সেটা বাছুন। সেই অনুযায়ী কাজগুলো দেখাবে।' : 'Pick who you are. The tasks for you appear.'}</p>
          <Link className="more-link" to={`/${lang}/services`}>{bn ? 'সব সেবা দেখুন' : 'View all services'} <IconArrow size={16} /></Link>
        </div>
        <Intents />
      </section>

      <SystemsTicker />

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
                <Link to={`/${lang}/services/${c.slug}`} className="subject-card" data-figma="Subject card" data-spot>
                  {ph && (
                    <span className="subject-img">
                      <img src={PHOTOS[ph].src} srcSet={PHOTOS[ph].srcSet} sizes="(min-width: 1280px) 640px, (min-width: 700px) 50vw, 100vw"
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
              <Link className="btn red" data-magnet to={`/${lang}/services/income-tax/e-return`}>{bn ? 'ই-রিটার্ন গাইড দেখুন' : 'Start the e-Return guide'} <IconArrow size={18} /></Link>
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
            tabIndex={tab === k ? 0 : -1} className="tab" onClick={() => setTab(k)} onKeyDown={(e) => onKey(e, i)}>
            {tab === k && <motion.span layoutId="notice-pill" className="intent-pill" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
            <span>{label(k)}</span>
          </button>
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
