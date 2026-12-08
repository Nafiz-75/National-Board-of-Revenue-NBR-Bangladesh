import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import type { ComponentType } from 'react';
import { CATEGORIES, DOCUMENTS, NOTICES, DOC_TYPES, OFFICES, PORTALS, SERVICES } from '../data';
import { servicesIn } from '../data/services';
import { CATEGORY_PHOTO, PHOTOS } from '../data/photos';
import { isStaffNotice } from './Notices';
import { SearchForm } from '../components/SearchForm';
import { NoticeRow } from '../components/Rows';
import { Photo, PhotoCredit } from '../components/Photo';
import { CountUp, DUR, EASE_OUT, Reveal, itemVariants, listVariants } from '../components/Motion';
import { fmtDate, num, pick, useLang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { IconArrow, IconBag, IconIdCard, IconPhone, IconReturn, IconShip, IconShop, IconWallet } from '../components/Icons';

type Ico = ComponentType<{ size?: number; className?: string }>;
const TOP_TASKS: { to: string; bn: string; en: string; bnHint: string; enHint: string; Icon: Ico }[] = [
  { to: 'services/income-tax/e-return', bn: 'আয়কর রিটার্ন দাখিল', en: 'File an income-tax return', bnHint: 'অনলাইনে, etaxnbr.gov.bd', enHint: 'Online, at etaxnbr.gov.bd', Icon: IconReturn },
  { to: 'services/income-tax/e-tin', bn: 'টিআইএন নিবন্ধন', en: 'Get a TIN', bnHint: 'ই-টিআইএন, ১২ সংখ্যার নম্বর', enHint: 'e-TIN, a 12-digit number', Icon: IconIdCard },
  { to: 'services/vat/registration', bn: 'ভ্যাট নিবন্ধন (বিআইএন)', en: 'Register for VAT (BIN)', bnHint: 'দোকান বা ব্যবসার জন্য', enHint: 'For a shop or business', Icon: IconShop },
  { to: 'services/payments/a-chalan', bn: 'কর পরিশোধ', en: 'Pay tax', bnHint: 'এ-চালান ও ই-পেমেন্ট', enHint: 'A-Chalan and ePayment', Icon: IconWallet },
  { to: 'services/travel/baggage-rules', bn: 'ব্যাগেজ রুলস', en: 'Baggage rules', bnHint: 'বিদেশ থেকে কী আনা যায়', enHint: 'What you can bring from abroad', Icon: IconBag },
  { to: 'services/customs/asycuda', bn: 'আমদানি-রপ্তানি শুল্কায়ন', en: 'Import and export clearance', bnHint: 'অ্যাসাইকুডা ও বিএসডব্লিউ', enHint: 'ASYCUDA and BSW', Icon: IconShip },
];

export function Home() {
  const lang = useLang();
  const bn = lang === 'bn';
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  usePageTitle(bn ? 'প্রথম পাতা' : 'Home');
  // Public-facing notices first: hide staff-administration items (PRL, transfers) from the homepage list.
  const publicNotices = NOTICES.filter((n) => !isStaffNotice(n)).slice(0, 6);
  const paripatra = DOCUMENTS.filter((d) => d.type === 'paripatra').slice(0, 1)[0];
  const counts = Object.fromEntries((['act', 'sro', 'form', 'go'] as const).map((k) => [k, DOCUMENTS.filter((d) => d.type === k).length]));
  // Hero load-in: skipped entirely with reduced motion.
  const rise = (delay: number) => (reduce ? {} : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: DUR.slow, ease: EASE_OUT, delay } });

  const facts = [
    { n: SERVICES.length, bn: 'ধাপে ধাপে সেবা গাইড', en: 'Step-by-step service guides', to: 'services' },
    { n: PORTALS.length, bn: 'সরকারি অনলাইন সিস্টেম, এক তালিকায়', en: 'Official online systems, in one list', to: 'portals' },
    { n: DOCUMENTS.length, bn: 'আইন, এসআরও ও আদেশ (নমুনা)', en: 'Acts, SROs and orders (sample)', to: 'documents' },
    { n: OFFICES.length, bn: 'মাঠ অফিসের ঠিকানা', en: 'Field office addresses', to: 'contact' },
  ];

  return (
    <div className="home">
      <section className="hero" aria-labelledby="start-h">
        <Photo id="motijheel" className="hero-photo" sizes="100vw" priority credit="none" />
        <div className="hero-shade" aria-hidden="true" />
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <motion.p className="hero-kicker" {...rise(0)}>
              <span className="flag-dot" aria-hidden="true" />
              {bn ? 'আয়কর · ভ্যাট · কাস্টমস' : 'Income tax · VAT · Customs'}
            </motion.p>
            <motion.h1 id="start-h" {...rise(0.06)}>{bn ? 'আপনি কী করতে চান?' : 'What do you need to do?'}</motion.h1>
            <motion.p className="lede" {...rise(0.12)}>{bn
              ? 'কাজের নাম লিখুন — কোন বিভাগ বা কোন পোর্টাল জানার দরকার নেই। আমরা আপনাকে সঠিক সরকারি সেবায় পৌঁছে দেব।'
              : 'Type what you want to do — you do not need to know which wing or portal handles it. We will point you to the right official service.'}</motion.p>
            <motion.div {...rise(0.18)}>
              <SearchForm big onSubmit={(v) => navigate(`/${lang}/search?q=${encodeURIComponent(v)}`)} />
              <p className="try">
                {bn ? 'যেমন:' : 'Try:'}{' '}
                {(bn ? ['ই-রিটার্ন', 'বিআইএন', 'ব্যাগেজ', 'এসআরও ১৪৭'] : ['e-Return', 'BIN', 'baggage', 'SRO 147']).map((q) => (
                  <Link key={q} className="try-chip" to={`/${lang}/search?q=${encodeURIComponent(q)}`}>{q}</Link>
                ))}
              </p>
            </motion.div>
          </div>
          <motion.aside className="facts" aria-labelledby="facts-h"
            {...(reduce ? {} : { initial: { opacity: 0, x: 28 }, animate: { opacity: 1, x: 0 }, transition: { duration: DUR.slow, ease: EASE_OUT, delay: 0.3 } })}>
            <div className="facts-head">
              <h2 id="facts-h">{bn ? 'এই সাইটে এক নজরে' : 'This site at a glance'}</h2>
              <span>{bn ? `তথ্য: ${fmtDate('2026-12-08', lang)}` : `Data: ${fmtDate('2026-12-08', lang)}`}</span>
            </div>
            <ul>
              {facts.map((f) => (
                <li key={f.to}>
                  <Link className="fact-link" to={`/${lang}/${f.to}`}><span>{bn ? f.bn : f.en}</span><b><CountUp value={f.n} lang={lang} /></b></Link>
                </li>
              ))}
              <li className="facts-hot"><span><IconPhone size={16} className="inline-ico" /> {bn ? 'আয়কর তথ্য হটলাইন' : 'Income tax helpline'}</span><a href="tel:333">{num(333, lang)}</a></li>
            </ul>
          </motion.aside>
        </div>
        <div className="wrap hero-credit"><PhotoCredit id="motijheel" /></div>
      </section>

      <section className="wrap section" aria-labelledby="tasks-h">
        <div className="section-head">
          <h2 id="tasks-h">{bn ? 'সবচেয়ে বেশি প্রয়োজনীয়' : 'Most needed'}</h2>
          <Link to={`/${lang}/services`}>{bn ? 'সব সেবা দেখুন' : 'All services'} →</Link>
        </div>
        <motion.ol className="task-grid" variants={reduce ? undefined : listVariants} initial={reduce ? undefined : 'hidden'} whileInView={reduce ? undefined : 'show'} viewport={{ once: true, amount: 0.2 }}>
          {TOP_TASKS.map((tk, i) => (
            <motion.li key={tk.to} variants={reduce ? undefined : itemVariants}>
              <Link to={`/${lang}/${tk.to}`}>
                <span className="task-ico" aria-hidden="true"><tk.Icon size={26} /></span>
                <span className="task-body"><b>{bn ? tk.bn : tk.en}</b><span>{bn ? tk.bnHint : tk.enHint}</span></span>
                <span className="task-n" aria-hidden="true">{num(String(i + 1).padStart(2, '0'), lang)}</span>
                <IconArrow className="task-arrow" />
              </Link>
            </motion.li>
          ))}
        </motion.ol>
      </section>

      <section className="section subjects-band" aria-labelledby="wings-h">
        <div className="wrap">
          <div className="section-head"><h2 id="wings-h">{bn ? 'বিষয় অনুযায়ী' : 'By subject'}</h2></div>
          <ul className="subject-grid">
            {CATEGORIES.map((c, i) => {
              const ph = CATEGORY_PHOTO[c.slug];
              const n = servicesIn(c.slug).length;
              return (
                <Reveal as="li" key={c.slug} delay={reduce ? 0 : (i % 3) * 0.06} className={ph ? 'has-photo' : 'no-photo'}>
                  <Link to={`/${lang}/services/${c.slug}`} className="subject-card">
                    {!ph && (
                      <span className="subject-img subject-ico" aria-hidden="true">
                        {c.slug === 'payments' ? <IconWallet size={44} /> : <IconPhone size={44} />}
                      </span>
                    )}
                    {ph && (
                      <span className="subject-img">
                        <img src={PHOTOS[ph].src} srcSet={PHOTOS[ph].srcSet} sizes="(min-width: 1024px) 400px, (min-width: 700px) 50vw, 100vw"
                          width={PHOTOS[ph].width} height={PHOTOS[ph].height} alt="" loading="lazy" decoding="async" />
                      </span>
                    )}
                    <span className="subject-text">
                      <b>{c.title[lang]}</b>
                      <span>{c.intro[lang]}</span>
                      <span className="subject-more">{bn ? `${num(n, lang)}টি সেবা` : `${n} ${n === 1 ? 'service' : 'services'}`} <IconArrow size={16} /></span>
                    </span>
                  </Link>
                  {ph && <p className="subject-credit">{PHOTOS[ph].place[lang]} · <span lang="en">{PHOTOS[ph].author}</span>, {PHOTOS[ph].license}</p>}
                </Reveal>
              );
            })}
          </ul>
          <p className="meta-note">{bn
            ? <>ছবিগুলো উইকিমিডিয়া কমন্স থেকে, উন্মুক্ত লাইসেন্সে। <Link to={`/${lang}/about-this-concept#photo-credits`}>সব ছবির উৎস ও লাইসেন্স</Link></>
            : <>Photos from Wikimedia Commons, under open licences. <Link to={`/${lang}/about-this-concept#photo-credits`}>All photo sources and licences</Link></>}</p>
        </div>
      </section>

      <div className="wrap home-grid section">
        <Reveal as="section" className="home-notices" labelledBy="notices-h">
          <div className="section-head">
            <h2 id="notices-h">{bn ? 'সর্বশেষ বিজ্ঞপ্তি' : 'Latest notices'}</h2>
            <Link to={`/${lang}/notices`}>{bn ? 'সব বিজ্ঞপ্তি' : 'All notices'} →</Link>
          </div>
          {paripatra && (
            <div className="callout pinned">
              <p className="pin-label"><span className="tag general">{DOC_TYPES.paripatra[lang]}</span> {bn ? 'চলতি করবর্ষের নির্দেশনা' : 'Guidance for the current tax year'}</p>
              <p><Link to={`/${lang}/documents/${paripatra.id}`} lang={pick(paripatra.title, lang).lang}><b>{pick(paripatra.title, lang).text}</b></Link></p>
            </div>
          )}
          <ul className="register">
            {publicNotices.map((n) => <NoticeRow key={n.id} n={n} />)}
          </ul>
          <p className="meta-note">{bn
            ? `কর্মী প্রশাসনের আদেশ (বদলি, পিআরএল) এখানে দেখানো হয়নি — সেগুলো বিজ্ঞপ্তি তালিকায় ফিল্টার করে পাবেন। তথ্য সংগ্রহ: ${fmtDate('2026-12-08', lang)}।`
            : `Staff administration orders (transfers, PRL) are not shown here — filter for them in the notices list. Captured ${fmtDate('2026-12-08', lang)}.`}</p>
        </Reveal>

        <aside className="home-side" aria-label={bn ? 'পেশাজীবীদের জন্য' : 'For professionals'}>
          <Reveal as="section" className="pro-box" delay={0.08} labelledBy="pro-h">
            <h2 id="pro-h">{bn ? 'নম্বর বা নথি জানা আছে?' : 'Know the number or document?'}</h2>
            <p>{bn ? 'এসআরও, সাধারণ আদেশ, ফরম বা আইন সরাসরি খুঁজুন।' : 'Go straight to an SRO, general order, form or act.'}</p>
            <ul className="doc-jump">
              {(['sro', 'go', 'form', 'act'] as const).map((k) => (
                <li key={k}><Link to={`/${lang}/documents?type=${k}`}>{DOC_TYPES[k][lang]}</Link> <span className="num">{num(counts[k], lang)}</span></li>
              ))}
              <li><Link to={`/${lang}/documents?type=paripatra`}>{DOC_TYPES.paripatra[lang]}</Link></li>
            </ul>
            <p className="small">{bn ? 'নমুনা: আর্কাইভের প্রথম পৃষ্ঠাগুলো। পুরো আর্কাইভ nbr.gov.bd-তে।' : 'Sample: the first archive pages. Full archives remain on nbr.gov.bd.'}</p>
          </Reveal>
          <Reveal as="section" className="help-box" delay={0.14} labelledBy="help-h">
            <h2 id="help-h"><IconPhone size={18} /> {bn ? 'ফোনে সাহায্য' : 'Help by phone'}</h2>
            <dl className="hotlines">
              <div><dt>{bn ? 'আয়কর' : 'Income tax'}</dt><dd><a href="tel:333">333</a></dd></div>
              <div><dt>{bn ? 'ভ্যাট অনলাইন' : 'VAT online'}</dt><dd><a href="tel:16555">16555</a></dd></div>
              <div><dt>{bn ? 'ই-রিটার্ন' : 'e-Return'}</dt><dd><a href="tel:09643717171">09643 717171</a></dd></div>
              <div><dt>{bn ? 'বিএসডব্লিউ' : 'BSW'}</dt><dd><a href="tel:16139">16139</a></dd></div>
            </dl>
          </Reveal>
        </aside>
      </div>

      <section className="wrap section" aria-labelledby="sys-h">
        <Reveal className="systems-note">
          <div className="systems-copy">
            <h2 id="sys-h">{bn ? 'লেনদেন হয় আলাদা সরকারি সিস্টেমে' : 'Transactions happen on separate official systems'}</h2>
            <p>{bn
              ? 'রিটার্ন দাখিল, নিবন্ধন, শুল্কায়ন ও পরিশোধের জন্য এনবিআরের আলাদা পোর্টাল আছে। এই সাইট প্রতিটি লিংকের পাশে ঠিকানা দেখায়, যাতে ক্লিকের আগেই জানতে পারেন কোথায় যাচ্ছেন।'
              : 'Filing, registration, customs declarations and payment each have their own NBR portal. This site shows the address next to every link, so you know where you are going before you click.'}</p>
            <Link className="btn" to={`/${lang}/portals`}>{bn ? 'সব সরকারি অনলাইন সিস্টেম' : 'All official online systems'} <IconArrow size={18} /></Link>
          </div>
          <Photo id="carrier" className="systems-photo" sizes="(min-width: 900px) 480px, 100vw" />
        </Reveal>
      </section>
    </div>
  );
}
