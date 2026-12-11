import { useEffect, useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

/** True when the visitor asked the OS for reduced motion. Every effect below checks it and renders static. */
export const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Runs a GSAP setup inside a scoped context so everything it creates (tweens, ScrollTriggers) is reverted on unmount.
 * useLayoutEffect: hidden start states are applied before the first paint, so there is no flash of unstyled content.
 */
export function useGsap(root: RefObject<HTMLElement | null>, setup: (g: typeof gsap) => void | (() => void), deps: unknown[] = []) {
  useLayoutEffect(() => {
    if (!root.current || prefersReduced()) return;
    let cleanup: void | (() => void);
    const ctx = gsap.context(() => { cleanup = setup(gsap); }, root.current);
    return () => { if (typeof cleanup === 'function') cleanup(); ctx.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/**
 * Pointer spotlight (adapted from the 21st.dev "Spotlight Card" pattern): one delegated listener writes the pointer's
 * position, relative to the card under it, into --mx / --my. The CSS paints the glow and the lit border from those.
 */
export function usePointerSpotlight() {
  useEffect(() => {
    if (prefersReduced() || !window.matchMedia('(hover: hover)').matches) return;
    let last: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.('[data-spot]') as HTMLElement | null;
      if (last && last !== el) { last.style.removeProperty('--mx'); last.style.removeProperty('--my'); }
      last = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => document.removeEventListener('pointermove', onMove);
  }, []);
}

/** Magnetic pull for buttons: they lean toward the pointer within a small radius, then settle back. Pointer devices only. */
export function useMagnetic(root: RefObject<HTMLElement | null>, selector = '[data-magnet]', strength = 0.28) {
  useEffect(() => {
    const host = root.current;
    if (!host || prefersReduced() || !window.matchMedia('(hover: hover)').matches) return;
    const cleanups: (() => void)[] = [];
    host.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      const qx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.55)' });
      const qy = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.55)' });
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * strength);
        qy((e.clientY - (r.top + r.height / 2)) * strength);
      };
      const leave = () => { qx(0); qy(0); };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerleave', leave);
      cleanups.push(() => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); gsap.set(el, { clearProps: 'x,y' }); });
    });
    return () => cleanups.forEach((c) => c());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
