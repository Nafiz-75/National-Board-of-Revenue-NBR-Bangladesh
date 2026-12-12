import customs from '../assets/art/hero-customs.webp';
import travel from '../assets/art/hero-travel.webp';
import payments from '../assets/art/hero-payments.webp';
import help from '../assets/art/hero-help.webp';
import portals from '../assets/art/hero-portals.webp';
import vat from '../assets/art/hero-vat.webp';
import incomeTax from '../assets/art/hero-income-tax.webp';
import a_services from '../assets/art/hero-services.webp';
import a_docs from '../assets/art/hero-docs.webp';
import a_act from '../assets/art/hero-act.webp';
import a_rule from '../assets/art/hero-rule.webp';
import a_sro from '../assets/art/hero-sro.webp';
import a_go from '../assets/art/hero-go.webp';
import a_paripatra from '../assets/art/hero-paripatra.webp';
import a_form from '../assets/art/hero-form.webp';
import a_notices from '../assets/art/hero-notices.webp';
import a_contact from '../assets/art/hero-contact.webp';
import a_about from '../assets/art/hero-about.webp';
import a_mandate from '../assets/art/hero-mandate.webp';
import a_leadership from '../assets/art/hero-leadership.webp';
import a_structure from '../assets/art/hero-structure.webp';
import a_media from '../assets/art/hero-media.webp';
import a_careers from '../assets/art/hero-careers.webp';
import a_charter from '../assets/art/hero-charter.webp';
import a_rti from '../assets/art/hero-rti.webp';

const ART: Record<string, { src: string; w: number; h: number }> = {
  'income-tax': { src: incomeTax, w: 1100, h: 398 },
  vat: { src: vat, w: 1100, h: 456 },
  customs: { src: customs, w: 1100, h: 431 },
  travel: { src: travel, w: 1100, h: 407 },
  payments: { src: payments, w: 1100, h: 444 },
  help: { src: help, w: 1100, h: 429 },
  about: { src: a_about, w: 1100, h: 397 },
  mandate: { src: a_mandate, w: 1100, h: 404 },
  leadership: { src: a_leadership, w: 1100, h: 449 },
  structure: { src: a_structure, w: 1100, h: 389 },
  media: { src: a_media, w: 1100, h: 415 },
  careers: { src: a_careers, w: 1100, h: 463 },
  charter: { src: a_charter, w: 1100, h: 429 },
  rti: { src: a_rti, w: 1100, h: 571 },
  portals: { src: portals, w: 1100, h: 414 },
  services: { src: a_services, w: 1100, h: 406 },
  docs: { src: a_docs, w: 1100, h: 482 },
  act: { src: a_act, w: 1100, h: 419 },
  rule: { src: a_rule, w: 1100, h: 418 },
  sro: { src: a_sro, w: 1100, h: 502 },
  go: { src: a_go, w: 1100, h: 537 },
  paripatra: { src: a_paripatra, w: 1100, h: 516 },
  form: { src: a_form, w: 1100, h: 450 },
  notices: { src: a_notices, w: 1100, h: 404 },
  contact: { src: a_contact, w: 1100, h: 429 },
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
