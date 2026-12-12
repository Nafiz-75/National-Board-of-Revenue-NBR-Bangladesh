import customs from '../assets/art/hero-customs.webp';
import travel from '../assets/art/hero-travel.webp';
import payments from '../assets/art/hero-payments.webp';
import help from '../assets/art/hero-help.webp';
import portals from '../assets/art/hero-portals.webp';
import vat from '../assets/art/hero-vat.webp';
import incomeTax from '../assets/art/hero-income-tax.webp';

const ART: Record<string, { src: string; w: number; h: number }> = {
  'income-tax': { src: incomeTax, w: 1100, h: 400 },
  vat: { src: vat, w: 1100, h: 456 },
  customs: { src: customs, w: 1100, h: 431 },
  travel: { src: travel, w: 1100, h: 407 },
  payments: { src: payments, w: 1100, h: 444 },
  help: { src: help, w: 1100, h: 429 },
  portals: { src: portals, w: 1100, h: 414 },
};

/** The illustration for a service category's page head. Decorative; it sits behind the text on wide screens and after it on phones. */
export function HeroArt({ k }: { k: string }) {
  const a = ART[k];
  if (!a) return null;
  return (
    <div className={`ph-art ph-art-${k}`} aria-hidden="true">
      <img src={a.src} width={a.w} height={a.h} alt="" decoding="async" />
    </div>
  );
}
export const hasHeroArt = (k: string) => k in ART;
