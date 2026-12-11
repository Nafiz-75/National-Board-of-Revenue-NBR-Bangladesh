import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { switchLangPath, t, useLang, type Lang } from '../lib/i18n';
import { CATEGORIES, DOC_TYPES } from '../data';
import { INFO_PAGES } from '../data/institution';
import { ConceptMark, IconChevronDown, IconClose, IconFacebook, IconMenu, IconSearch, IconPhone, IconYoutube } from './Icons';
import { Palette } from './Palette';
import { useGlide } from './Glide';
import { gsap, prefersReduced, usePointerSpotlight } from '../lib/fx';
import { DUR, EASE_OUT } from './Motion';

type NavLinkItem = { label: string; to: string };
type NavItem = { id: string; label: string; to: string; match?: string[]; children?: NavLinkItem[] };

/** Primary navigation (Dec 2026 design). Paths are unchanged; three items open a short menu of their sub-pages. */
function useNav(lang: Lang): NavItem[] {
  const bn = lang === 'bn';
  const L = (p: string) => `/${lang}/${p}`;
  return [
    {
      id: 'about', label: t('about', lang), to: L('about'), match: ['about', 'about-this-concept'],
      children: [
        { label: bn ? 'এনবিআর সম্পর্কে (সব)' : 'About NBR (overview)', to: L('about') },
        ...INFO_PAGES.filter((p) => p.group === 'about').map((p) => ({ label: p.title[lang], to: L(`about/${p.slug}`) })),
        { label: bn ? 'নাগরিক সনদ' : 'Citizen charter', to: L('about/citizen-charter') },
        { label: bn ? 'তথ্য অধিকার' : 'Right to information', to: L('about/right-to-information') },
      ],
    },
    {
      id: 'services', label: t('services', lang), to: L('services'), match: ['services', 'portals'],
      children: [
        { label: bn ? 'সব সেবা' : 'All services', to: L('services') },
        ...CATEGORIES.map((c) => ({ label: c.title[lang], to: L(`services/${c.slug}`) })),
        { label: t('portals', lang), to: L('portals') },
      ],
    },
    {
      id: 'laws', label: bn ? 'আইন ও নীতি' : 'Laws & Policies', to: L('documents'), match: ['documents'],
      children: [
        { label: bn ? 'সব আইন, বিধি ও ফরম' : 'All laws, rules and forms', to: L('documents') },
        ...(['act', 'rule', 'sro', 'go', 'paripatra', 'form'] as const).map((k) => ({ label: DOC_TYPES[k][lang], to: L(`documents?type=${k}`) })),
      ],
    },
    { id: 'ereturn', label: bn ? 'ই-রিটার্ন' : 'e-Return', to: L('services/income-tax/e-return') },
    { id: 'epay', label: bn ? 'ই-পেমেন্ট' : 'e-Payment', to: L('services/payments') },
    { id: 'notices', label: bn ? 'মিডিয়া ও বিজ্ঞপ্তি' : 'Media & Notices', to: L('notices') },
    { id: 'contact', label: bn ? 'যোগাযোগ' : 'Contact', to: L('contact') },
  ];
}

export function Layout() {
  const lang = useLang();
  const loc = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const glide = useGlide();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 250, damping: 40, restDelta: 0.001 });
  const seenPath = useRef(loc.pathname);
  const navigated = useRef(false);
  if (seenPath.current !== loc.pathname) { seenPath.current = loc.pathname; navigated.current = true; }
  usePointerSpotlight();
  const [openDrop, setOpenDrop] = useState<string | null>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const lastPath = useRef(loc.pathname);
  const other: Lang = lang === 'bn' ? 'en' : 'bn';
  const reduce = useReducedMotion();
  const nav = useNav(lang);
  const bn = lang === 'bn';

  // html lang follows the route language (WCAG 3.1.1)
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  // On navigation: close panels, move focus to the new page's h1 so screen readers announce it.
  useEffect(() => {
    setMenuOpen(false);
    setPaletteOpen(false);
    setOpenDrop(null);
    if (lastPath.current === loc.pathname) return; // first render, StrictMode re-run, or a query-only change: leave focus alone
    lastPath.current = loc.pathname;
    if (loc.hash) return;
    const h1 = mainRef.current?.querySelector('h1');
    if (h1) { h1.setAttribute('tabindex', '-1'); (h1 as HTMLElement).focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }, [loc.pathname, loc.search]); // eslint-disable-line react-hooks/exhaustive-deps

  // Every interior page head: the red disc drifts down slower than the page as it scrolls away (GSAP ScrollTrigger, scrubbed).
  useEffect(() => {
    if (prefersReduced()) return;
    const head = mainRef.current?.querySelector<HTMLElement>('.page-head');
    if (!head) return;
    const tween = gsap.to(head, { '--disc-y': '70px', ease: 'none', scrollTrigger: { trigger: head, start: 'top top', end: 'bottom top', scrub: 0.6 } });
    return () => { tween.scrollTrigger?.kill(); tween.kill(); };
  }, [loc.pathname]);

  // Ctrl/⌘ K, or "/" outside a text field, opens the palette. The header condenses after the first screen of scrolling.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable);
      if ((e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.preventDefault(); setPaletteOpen((o) => !o); }
    };
    const onScroll = () => setScrolled(window.scrollY > 140);
    onScroll();
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('scroll', onScroll); };
  }, []);

  // Escape closes the mobile menu (focus back to its button) or an open nav menu (focus back to its trigger).
  useEffect(() => {
    if (!menuOpen && !openDrop) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (menuOpen) { setMenuOpen(false); menuBtn.current?.focus(); }
      if (openDrop) { const id = openDrop; setOpenDrop(null); document.getElementById(`nav-btn-${id}`)?.focus(); }
    };
    const onClick = (e: MouseEvent) => { if (openDrop && navRef.current && !navRef.current.contains(e.target as Node)) setOpenDrop(null); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [menuOpen, openDrop]);

  const switchHref = switchLangPath(loc.pathname, loc.search, other);
  const seg = loc.pathname.split('/')[2] ?? '';
  const path = loc.pathname.replace(/^\/(bn|en)\/?/, '');
  const isCurrent = (n: NavItem) => {
    if (n.children) return (n.match ?? []).includes(seg);
    const target = n.to.replace(/^\/(bn|en)\//, '');
    return path === target || (n.id === 'epay' && path.startsWith('services/payments'));
  };
  const langLink = (cls: string) => (
    <Link to={switchHref} className={cls} lang={other} hrefLang={other} aria-label={t('switchToLabel', lang)}>
      <b>{t('switchTo', lang)}</b>
    </Link>
  );

  return (
    <>
      <a className="skip-link" href="#main">{t('skip', lang)}</a>
      <div className="topbar" role="note" data-fc="Top bar">
        <div className="wrap topbar-inner">
          <p className="topbar-note"><strong>{bn ? 'ধারণা' : 'Concept'}</strong><span aria-hidden="true" className="topbar-sep">|</span><span>{t('conceptBar', lang)}</span></p>
          <div className="topbar-links">
            <Link to={`/${lang}/about-this-concept`}>{t('aboutConcept', lang)}</Link>
            <span aria-hidden="true" className="topbar-sep">|</span>
            <Link to={`/${lang}/help`}>{bn ? 'সাহায্য ও সহায়তা' : 'Help & Support'}</Link>
            <span aria-hidden="true" className="topbar-sep hide-mobile">|</span>
            {langLink('topbar-lang')}
          </div>
        </div>
      </div>
      <header className={`site-header${scrolled ? ' is-scrolled' : ''}`} data-fc="Site header">
        <motion.div className="scroll-progress" aria-hidden="true" style={{ scaleX: progress }} />
        <div className="wrap bar">
          <Link to={`/${lang}`} className="brand">
            <ConceptMark />
            <span className="brand-name">
              <b>{t('siteName', lang)}</b>
              <span>{t('siteSub', lang)}</span>
            </span>
          </Link>
          <div className="header-actions">
            <button type="button" className="btn-icon search-toggle" aria-haspopup="dialog" aria-expanded={paletteOpen}
              onClick={() => setPaletteOpen(true)}>
              <IconSearch /> <span className="search-toggle-label">{t('search', lang)}</span> <kbd aria-hidden="true">Ctrl K</kbd>
            </button>
            {langLink('lang-switch')}
            <button ref={menuBtn} type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="mobile-menu"
              onClick={() => setMenuOpen((o) => !o)}>
              {menuOpen ? <IconClose /> : <IconMenu />} <span>{menuOpen ? t('close', lang) : t('menu', lang)}</span>
            </button>
          </div>
        </div>
        <div className="nav-row">
          <div className="wrap">
            <nav className="primary-nav" aria-label={bn ? 'প্রধান' : 'Main'} ref={navRef}>
              <ul ref={glide.ref}>
                {glide.bar}
                {nav.map((n) => (
                  <li key={n.id} className={n.children ? 'has-menu' : undefined} onPointerEnter={glide.on} onFocus={glide.on} onPointerLeave={glide.off} onBlur={glide.off}>
                    {n.children ? (
                      <>
                        <button type="button" id={`nav-btn-${n.id}`} className={`nav-btn${isCurrent(n) ? ' active' : ''}`} aria-expanded={openDrop === n.id} aria-controls={`nav-menu-${n.id}`}
                          onClick={() => setOpenDrop((o) => (o === n.id ? null : n.id))}>
                          {n.label} <IconChevronDown className="chev" />
                        </button>
                        <AnimatePresence>
                          {openDrop === n.id && (
                            <motion.div id={`nav-menu-${n.id}`} className="nav-menu" data-fc="Nav menu"
                              {...(reduce ? {} : { initial: { opacity: 0, y: -6 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4, transition: { duration: 0.1 } }, transition: { duration: DUR.fast, ease: EASE_OUT } })}>
                              <ul>
                                {n.children.map((c) => <li key={c.to}><Link to={c.to}>{c.label}</Link></li>)}
                              </ul>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <Link to={n.to} className={isCurrent(n) ? 'active' : undefined} aria-current={isCurrent(n) ? 'page' : undefined}>{n.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {menuOpen && (
            <motion.nav id="mobile-menu" className="mobile-menu" aria-label={bn ? 'প্রধান' : 'Main'}
              {...(reduce ? {} : { initial: { opacity: 0, y: -8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -6, transition: { duration: DUR.fast * 0.7 } }, transition: { duration: DUR.fast, ease: EASE_OUT } })}>
              <div className="wrap">
                <ul>
                  <li><NavLink to={`/${lang}`} end>{t('home', lang)} <span aria-hidden="true">›</span></NavLink></li>
                  {nav.map((n) => (
                    <li key={n.id}><NavLink to={n.to} end={!n.children}>{n.label} <span aria-hidden="true">›</span></NavLink></li>
                  ))}
                  <li><NavLink to={`/${lang}/portals`}>{t('portals', lang)} <span aria-hidden="true">›</span></NavLink></li>
                  <li><NavLink to={`/${lang}/help`}>{t('help', lang)} <span aria-hidden="true">›</span></NavLink></li>
                </ul>
                <p className="help-line"><IconPhone size={16} className="inline-ico" /> {bn ? 'আয়কর তথ্য: ৩৩৩ · ভ্যাট: ১৬৫৫৫' : 'Income tax info: 333 · VAT: 16555'}</p>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
      <main id="main" ref={mainRef} tabIndex={-1}>
        {/* Route change: a short fade-up of the new page (opacity + 8px). Filters and paging (query changes) do not replay it. */}
        <motion.div key={loc.pathname} {...(reduce ? {} : { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, ease: EASE_OUT, delay: 0.12 } })}>
          <Outlet />
        </motion.div>
        {!reduce && navigated.current && (
          <motion.div key={`iris-${loc.pathname}`} className="iris" aria-hidden="true"
            initial={{ clipPath: 'circle(150% at 50% 22%)' }} animate={{ clipPath: 'circle(0% at 50% 22%)' }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }} />
        )}
      </main>
      <Palette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <Footer lang={lang} />
    </>
  );
}

function Footer({ lang }: { lang: Lang }) {
  const bn = lang === 'bn';
  const L = (p: string) => `/${lang}/${p}`;
  return (
    <footer className="site-footer" data-fc="Site footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to={`/${lang}`} className="brand on-dark">
              <ConceptMark />
              <span className="brand-name"><b>{t('siteName', lang)}</b><span>{bn ? 'স্বাধীন ইউএক্স রিডিজাইন ধারণা' : 'Independent UX redesign concept'}</span></span>
            </Link>
            <p>{bn
              ? 'আয়কর, ভ্যাট ও কাস্টমসের কাজ খুঁজে পাওয়া সহজ করার একটি প্রস্তাব। প্রতিটি লেনদেন সংশ্লিষ্ট সরকারি সিস্টেমে হয়।'
              : 'A proposal to make income tax, VAT and customs tasks easier to find. Every transaction happens on the official system it names.'}</p>
            <ul className="social" aria-label={bn ? 'এনবিআরের সামাজিক মাধ্যম (nbr.gov.bd থেকে লিংক করা)' : 'NBR on social media (as linked from nbr.gov.bd)'}>
              <li><a href="https://www.facebook.com/nbr.bangladesh" rel="noopener external" aria-label={bn ? 'এনবিআর, ফেসবুক (facebook.com)' : 'NBR on Facebook (facebook.com)'}><IconFacebook /></a></li>
              <li><a href="https://www.youtube.com/@nbr.bangladesh" rel="noopener external" aria-label={bn ? 'এনবিআর, ইউটিউব (youtube.com)' : 'NBR on YouTube (youtube.com)'}><IconYoutube /></a></li>
            </ul>
          </div>
          <div>
            <h2>{bn ? 'দ্রুত লিংক' : 'Quick links'}</h2>
            <ul>
              <li><Link to={L('services/income-tax/e-return')}>{bn ? 'ই-রিটার্ন' : 'e-Return'}</Link></li>
              <li><Link to={L('services/income-tax/e-tin')}>{bn ? 'টিআইএন নিবন্ধন' : 'TIN registration'}</Link></li>
              <li><Link to={L('services/vat/registration')}>{bn ? 'ভ্যাট নিবন্ধন (বিআইএন)' : 'VAT registration (BIN)'}</Link></li>
              <li><Link to={L('services/travel/baggage-rules')}>{bn ? 'ব্যাগেজ রুলস' : 'Baggage rules'}</Link></li>
              <li><Link to={L('portals')}>{t('portals', lang)}</Link></li>
            </ul>
          </div>
          <div>
            <h2>{t('about', lang)}</h2>
            <ul>
              <li><Link to={L('about/mandate')}>{bn ? 'কার্যাবলি' : 'What NBR does'}</Link></li>
              <li><Link to={L('about/structure')}>{bn ? 'সাংগঠনিক কাঠামো' : 'Organisation'}</Link></li>
              <li><Link to={L('contact')}>{bn ? 'মাঠ অফিস' : 'Field offices'}</Link></li>
              <li><Link to={L('about/citizen-charter')}>{bn ? 'নাগরিক সনদ' : 'Citizen charter'}</Link></li>
            </ul>
          </div>
          <div>
            <h2>{bn ? 'সহায়তা' : 'Support'}</h2>
            <ul>
              <li><Link to={L('help')}>{bn ? 'সাহায্য' : 'Help'}</Link></li>
              <li>{bn ? 'আয়কর' : 'Income tax'}: <a href="tel:333">333</a></li>
              <li>{bn ? 'ভ্যাট' : 'VAT'}: <a href="tel:16555">16555</a> · BSW: <a href="tel:16139">16139</a></li>
              <li><Link to={L('services/help/complaints')}>{bn ? 'অভিযোগ (জিআরএস)' : 'Complaints (GRS)'}</Link></li>
            </ul>
          </div>
        </div>
        <div className="footer-base">
          <p>{bn
            ? 'স্বাধীন ইউএক্স রিডিজাইন ধারণা, জাতীয় রাজস্ব বোর্ডের অনুমোদিত নয়। নথির লিংক nbr.gov.bd ও অন্যান্য সরকারি উৎসে যায়। তথ্য সংগ্রহ: ৮ ডিসেম্বর ২০২৬।'
            : 'Independent UX redesign concept, not approved by the National Board of Revenue. Document links go to nbr.gov.bd and other official sources. Content captured 8 Dec 2026.'}</p>
          <ul className="footer-legal">
            <li><Link to={L('about-this-concept')}>{t('aboutConcept', lang)}</Link></li>
            <li><Link to={L('about/policies')}>{bn ? 'গোপনীয়তা ও শর্ত' : 'Privacy and terms'}</Link></li>
            <li><Link to={L('sitemap')}>{t('sitemap', lang)}</Link></li>
            <li><Link to={L('route-map')}>{t('routeMap', lang)}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
