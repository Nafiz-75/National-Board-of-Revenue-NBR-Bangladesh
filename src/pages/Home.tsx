import { Link, useNavigate } from 'react-router-dom';
import { CATEGORIES, DOCUMENTS, NOTICES, DOC_TYPES } from '../data';
import { isStaffNotice } from './Notices';
import { SearchForm } from '../components/SearchForm';
import { NoticeRow } from '../components/Rows';
import { fmtDate, num, pick, useLang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { IconArrow, IconPhone } from '../components/Icons';

const TOP_TASKS = [
  { to: 'services/income-tax/e-return', bn: 'আয়কর রিটার্ন দাখিল', en: 'File an income-tax return', bnHint: 'অনলাইনে, etaxnbr.gov.bd', enHint: 'Online, at etaxnbr.gov.bd' },
  { to: 'services/income-tax/e-tin', bn: 'টিআইএন নিবন্ধন', en: 'Get a TIN', bnHint: 'ই-টিআইএন, ১২ সংখ্যার নম্বর', enHint: 'e-TIN, a 12-digit number' },
  { to: 'services/vat/registration', bn: 'ভ্যাট নিবন্ধন (বিআইএন)', en: 'Register for VAT (BIN)', bnHint: 'দোকান বা ব্যবসার জন্য', enHint: 'For a shop or business' },
  { to: 'services/payments/a-chalan', bn: 'কর পরিশোধ', en: 'Pay tax', bnHint: 'এ-চালান ও ই-পেমেন্ট', enHint: 'A-Chalan and ePayment' },
  { to: 'services/travel/baggage-rules', bn: 'ব্যাগেজ রুলস', en: 'Baggage rules', bnHint: 'বিদেশ থেকে কী আনা যায়', enHint: 'What you can bring from abroad' },
  { to: 'services/customs/asycuda', bn: 'আমদানি-রপ্তানি শুল্কায়ন', en: 'Import and export clearance', bnHint: 'অ্যাসাইকুডা ও বিএসডব্লিউ', enHint: 'ASYCUDA and BSW' },
];

export function Home() {
  const lang = useLang();
  const bn = lang === 'bn';
  const navigate = useNavigate();
  usePageTitle(bn ? 'প্রথম পাতা' : 'Home');
  // Public-facing notices first: hide staff-administration items (PRL, transfers) from the homepage list.
  const publicNotices = NOTICES.filter((n) => !isStaffNotice(n)).slice(0, 6);
  const paripatra = DOCUMENTS.filter((d) => d.type === 'paripatra').slice(0, 1)[0];
  const counts = Object.fromEntries((['act', 'sro', 'form', 'go'] as const).map((k) => [k, DOCUMENTS.filter((d) => d.type === k).length]));

  return (
    <div className="home">
      <section className="home-start" aria-labelledby="start-h">
        <div className="wrap">
          <p className="kicker">{bn ? 'জাতীয় রাজস্ব বোর্ড · আয়কর · ভ্যাট · কাস্টমস' : 'National Board of Revenue · Income tax · VAT · Customs'}</p>
          <h1 id="start-h">{bn ? 'আপনি কী করতে চান?' : 'What do you need to do?'}</h1>
          <p className="lede">{bn
            ? 'কাজের নাম লিখুন — কোন বিভাগ বা কোন পোর্টাল জানার দরকার নেই। আমরা আপনাকে সঠিক সরকারি সেবায় পৌঁছে দেব।'
            : 'Type what you want to do — you do not need to know which wing or portal handles it. We will point you to the right official service.'}</p>
          <SearchForm big onSubmit={(v) => navigate(`/${lang}/search?q=${encodeURIComponent(v)}`)} />
          <p className="try">
            {bn ? 'যেমন:' : 'Try:'}{' '}
            {(bn ? ['ই-রিটার্ন', 'বিআইএন', 'ব্যাগেজ', 'এসআরও ১৪৭'] : ['e-Return', 'BIN', 'baggage', 'SRO 147']).map((q, i) => (
              <span key={q}>{i > 0 && ' · '}<Link to={`/${lang}/search?q=${encodeURIComponent(q)}`}>{q}</Link></span>
            ))}
          </p>
        </div>
      </section>

      <section className="wrap section" aria-labelledby="tasks-h">
        <div className="section-head">
          <h2 id="tasks-h">{bn ? 'সবচেয়ে বেশি প্রয়োজনীয়' : 'Most needed'}</h2>
          <Link to={`/${lang}/services`}>{bn ? 'সব সেবা দেখুন' : 'All services'} →</Link>
        </div>
        <ol className="task-list">
          {TOP_TASKS.map((t, i) => (
            <li key={t.to}>
              <Link to={`/${lang}/${t.to}`}>
                <span className="task-n" aria-hidden="true">{num(i + 1, lang)}</span>
                <span className="task-body"><b>{bn ? t.bn : t.en}</b><span>{bn ? t.bnHint : t.enHint}</span></span>
                <IconArrow className="task-arrow" />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <div className="wrap home-grid section">
        <section aria-labelledby="notices-h" className="home-notices">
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
        </section>

        <aside className="home-side" aria-label={bn ? 'পেশাজীবীদের জন্য' : 'For professionals'}>
          <section aria-labelledby="pro-h" className="pro-box">
            <h2 id="pro-h">{bn ? 'নম্বর বা নথি জানা আছে?' : 'Know the number or document?'}</h2>
            <p>{bn ? 'এসআরও, সাধারণ আদেশ, ফরম বা আইন সরাসরি খুঁজুন।' : 'Go straight to an SRO, general order, form or act.'}</p>
            <ul className="doc-jump">
              {(['sro', 'go', 'form', 'act'] as const).map((k) => (
                <li key={k}><Link to={`/${lang}/documents?type=${k}`}>{DOC_TYPES[k][lang]}</Link> <span className="num">{num(counts[k], lang)}</span></li>
              ))}
              <li><Link to={`/${lang}/documents?type=paripatra`}>{DOC_TYPES.paripatra[lang]}</Link></li>
            </ul>
            <p className="small">{bn ? 'নমুনা: আর্কাইভের প্রথম পৃষ্ঠাগুলো। পুরো আর্কাইভ nbr.gov.bd-তে।' : 'Sample: the first archive pages. Full archives remain on nbr.gov.bd.'}</p>
          </section>
          <section aria-labelledby="help-h" className="help-box">
            <h2 id="help-h"><IconPhone size={18} /> {bn ? 'ফোনে সাহায্য' : 'Help by phone'}</h2>
            <dl className="hotlines">
              <div><dt>{bn ? 'আয়কর' : 'Income tax'}</dt><dd><a href="tel:333">333</a></dd></div>
              <div><dt>{bn ? 'ভ্যাট অনলাইন' : 'VAT online'}</dt><dd><a href="tel:16555">16555</a></dd></div>
              <div><dt>{bn ? 'ই-রিটার্ন' : 'e-Return'}</dt><dd><a href="tel:09643717171">09643 717171</a></dd></div>
              <div><dt>{bn ? 'বিএসডব্লিউ' : 'BSW'}</dt><dd><a href="tel:16139">16139</a></dd></div>
            </dl>
          </section>
        </aside>
      </div>

      <section className="wrap section" aria-labelledby="wings-h">
        <div className="section-head"><h2 id="wings-h">{bn ? 'বিষয় অনুযায়ী' : 'By subject'}</h2></div>
        <ul className="wing-index">
          {CATEGORIES.map((c) => (
            <li key={c.slug}>
              <Link to={`/${lang}/services/${c.slug}`}><b>{c.title[lang]}</b></Link>
              <p>{c.intro[lang]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="wrap section" aria-labelledby="sys-h">
        <div className="systems-note">
          <h2 id="sys-h">{bn ? 'লেনদেন হয় আলাদা সরকারি সিস্টেমে' : 'Transactions happen on separate official systems'}</h2>
          <p>{bn
            ? 'রিটার্ন দাখিল, নিবন্ধন, শুল্কায়ন ও পরিশোধের জন্য এনবিআরের আলাদা পোর্টাল আছে। এই সাইট প্রতিটি লিংকের পাশে ঠিকানা দেখায়, যাতে ক্লিকের আগেই জানতে পারেন কোথায় যাচ্ছেন।'
            : 'Filing, registration, customs declarations and payment each have their own NBR portal. This site shows the address next to every link, so you know where you are going before you click.'}</p>
          <Link className="btn secondary" to={`/${lang}/portals`}>{bn ? 'সব সরকারি অনলাইন সিস্টেম' : 'All official online systems'}</Link>
        </div>
      </section>
    </div>
  );
}
