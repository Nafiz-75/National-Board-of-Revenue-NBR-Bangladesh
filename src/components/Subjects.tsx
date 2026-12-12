import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CATEGORIES } from '../data';
import { CATEGORY_PHOTO, PHOTOS } from '../data/photos';
import { useLang } from '../lib/i18n';
import { IconArrow } from './Icons';
import portalsArt from '../assets/art/hero-portals.webp';
import heroArtSm from '../assets/art/hero-1200.webp';

type L2 = { bn: string; en: string };
const SUB: Record<string, { sub: L2; go: L2 }> = {
  'income-tax': { sub: { bn: 'ই-টিআইএন, রিটার্ন ও উৎসে কর।', en: 'e-TIN, returns and source tax.' }, go: { bn: 'আয়কর দেখুন', en: 'Explore income tax' } },
  vat: { sub: { bn: 'বিআইএন, রিটার্ন ও এজেন্ট।', en: 'BIN, returns and agents.' }, go: { bn: 'ভ্যাট দেখুন', en: 'Explore VAT' } },
  customs: { sub: { bn: 'শুল্কহার, গুদাম ও নিলাম।', en: 'Tariffs, warehouses and auctions.' }, go: { bn: 'কাস্টমস দেখুন', en: 'Explore customs' } },
  travel: { sub: { bn: 'ব্যাগেজ রুলস ও ভ্রমণ কর।', en: 'Baggage rules and travel tax.' }, go: { bn: 'ভ্রমণ দেখুন', en: 'Explore travel' } },
  payments: { sub: { bn: 'এ-চালান ও অনলাইন পেমেন্ট।', en: 'A-Chalan and online payment.' }, go: { bn: 'পরিশোধ দেখুন', en: 'Explore payments' } },
  help: { sub: { bn: 'হটলাইন, অভিযোগ ও তথ্য অনুরোধ।', en: 'Hotlines, grievances and information requests.' }, go: { bn: 'সাহায্য দেখুন', en: 'Explore help' } },
  portals: { sub: { bn: 'ই-রিটার্ন, ভ্যাট, কাস্টমস ও আরও সরকারি সিস্টেম।', en: 'e-Return, VAT, customs and other official systems.' }, go: { bn: 'অনলাইন সিস্টেম দেখুন', en: 'Explore online systems' } },
};

type Item = { key: string; title: L2; intro: L2; to: string; photo?: (typeof PHOTOS)[keyof typeof PHOTOS] };

/**
 * "Browse by subject": a feature card and a list of subjects. Nothing is selected on load (the card shows an overview).
 * Choosing a row (click, tap, Up/Down/Home/End) animates the feature card to that subject; the arrow on a row opens that subject's page.
 */
export function Subjects() {
  const lang = useLang();
  const bn = lang === 'bn';
  const reduce = useReducedMotion();
  const uid = useId();
  const [i, setI] = useState(-1);
  const prev = useRef(-1);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const items: Item[] = [
    ...CATEGORIES.map((c) => ({ key: c.slug, title: c.title, intro: c.intro, to: `services/${c.slug}`, photo: PHOTOS[CATEGORY_PHOTO[c.slug]!] })),
    { key: 'portals', title: { bn: 'সরকারি অনলাইন সিস্টেম', en: 'Official online systems' }, to: 'portals',
      intro: { bn: 'এনবিআরের লেনদেন যেসব আলাদা সরকারি সাইটে হয়, ঠিকানাসহ এক জায়গায়।', en: 'The separate official sites where NBR transactions happen, with their addresses in one place.' } },
  ];
  const pick = (j: number) => { prev.current = i; setI(j); };
  const dir = i >= prev.current ? 1 : -1;
  const c = i >= 0 ? items[i] : null;
  const onKey = (e: KeyboardEvent, k: number) => {
    const n = items.length;
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : e.key === 'Home' ? -k : e.key === 'End' ? n - 1 - k : 0;
    if (!d) return;
    e.preventDefault();
    const j = (k + d + n) % n;
    pick(j); refs.current[j]?.focus();
  };
  const ease = [0.2, 0.7, 0.2, 1] as const;
  const ph = c?.photo;
  return (
    <div className="subjects">
      <div className="subject-feature" id={`${uid}-feature`} aria-live="polite">
        <div className="sf-photo">
          <AnimatePresence initial={false} custom={dir}>
            {c ? (ph ? (
              <motion.img key={c.key} className="sf-img" src={ph.src} srcSet={ph.srcSet} sizes="(min-width: 1100px) 50vw, 100vw" width={ph.width} height={ph.height} alt={ph.alt[lang]}
                initial={reduce ? false : { opacity: 0, scale: 1.08, x: 28 * dir }} animate={{ opacity: 1, scale: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, scale: 1.02 }} transition={{ duration: 0.55, ease }} />
            ) : (
              <motion.div key={c.key} className="sf-art" initial={reduce ? false : { opacity: 0, x: 28 * dir }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.55, ease }}>
                <img src={portalsArt} alt="" width="1100" height="414" />
              </motion.div>
            )) : (
              <motion.div key="overview" className="sf-art sf-overview" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.4 }}>
                <img src={heroArtSm} alt="" width="1200" height="490" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="sf-caption">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={c ? c.key : 'overview'} initial={reduce ? false : { opacity: 0, y: 14 * dir }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 * dir }} transition={{ duration: 0.28, ease }}>
              {c ? (
                <>
                  <h3>{c.title[lang]}</h3>
                  <p>{c.intro[lang]}</p>
                  <Link className="sf-go" to={`/${lang}/${c.to}`}>{SUB[c.key].go[lang]} <IconArrow size={20} /></Link>
                </>
              ) : (
                <>
                  <h3>{bn ? 'এনবিআরের সব সেবা, বিষয় অনুযায়ী' : 'Everything NBR does, by subject'}</h3>
                  <p>{bn ? 'ডানের তালিকা থেকে একটি বিষয় বেছে নিন — এখানে তার সারসংক্ষেপ দেখাবে।' : 'Choose a subject from the list to see what it covers.'}</p>
                  <Link className="sf-go" to={`/${lang}/services`}>{bn ? 'সব সেবা দেখুন' : 'See all services'} <IconArrow size={20} /></Link>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <ul className="subject-list" aria-label={bn ? 'বিষয়' : 'Subjects'}>
        {items.map((k, n) => {
          const on = n === i;
          const p = k.photo;
          return (
            <li key={k.key} className={`subject-item${on ? ' is-on' : ''}`}>
              {on && <motion.span layoutId={`${uid}-on`} className="subject-on" aria-hidden="true" transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 38 }} />}
              <button ref={(el) => { refs.current[n] = el; }} type="button" className="subject-row" aria-pressed={on} aria-controls={`${uid}-feature`}
                onClick={() => pick(n)} onKeyDown={(e) => onKey(e, n)} data-figma="Subject row">
                {p ? <img src={p.src} srcSet={p.srcSet} sizes="200px" width={p.width} height={p.height} alt="" loading="lazy" decoding="async" />
                  : <span className="sr-art"><img src={portalsArt} alt="" width="1100" height="414" loading="lazy" decoding="async" /></span>}
                <span className="sr-text"><b>{k.title[lang]}</b><span>{SUB[k.key].sub[lang]}</span></span>
              </button>
              <Link className="subject-go" to={`/${lang}/${k.to}`} aria-label={`${SUB[k.key].go[lang]}`} data-figma="Subject arrow"><IconArrow size={22} /></Link>
            </li>
          );
        })}
      </ul>
      {ph && <p className="subject-credit">{ph.place[lang]} · <span lang="en">{ph.author}</span>, {ph.license}</p>}
    </div>
  );
}
