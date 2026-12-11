import { useRef, useState, type SyntheticEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';

/**
 * A single highlight that glides between items on hover and focus (adapted from the sliding-highlight primitive in
 * Watermelon's animate-ui, MIT). Put `ref` on a `position: relative` list, `on`/`off` on each item, render `bar` inside the list.
 */
export function useGlide() {
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotion();
  const [b, setB] = useState<{ x: number; w: number; h: number } | null>(null);
  const on = (e: SyntheticEvent<HTMLElement>) => { const li = e.currentTarget; setB({ x: li.offsetLeft, w: li.offsetWidth, h: li.offsetHeight }); };
  const off = () => setB(null);
  const bar = (
    <motion.span className="glide" aria-hidden="true" initial={false}
      animate={b ? { x: b.x, width: b.w, height: b.h, opacity: 1 } : { opacity: 0 }}
      transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 350, damping: 35 }} />
  );
  return { ref, on, off, bar };
}
