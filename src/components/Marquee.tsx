import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { PORTALS } from '../data';
import { gsap, ScrollTrigger, useGsap } from '../lib/fx';
import { useLang } from '../lib/i18n';

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

/** Every task ends on an official system, on its own domain (live-site finding F2: users cannot tell where a link goes). This ticker names them. */
export function SystemsTicker() {
  const lang = useLang();
  const bn = lang === 'bn';
  const track = useRef<HTMLDivElement>(null);
  const seen = new Set<string>();
  const items = PORTALS.filter((p) => { const h = host(p.url); if (seen.has(h)) return false; seen.add(h); return true; }).slice(0, 16);

  useGsap(track, (g) => {
    const el = track.current!;
    const tween = g.to(el, { xPercent: -50, duration: 70, ease: 'none', repeat: -1 });
    // scrolling the page speeds the ticker up, then it eases back to its own pace
    const st = ScrollTrigger.create({ onUpdate: (self) => { const v = Math.min(4, 1 + Math.abs(self.getVelocity()) / 500); g.to(tween, { timeScale: v, duration: 0.2, overwrite: true }); g.to(tween, { timeScale: 1, duration: 1, delay: 0.2, overwrite: false }); } });
    const pause = () => g.to(tween, { timeScale: 0, duration: 0.4 });
    const play = () => g.to(tween, { timeScale: 1, duration: 0.6 });
    el.addEventListener('pointerenter', pause); el.addEventListener('pointerleave', play);
    el.addEventListener('focusin', pause); el.addEventListener('focusout', play);
    return () => { st.kill(); el.removeEventListener('pointerenter', pause); el.removeEventListener('pointerleave', play); el.removeEventListener('focusin', pause); el.removeEventListener('focusout', play); };
  }, []);

  const row = (hidden: boolean) => items.map((p) => (
    <Link key={(hidden ? 'b' : 'a') + p.id} to={`/${lang}/portals`} className="sys-pill" tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined}>
      <b>{host(p.url)}</b><span>{p.name[lang] ?? p.name.bn}</span>
    </Link>
  ));
  return (
    <section className="systems" aria-label={bn ? 'সরকারি অনলাইন সিস্টেম' : 'Official online systems'}>
      <p className="systems-label"><span>{bn ? 'প্রতিটি কাজ শেষ হয় এখানে' : 'Every task ends on one of these'}</span></p>
      <div className="systems-viewport">
        <div className="systems-track" ref={track}>{row(false)}{row(true)}</div>
      </div>
    </section>
  );
}
void gsap;
