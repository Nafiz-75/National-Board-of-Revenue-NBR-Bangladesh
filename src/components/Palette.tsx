import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DOC_TYPES, NOTICE_KINDS, search } from '../data';
import { TOP_TASKS } from '../data/tasks';
import { pick, t, useLang } from '../lib/i18n';
import { IconArrow, IconDoc, IconSearch } from './Icons';

interface Item { id: string; group: string; label: string; hint?: string; to: string; lang?: 'bn' | 'en' }

/**
 * Command palette: Ctrl/⌘ K or "/" from anywhere. Structure after the 21st.dev "Command Palette" (sections, arrow-key list,
 * key hints), rebuilt as an ARIA combobox/listbox dialog over this site's own search index.
 */
export function Palette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const nav = useNavigate();
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const L = (p: string) => `/${lang}/${p}`;

  const items: Item[] = useMemo(() => {
    if (!q.trim()) {
      const go: Item[] = [
        { id: 'g-services', group: bn ? 'যান' : 'Go to', label: bn ? 'সব সেবা' : 'All services', to: L('services') },
        { id: 'g-docs', group: bn ? 'যান' : 'Go to', label: bn ? 'আইন, বিধি ও ফরম' : 'Laws, rules and forms', to: L('documents') },
        { id: 'g-notices', group: bn ? 'যান' : 'Go to', label: bn ? 'বিজ্ঞপ্তি' : 'Notices', to: L('notices') },
        { id: 'g-portals', group: bn ? 'যান' : 'Go to', label: t('portals', lang), to: L('portals') },
        { id: 'g-contact', group: bn ? 'যান' : 'Go to', label: bn ? 'যোগাযোগ ও মাঠ অফিস' : 'Contact and field offices', to: L('contact') },
      ];
      return [...TOP_TASKS.map((k) => ({ id: k.to, group: bn ? 'প্রস্তাবিত কাজ' : 'Suggested tasks', label: bn ? k.bn : k.en, hint: bn ? k.bnHint : k.enHint, to: L(k.to) })), ...go];
    }
    const kinds = { service: bn ? 'সেবা' : 'Guide', document: bn ? 'নথি' : 'Document', notice: bn ? 'বিজ্ঞপ্তি' : 'Notice', office: bn ? 'অফিস' : 'Office' };
    return search(q, lang).slice(0, 8).map((h): Item => {
      if (h.kind === 'service') { const p = pick(h.title, lang); return { id: 's' + h.id, group: kinds.service, label: p.text, hint: pick(h.summary, lang).text, to: L(h.to), lang: p.lang }; }
      if (h.kind === 'document') { const p = pick(h.doc.title as { bn: string; en?: string }, lang); return { id: 'd' + h.doc.id, group: kinds.document, label: p.text, hint: `${DOC_TYPES[h.doc.type][lang]}${h.doc.ref ? ' · ' + h.doc.ref : ''}`, to: L(`documents/${h.doc.id}`), lang: p.lang }; }
      if (h.kind === 'notice') { const p = pick(h.notice.title as { bn: string; en?: string }, lang); return { id: 'n' + h.notice.id, group: kinds.notice, label: p.text, hint: NOTICE_KINDS[h.notice.kind][lang], to: L(`notices/${h.notice.id}`), lang: p.lang }; }
      const p = pick(h.office.name as { bn: string; en?: string }, lang);
      return { id: 'o' + h.office.id, group: kinds.office, label: p.text, to: L(`contact?q=${encodeURIComponent(p.text)}`), lang: p.lang };
    });
  }, [q, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (open) { setQ(''); setActive(0); setTimeout(() => input.current?.focus(), 30); } }, [open]);
  // Esc closes from anywhere while open, even before focus has reached the field
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [open, onClose]);
  useEffect(() => setActive(0), [q]);
  useEffect(() => { document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' }); }, [active, listId]);

  const go = (to: string) => { onClose(); nav(to); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(items.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); if (items[active] && (q.trim() === '' || e.shiftKey === false)) go(items[active].to); }
    else if (e.key === 'Tab') { e.preventDefault(); input.current?.focus(); } // focus stays in the field; arrows move through results
  };
  const groups: { name: string; rows: { it: Item; i: number }[] }[] = [];
  items.forEach((it, i) => { let g = groups.find((x) => x.name === it.group); if (!g) { g = { name: it.group, rows: [] }; groups.push(g); } g.rows.push({ it, i }); });

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="palette-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
          initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }}>
          <motion.div className="palette" role="dialog" aria-modal="true" aria-label={bn ? 'অনুসন্ধান ও দ্রুত যাওয়া' : 'Search and jump'} onKeyDown={onKey}
            initial={reduce ? false : { opacity: 0, y: -14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 34 }}>
            <div className="palette-field">
              <IconSearch />
              <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} role="combobox" aria-expanded="true" aria-controls={listId} aria-activedescendant={items[active] ? `${listId}-${active}` : undefined}
                aria-autocomplete="list" autoComplete="off" spellCheck={false} placeholder={t('searchPlaceholder', lang)} aria-label={t('searchLabel', lang)} />
              <kbd>Esc</kbd>
            </div>
            <div className="palette-list" role="listbox" id={listId} aria-label={bn ? 'ফলাফল' : 'Results'}>
              {items.length === 0 && <p className="palette-empty">{bn ? 'কিছু পাওয়া যায়নি। অন্য শব্দ বা নম্বর দিয়ে চেষ্টা করুন।' : 'Nothing found. Try another word or a number.'}</p>}
              {groups.map((g) => (
                <div role="group" aria-label={g.name} key={g.name}>
                  <p className="palette-group" aria-hidden="true">{g.name}</p>
                  {g.rows.map(({ it, i }) => (
                    <div key={it.id} id={`${listId}-${i}`} role="option" aria-selected={i === active} className={`palette-row${i === active ? ' on' : ''}`} onMouseMove={() => setActive(i)} onClick={() => go(it.to)}>
                      <span className="palette-ico" aria-hidden="true"><IconDoc size={18} /></span>
                      <span className="palette-text"><b lang={it.lang}>{it.label}</b>{it.hint && <small>{it.hint}</small>}</span>
                      <IconArrow size={16} className="palette-go" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
            <div className="palette-foot">
              <span><kbd>↑</kbd><kbd>↓</kbd> {bn ? 'বাছুন' : 'move'}</span>
              <span><kbd>↵</kbd> {bn ? 'খুলুন' : 'open'}</span>
              {q.trim() && <button type="button" className="linkish" onClick={() => go(L(`search?q=${encodeURIComponent(q.trim())}`))}>{bn ? 'সব ফলাফল দেখুন' : 'See all results'}</button>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
