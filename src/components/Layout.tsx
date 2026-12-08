import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { switchLangPath, t, useLang, type Lang, type StringKey } from '../lib/i18n';
import { ConceptMark, IconClose, IconMenu, IconSearch, IconPhone } from './Icons';
import { SearchForm } from './SearchForm';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DUR, EASE_OUT } from './Motion';

const NAV: { key: StringKey; path: string }[] = [
  { key: 'services', path: 'services' },
  { key: 'notices', path: 'notices' },
  { key: 'documents', path: 'documents' },
  { key: 'portals', path: 'portals' },
  { key: 'offices', path: 'contact' },
  { key: 'about', path: 'about' },
];

export function Layout() {
  const lang = useLang();
  const loc = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const lastPath = useRef(loc.pathname);
  const other: Lang = lang === 'bn' ? 'en' : 'bn';
  const reduce = useReducedMotion();

  // html lang follows the route language (WCAG 3.1.1)
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  // On navigation: close panels, move focus to the new page's h1 so screen readers announce it.
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    if (lastPath.current === loc.pathname) return; // first render (and StrictMode re-run): leave focus alone
    lastPath.current = loc.pathname;
    if (loc.hash) return;
    const h1 = mainRef.current?.querySelector('h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); (h1 as HTMLElement).focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }, [loc.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Escape closes the mobile menu and returns focus to its button.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenuOpen(false); menuBtn.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const switchHref = switchLangPath(loc.pathname, loc.search, other);
  const q = new URLSearchParams(loc.search).get('q') ?? '';
  const onSearchPage = loc.pathname.endsWith('/search');

  return (
    <>
      <a className="skip-link" href="#main">{t('skip', lang)}</a>
      <div className="concept-bar" role="note">
        <div className="wrap">
          <span><strong>{lang === 'bn' ? 'ধারণা' : 'Concept'}</strong> · {t('conceptBar', lang)}</span>
          <Link to={`/${lang}/about-this-concept`}>{t('aboutConcept', lang)}</Link>
        </div>
      </div>
      <header className="site-header">
        <div className="wrap bar">
          <Link to={`/${lang}`} className="brand">
            <ConceptMark />
            <span className="brand-name">
              <b>{t('siteName', lang)}</b>
              <span>{t('siteSub', lang)}</span>
            </span>
          </Link>
          <div className="header-actions">
            {!onSearchPage && (
              <button type="button" className="btn-icon" aria-expanded={searchOpen} aria-controls="site-search"
                onClick={() => setSearchOpen((o) => !o)}>
                <IconSearch /> <span className="hide-sm-visual">{t('search', lang)}</span>
              </button>
            )}
            <Link to={switchHref} className="lang-switch" lang={other} hrefLang={other} aria-label={t('switchToLabel', lang)}>
              <b>{t('switchTo', lang)}</b>
            </Link>
            <button ref={menuBtn} type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="mobile-menu"
              onClick={() => setMenuOpen((o) => !o)}>
              {menuOpen ? <IconClose /> : <IconMenu />} <span>{menuOpen ? t('close', lang) : t('menu', lang)}</span>
            </button>
          </div>
        </div>
        <nav className="primary-nav" aria-label={lang === 'bn' ? 'প্রধান' : 'Main'}>
          <div className="wrap">
            <ul>
              {NAV.map((n) => (
                <li key={n.path}><NavLink to={`/${lang}/${n.path}`}>{t(n.key, lang)}</NavLink></li>
              ))}
            </ul>
          </div>
        </nav>
        <AnimatePresence initial={false}>
        {menuOpen && (
          <motion.nav id="mobile-menu" className="mobile-menu" aria-label={lang === 'bn' ? 'প্রধান' : 'Main'}
            {...(reduce ? {} : { initial: { opacity: 0, y: -8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6, transition: { duration: DUR.fast * 0.7 } }, transition: { duration: DUR.fast, ease: EASE_OUT } })}>
            <div className="wrap">
              <ul>
                <li><NavLink to={`/${lang}`} end>{t('home', lang)} <span aria-hidden="true">›</span></NavLink></li>
                {NAV.map((n) => (
                  <li key={n.path}><NavLink to={`/${lang}/${n.path}`}>{t(n.key, lang)} <span aria-hidden="true">›</span></NavLink></li>
                ))}
                <li><NavLink to={`/${lang}/help`}>{t('help', lang)} <span aria-hidden="true">›</span></NavLink></li>
              </ul>
              <p className="help-line"><IconPhone size={16} className="inline-ico" /> {lang === 'bn' ? 'আয়কর তথ্য: ৩৩৩ · ভ্যাট: ১৬৫৫৫' : 'Income tax info: 333 · VAT: 16555'}</p>
            </div>
          </motion.nav>
        )}
        </AnimatePresence>
        {(searchOpen && !onSearchPage) && (
          <div className="search-panel" id="site-search">
            <div className="wrap">
              <SearchForm initial={q} autoFocus onSubmit={(v) => navigate(`/${lang}/search?q=${encodeURIComponent(v)}`)} />
            </div>
          </div>
        )}
      </header>
      <main id="main" ref={mainRef} tabIndex={-1}>
        {/* Route change: a short fade-up of the new page (opacity + 8px). Filters and paging (query changes) do not replay it. */}
        <motion.div key={loc.pathname} {...(reduce ? {} : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.28, ease: EASE_OUT } })}>
          <Outlet />
        </motion.div>
      </main>
      <Footer lang={lang} />
    </>
  );
}

function Footer({ lang }: { lang: Lang }) {
  const bn = lang === 'bn';
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="footer-grid">
          <div>
            <h2>{bn ? 'সাহায্য দরকার?' : 'Need help?'}</h2>
            <ul>
              <li>{bn ? 'আয়কর কন্টাক্ট সেন্টার' : 'Income tax contact centre'}: <a href="tel:333">333</a></li>
              <li>{bn ? 'ভ্যাট অনলাইন কন্টাক্ট সেন্টার' : 'VAT online contact centre'}: <a href="tel:16555">16555</a></li>
              <li>{bn ? 'ই-রিটার্ন হটলাইন' : 'e-Return hotline'}: <a href="tel:09643717171">09643 71 71 71</a></li>
              <li>{bn ? 'বিএসডব্লিউ হেল্পডেস্ক' : 'BSW helpdesk'}: <a href="tel:16139">16139</a></li>
              <li><Link to={`/${lang}/help`}>{bn ? 'সব সাহায্য ও অভিযোগ' : 'All help and complaints'}</Link></li>
            </ul>
          </div>
          <div>
            <h2>{bn ? 'সবচেয়ে বেশি দরকারি' : 'Most used'}</h2>
            <ul>
              <li><Link to={`/${lang}/services/income-tax/e-return`}>{bn ? 'অনলাইনে আয়কর রিটার্ন' : 'File income-tax return online'}</Link></li>
              <li><Link to={`/${lang}/services/income-tax/e-tin`}>{bn ? 'ই-টিআইএন নিবন্ধন' : 'Register for e-TIN'}</Link></li>
              <li><Link to={`/${lang}/services/vat/registration`}>{bn ? 'ভ্যাট নিবন্ধন (বিআইএন)' : 'VAT registration (BIN)'}</Link></li>
              <li><Link to={`/${lang}/services/travel/baggage-rules`}>{bn ? 'ব্যাগেজ রুলস' : 'Baggage rules'}</Link></li>
            </ul>
          </div>
          <div>
            <h2>{bn ? 'এই সাইট' : 'This site'}</h2>
            <ul>
              <li><Link to={`/${lang}/sitemap`}>{t('sitemap', lang)}</Link></li>
              <li><Link to={`/${lang}/route-map`}>{t('routeMap', lang)}</Link></li>
              <li><Link to={`/${lang}/about/policies`}>{bn ? 'গোপনীয়তা ও ব্যবহারের শর্ত' : 'Privacy and terms'}</Link></li>
              <li><Link to={`/${lang}/about-this-concept`}>{t('aboutConcept', lang)}</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <p>{bn
            ? 'এটি একটি স্বাধীন ইউএক্স রিডিজাইন ধারণা, জাতীয় রাজস্ব বোর্ডের অনুমোদিত নয়। নথির লিংক nbr.gov.bd ও অন্যান্য সরকারি উৎসে যায়। তথ্য সংগ্রহ: ৮ ডিসেম্বর ২০২৬।'
            : 'An independent UX redesign concept, not approved by the National Board of Revenue. Document links go to nbr.gov.bd and other official sources. Content captured 8 Dec 2026.'}</p>
        </div>
      </div>
    </footer>
  );
}
