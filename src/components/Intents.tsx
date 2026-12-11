import { useId, useRef, useState, type ComponentType, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DOCUMENTS, DOC_TYPES, SERVICES } from '../data';
import { PERSONAS, TOP_TASKS, type TaskIcon } from '../data/tasks';
import { num, pick, useLang } from '../lib/i18n';
import { DUR, EASE_OUT } from './Motion';
import { IconArrow, IconBag, IconDoc, IconHelp, IconIdCard, IconReturn, IconShip, IconShop, IconWallet } from './Icons';

type Ico = ComponentType<{ size?: number; className?: string }>;
const TASK_ICON: Record<TaskIcon, Ico> = { return: IconReturn, id: IconIdCard, shop: IconShop, wallet: IconWallet, bag: IconBag, ship: IconShip };
const CAT_ICON: Record<string, Ico> = { 'income-tax': IconReturn, vat: IconShop, customs: IconShip, travel: IconBag, payments: IconWallet, help: IconHelp };

interface Card { key: string; to: string; title: string; hint: string; Icon: Ico; lang?: 'bn' | 'en' }

/**
 * "Who are you?" task finder. A sliding pill (shared layoutId) marks the audience; the cards for it cross-fade in a 50 ms stagger.
 * Audiences come from case study §2; every card is an existing service guide or document register.
 */
export function Intents() {
  const lang = useLang();
  const bn = lang === 'bn';
  const reduce = useReducedMotion();
  const uid = useId();
  const [tab, setTab] = useState(PERSONAS[0].id);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const cards = (id: string): Card[] => {
    const p = PERSONAS.find((x) => x.id === id)!;
    if (id === 'top') return TOP_TASKS.map((k) => ({ key: k.to, to: k.to, title: bn ? k.bn : k.en, hint: bn ? k.bnHint : k.enHint, Icon: TASK_ICON[k.icon] }));
    if (p.docs) {
      return (['sro', 'go', 'form', 'act'] as const).map((k) => ({
        key: k, to: `documents?type=${k}`, title: DOC_TYPES[k][lang], hint: `${num(DOCUMENTS.filter((d) => d.type === k).length, lang)} ${bn ? 'টি নথি' : 'records'}`, Icon: IconDoc,
      }));
    }
    return (p.slugs ?? []).map((s) => {
      const [cat, slug] = s.split('/');
      const sv = SERVICES.find((x) => x.slug === slug && x.category === cat)!;
      const ti = pick(sv.title, lang);
      return { key: s, to: `services/${s}`, title: ti.text, hint: pick(sv.summary, lang).text, Icon: CAT_ICON[cat] ?? IconDoc, lang: ti.lang };
    });
  };

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = PERSONAS.length;
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'Home' ? -i : e.key === 'End' ? n - 1 - i : 0;
    if (!d) return;
    e.preventDefault();
    const j = (i + d + n) % n;
    setTab(PERSONAS[j].id); refs.current[j]?.focus();
  };

  return (
    <div className="intents">
      <div className="intent-tabs" role="tablist" aria-label={bn ? 'আপনি কে?' : 'Who are you?'}>
        {PERSONAS.map((p, i) => (
          <button key={p.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" id={`${uid}-t-${p.id}`} aria-selected={tab === p.id} aria-controls={`${uid}-p`}
            tabIndex={tab === p.id ? 0 : -1} className="intent-tab" onClick={() => setTab(p.id)} onKeyDown={(e) => onKey(e, i)}>
            {tab === p.id && <motion.span layoutId={`${uid}-pill`} className="intent-pill" transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 36 }} />}
            <span>{bn ? p.bn : p.en}</span>
          </button>
        ))}
      </div>
      <div id={`${uid}-p`} role="tabpanel" aria-labelledby={`${uid}-t-${tab}`}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.ol key={tab} className="task-grid"
            initial={reduce ? false : 'hidden'} animate="show" exit={reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }}
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}>
            {cards(tab).map((c) => (
              <motion.li key={c.key} variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE_OUT } } }}>
                <Link to={`/${lang}/${c.to}`} className="task-card" data-figma="Task card" data-spot data-magnet-card>
                  <span className="task-ico" aria-hidden="true"><c.Icon size={24} /></span>
                  <span className="task-body"><b lang={c.lang}>{c.title}</b><span>{c.hint}</span></span>
                  <IconArrow size={18} className="task-arrow" />
                </Link>
              </motion.li>
            ))}
          </motion.ol>
        </AnimatePresence>
      </div>
    </div>
  );
}
