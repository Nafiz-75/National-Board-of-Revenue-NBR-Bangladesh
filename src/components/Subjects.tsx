import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { CATEGORIES } from '../data';
import { CATEGORY_PHOTO, PHOTOS } from '../data/photos';
import { useLang } from '../lib/i18n';
import { IconArrow } from './Icons';

const SUB: Record<string, { bn: string; en: string; go: { bn: string; en: string } }> = {
  'income-tax': { bn: 'ই-টিআইএন, রিটার্ন ও উৎসে কর।', en: 'e-TIN, returns and source tax.', go: { bn: 'আয়কর দেখুন', en: 'Explore income tax' } },
  vat: { bn: 'বিআইএন, রিটার্ন ও এজেন্ট।', en: 'BIN, returns and agents.', go: { bn: 'ভ্যাট দেখুন', en: 'Explore VAT' } },
  customs: { bn: 'শুল্কহার, গুদাম ও নিলাম।', en: 'Tariffs, warehouses and auctions.', go: { bn: 'কাস্টমস দেখুন', en: 'Explore customs' } },
  travel: { bn: 'ব্যাগেজ রুলস ও ভ্রমণ কর।', en: 'Baggage rules and travel tax.', go: { bn: 'ভ্রমণ দেখুন', en: 'Explore travel' } },
  payments: { bn: 'এ-চালান ও অনলাইন পেমেন্ট।', en: 'A-Chalan and online payment.', go: { bn: 'পরিশোধ দেখুন', en: 'Explore payments' } },
  help: { bn: 'হটলাইন, অভিযোগ ও তথ্য অনুরোধ।', en: 'Hotlines, grievances and information requests.', go: { bn: 'সাহায্য দেখুন', en: 'Explore help' } },
};

/**
 * "By subject": a feature card on the left and a list of subjects on the right.
 * Choosing a subject (click, tap, or arrow keys) swaps the feature card: photo, title, summary and link. The feature card is the only link.
 */
export function Subjects() {
  const lang = useLang();
  const bn = lang === 'bn';
  const reduce = useReducedMotion();
  const uid = useId();
  const [i, setI] = useState(2);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const c = CATEGORIES[i];
  const ph = PHOTOS[CATEGORY_PHOTO[c.slug]!];
  const s = SUB[c.slug];
  const onKey = (e: KeyboardEvent, k: number) => {
    const n = CATEGORIES.length;
    const d = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : e.key === 'Home' ? -k : e.key === 'End' ? n - 1 - k : 0;
    if (!d) return;
    e.preventDefault();
    const j = (k + d + n) % n;
    setI(j); refs.current[j]?.focus();
  };
  return (
    <div className="subjects">
      <div className="subject-feature" id={`${uid}-feature`} aria-live="polite">
        <div className="sf-photo">
          <AnimatePresence initial={false}>
            <motion.img key={c.slug} src={ph.src} srcSet={ph.srcSet} sizes="(min-width: 1100px) 50vw, 100vw" width={ph.width} height={ph.height} alt={ph.alt[lang]}
              initial={reduce ? false : { opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }} />
          </AnimatePresence>
        </div>
        <div className="sf-caption">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={c.slug} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
              <h3>{c.title[lang]}</h3>
              <p>{c.intro[lang]}</p>
              <Link className="sf-go" to={`/${lang}/services/${c.slug}`}>{s.go[lang]} <IconArrow size={20} /></Link>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <ul className="subject-list" aria-label={bn ? 'বিষয়' : 'Subjects'}>
        {CATEGORIES.map((k, n) => {
          const p = PHOTOS[CATEGORY_PHOTO[k.slug]!];
          const on = n === i;
          return (
            <li key={k.slug}>
              <button ref={(el) => { refs.current[n] = el; }} type="button" className={`subject-row${on ? ' is-on' : ''}`} aria-pressed={on} aria-controls={`${uid}-feature`}
                onClick={() => setI(n)} onKeyDown={(e) => onKey(e, n)} data-figma="Subject row">
                <img src={p.src} srcSet={p.srcSet} sizes="200px" width={p.width} height={p.height} alt="" loading="lazy" decoding="async" />
                <span className="sr-text"><b>{k.title[lang]}</b><span>{SUB[k.slug][lang]}</span></span>
                <IconArrow size={22} />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="subject-credit">{ph.place[lang]} · <span lang="en">{ph.author}</span>, {ph.license}</p>
    </div>
  );
}
