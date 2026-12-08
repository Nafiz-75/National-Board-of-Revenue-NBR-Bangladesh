import { useEffect, useRef, type ReactNode } from 'react';
import { motion, useInView, useReducedMotion, animate } from 'motion/react';
import { num, type Lang } from '../lib/i18n';

/** One motion vocabulary for the whole site: arrive with deceleration, short distances, no loops. */
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;
export const DUR = { fast: 0.18, base: 0.45, slow: 0.7 };

/** Fades content up once as it scrolls into view. Reduced motion: rendered static, no opacity change. */
export function Reveal({ children, className, delay = 0, y = 18, as = 'div', labelledBy }: {
  children: ReactNode; className?: string; delay?: number; y?: number; as?: 'div' | 'section' | 'li'; labelledBy?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) { const Tag = as; return <Tag className={className} aria-labelledby={labelledBy}>{children}</Tag>; }
  const M = motion[as];
  return (
    <M className={className} aria-labelledby={labelledBy} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }} transition={{ duration: DUR.base, ease: EASE_OUT, delay }}>
      {children}
    </M>
  );
}

/** Staggered list: children animate 50 ms apart (stagger-sequence). */
export const listVariants = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
export const itemVariants = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE_OUT } } };

/**
 * Counts up to a real figure when it comes into view (adapted from 21st.dev "Facts Hero" digit reels).
 * The final value is in the DOM for screen readers from the start; only the visible digits move.
 */
export function CountUp({ value, lang }: { value: number; lang: Lang }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || reduce) return;
    const c = animate(0, value, { duration: 1.2, ease: EASE_OUT, onUpdate: (v) => { el.textContent = num(Math.round(v), lang); } });
    return () => c.stop();
  }, [inView, reduce, value, lang]);
  return (
    <span className="count">
      <span className="visually-hidden">{num(value, lang)}</span>
      <span ref={ref} aria-hidden="true">{num(value, lang)}</span>
    </span>
  );
}
