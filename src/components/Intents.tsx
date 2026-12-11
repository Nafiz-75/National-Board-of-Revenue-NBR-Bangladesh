import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DOCUMENTS, DOC_TYPES, SERVICES } from '../data';
import { PERSONAS, TOP_TASKS } from '../data/tasks';
import { PERSONA_ART, TOP_COLUMNS, taskArt, topArt } from '../data/art';
import { num, pick, useLang } from '../lib/i18n';
import { DUR, EASE_OUT } from './Motion';
import { IconArrow } from './Icons';

interface Card { key: string; to: string; title: string; hint: string; img: string; lang?: 'bn' | 'en' }

/**
 * "Who are you?" task finder. Tabs with a sliding underline; each audience has its own set of illustrated task cards.
 * "Most needed" is three subject columns with two tasks each. Every card is an existing service guide or document register.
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
    const art = PERSONA_ART[id];
    if (p.docs) {
      return (['sro', 'go', 'form', 'act'] as const).map((k, i) => ({
        key: k, to: `documents?type=${k}`, title: DOC_TYPES[k][lang], hint: `${num(DOCUMENTS.filter((d) => d.type === k).length, lang)} ${bn ? 'টি নথি' : 'records'}`, img: taskArt(art.folder, art.names[i]),
      }));
    }
    return (p.slugs ?? []).map((s, i) => {
      const [cat, slug] = s.split('/');
      const sv = SERVICES.find((x) => x.slug === slug && x.category === cat)!;
      const ti = pick(sv.title, lang);
      return { key: s, to: `services/${s}`, title: ti.text, hint: pick(sv.summary, lang).text, img: taskArt(art.folder, art.names[i]), lang: ti.lang };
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

  const item = { hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE_OUT } } };
  const list = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
  const common = { initial: reduce ? false : 'hidden', animate: 'show', exit: reduce ? undefined : { opacity: 0, transition: { duration: 0.1 } }, variants: list } as const;

  return (
    <div className="intents">
      <div className="intent-tabs" role="tablist" aria-label={bn ? 'আপনি কে?' : 'Who are you?'}>
        {PERSONAS.map((p, i) => (
          <button key={p.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" id={`${uid}-t-${p.id}`} aria-selected={tab === p.id} aria-controls={`${uid}-p`}
            tabIndex={tab === p.id ? 0 : -1} className="intent-tab" onClick={() => setTab(p.id)} onKeyDown={(e) => onKey(e, i)}>
            <span data-t={bn ? p.bn : p.en}>{bn ? p.bn : p.en}</span>
            {tab === p.id && <motion.span layoutId={`${uid}-line`} className="intent-line" transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 460, damping: 38 }} />}
          </button>
        ))}
      </div>
      <div id={`${uid}-p`} role="tabpanel" aria-labelledby={`${uid}-t-${tab}`}>
        <AnimatePresence mode="wait" initial={false}>
          {tab === 'top' ? (
            <motion.ul key="top" className="top-cols" {...common}>
              {TOP_COLUMNS.map((col) => (
                <motion.li key={col.art} variants={item} className="top-col">
                  <div className="top-head">
                    <h3>{bn ? col.bn : col.en}</h3>
                    <img src={topArt(col.art)} alt="" width="384" height="384" loading="lazy" decoding="async" />
                  </div>
                  <ul>
                    {col.tasks.map((n) => {
                      const k = TOP_TASKS[n];
                      return (
                        <li key={k.to}>
                          <Link to={`/${lang}/${k.to}`} className="top-row" data-figma="Task row">
                            <span><b>{bn ? k.bn : k.en}</b><small>{bn ? k.bnHint : k.enHint}</small></span>
                            <IconArrow size={20} />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </motion.li>
              ))}
            </motion.ul>
          ) : (
            <motion.ol key={tab} className="task-grid" {...common}>
              {cards(tab).map((c) => (
                <motion.li key={c.key} variants={item}>
                  <Link to={`/${lang}/${c.to}`} className="task-card" data-figma="Task card">
                    <span className="task-ico" aria-hidden="true">{c.img && <img src={c.img} alt="" width="384" height="384" loading="lazy" decoding="async" />}</span>
                    <span className="task-body"><b lang={c.lang}>{c.title}</b><span>{c.hint}</span></span>
                    <IconArrow size={20} className="task-arrow" />
                  </Link>
                </motion.li>
              ))}
            </motion.ol>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
