import { PORTALS } from '../data';
import { useLang } from '../lib/i18n';

const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };

/** The eight official systems most tasks end on, each shown with its own domain (live-site finding F2: users cannot tell where a link goes). */
const BAND: { id: string; bn: string; en: string }[] = [
  { id: 'etaxnbr', bn: 'ই-রিটার্ন', en: 'e-Return' },
  { id: 'vat-consultant', bn: 'ভ্যাট কনসালট্যান্ট', en: 'VAT Consultant' },
  { id: 'vat-agents', bn: 'লাইসেন্সপ্রাপ্ত ভ্যাট এজেন্ট', en: 'Licensed VAT agents' },
  { id: 'vat-calculator', bn: 'ভ্যাট ক্যালকুলেটর', en: 'VAT calculator' },
  { id: 'asycuda', bn: 'অ্যাসাইকুডা ওয়ার্ল্ড', en: 'ASYCUDA World' },
  { id: 'bsw', bn: 'বাংলাদেশ সিঙ্গেল উইন্ডো', en: 'Bangladesh Single Window' },
  { id: 'bd-customs', bn: 'বাংলাদেশ কাস্টমস', en: 'Bangladesh Customs' },
  { id: 'e-auction', bn: 'কাস্টমস ই-অকশন', en: 'Customs e-auction' },
];

export function PortalBand() {
  const lang = useLang();
  const bn = lang === 'bn';
  return (
    <section className="portals6" aria-labelledby="portals6-h">
      <div className="wrap portals6-grid">
        <h2 id="portals6-h">{bn ? 'সরকারি সেবা পোর্টাল' : 'Official service portals'}</h2>
        <ul>
          {BAND.map((b) => {
            const p = PORTALS.find((x) => x.id === b.id);
            if (!p) return null;
            const h = host(p.url);
            return (
              <li key={b.id}>
                <a href={p.url} rel="noopener external"><b>{b[lang]}</b><span lang="en">{h}</span><span className="visually-hidden">{bn ? ' (সরকারি সাইট, নতুন সাইটে যাবে)' : ' (official site, leaves this concept)'}</span></a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
