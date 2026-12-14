import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { switchLangPath, t, useLang, type Lang } from '../lib/i18n';
import { CATEGORIES, DOC_TYPES } from '../data';
import { INFO_PAGES } from '../data/institution';
import { ConceptMark, IconChevronDown, IconClose, IconMenu, IconSearch, IconPhone } from './Icons';
import { Palette } from './Palette';
import { useGlide } from './Glide';
import { gsap, prefersReduced } from '../lib/fx';
import skyline from '../assets/art/skyline.webp';
import { DUR, EASE_OUT } from './Motion';

type NavLinkItem = { label: string; to: string };
type NavItem = { id: string; label: string; to: string; match?: string[]; children?: NavLinkItem[] };

/** Primary navigation (Dec 2026 design). Paths are unchanged; three items open a short menu of their sub-pages. */
function useNav(lang: Lang): NavItem[] {
  const bn = lang === 'bn';
  const L = (p: string) => `/${lang}/${p}`;
  return [
    {
      id: 'about', label: t('about', lang), to: L('about'), match: ['about', 'about-this-concept', 'explore'],
      children: [
        { label: bn ? 'এনবিআর সম্পর্কে (সব)' : 'About NBR (overview)', to: L('about') },
        ...INFO_PAGES.filter((p) => p.group === 'about').map((p) => ({ label: p.title[lang], to: L(`about/${p.slug}`) })),
        { label: bn ? 'নাগরিক সনদ' : 'Citizen charter', to: L('about/citizen-charter') },
        { label: bn ? 'তথ্য অধিকার' : 'Right to information', to: L('about/right-to-information') },
        { label: bn ? 'কর্মকর্তাবৃন্দ' : 'Officers', to: L('about/officers') },
        { label: bn ? 'সব বিভাগ' : 'All sections', to: L('explore') },
      ],
    },
    {
      id: 'services', label: t('services', lang), to: L('services'), match: ['services', 'portals', 'tools'],
      children: [
        { label: bn ? 'সব সেবা' : 'All services', to: L('services') },
        ...CATEGORIES.map((c) => ({ label: c.title[lang], to: L(`services/${c.slug}`) })),
        { label: t('portals', lang), to: L('portals') },
      ],
    },
    {
      id: 'laws', label: bn ? 'আইন ও নীতি' : 'Laws & Policies', to: L('documents'), match: ['documents', 'budget', 'publications', 'laws'],
      children: [
        { label: bn ? 'সব আইন, বিধি ও ফরম' : 'All laws, rules and forms', to: L('documents') },
        ...(['act', 'rule', 'sro', 'go', 'paripatra', 'form'] as const).map((k) => ({ label: DOC_TYPES[k][lang], to: L(`documents?type=${k}`) })),
        { label: bn ? 'বাজেট ও ট্যারিফ' : 'Budget and tariff', to: L('budget') },
        { label: bn ? 'প্রকাশনা' : 'Publications', to: L('publications/all') },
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
  const [openDrop, setOpenDrop] = useState<string | null>(null);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const lastPath = useRef(loc.pathname);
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

  const seg = loc.pathname.split('/')[2] ?? '';
  const path = loc.pathname.replace(/^\/(bn|en)\/?/, '');
  const isCurrent = (n: NavItem) => {
    if (n.children) return (n.match ?? []).includes(seg);
    const target = n.to.replace(/^\/(bn|en)\//, '');
    return path === target || (n.id === 'epay' && path.startsWith('services/payments'));
  };
  const hrefFor = (l: Lang) => (l === lang ? loc.pathname + loc.search : switchLangPath(loc.pathname, loc.search, l));
  const langToggle = (
    <div className="lang-toggle" role="group" aria-label={t('switchToLabel', lang)} data-figma="Language toggle">
      {(['bn', 'en'] as Lang[]).map((l) => {
        const on = l === lang;
        return (
          <Link key={l} to={hrefFor(l)} lang={l} hrefLang={l} className={on ? 'on' : undefined} aria-current={on ? 'true' : undefined}
            >
            {on && <motion.span layoutId="lang-thumb" className="lang-thumb" aria-hidden="true" transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 460, damping: 36 }} />}
            <span aria-hidden="true">{l === 'bn' ? 'বাংলা' : 'EN'}</span><span className="visually-hidden">{l === 'bn' ? 'বাংলা' : 'English'}</span>
          </Link>
        );
      })}
    </div>
  );

  return (
    <>
      <a className="skip-link" href="#main">{t('skip', lang)}</a>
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
            {langToggle}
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
                  <li><NavLink to={`/${lang}/explore`}>{bn ? 'সব বিভাগ' : 'All sections'} <span aria-hidden="true">›</span></NavLink></li>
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
            initial={{ clipPath: 'circle(150% at 50% 50%)' }} animate={{ clipPath: 'circle(0% at 50% 50%)' }} transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }} />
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
  const cols: { h: string; links: [string, string][] }[] = [
    { h: bn ? 'এনবিআর সম্পর্কে' : 'About NBR', links: [
      [bn ? 'এনবিআর পরিচিতি' : 'About NBR', 'about'], [bn ? 'কার্যাবলি' : 'Functions', 'about/mandate'],
      [bn ? 'সাংগঠনিক কাঠামো' : 'Organization', 'about/structure'], [bn ? 'নাগরিক সনদ' : 'Service charter', 'about/citizen-charter'], [bn ? 'যোগাযোগ' : 'Contact', 'contact'] ] },
    { h: bn ? 'সরকারি পোর্টাল' : 'Official portals', links: [
      [bn ? 'ই-রিটার্ন' : 'e-Return', 'services/income-tax/e-return'], [bn ? 'টিআইএন নিবন্ধন' : 'TIN registration', 'services/income-tax/e-tin'],
      [bn ? 'ভ্যাট নিবন্ধন' : 'VAT registration', 'services/vat/registration'], [bn ? 'ব্যাগেজ রুলস' : 'Baggage rules', 'services/travel/baggage-rules'], [bn ? 'অনলাইন পেমেন্ট' : 'Online payments', 'services/payments/a-chalan'] ] },
    { h: bn ? 'নীতিমালা' : 'Policies', links: [
      [bn ? 'গোপনীয়তা ও শর্ত' : 'Privacy and terms', 'about/policies'], [bn ? 'তথ্য অধিকার (আরটিআই)' : 'Right to information (RTI)', 'about/right-to-information'],
      [bn ? 'সাইট সম্পর্কে' : 'About this concept', 'about-this-concept'], [bn ? 'সব বিভাগ' : 'All sections', 'explore'], [bn ? 'সাইটম্যাপ' : 'Site map', 'sitemap'] ] },
    { h: bn ? 'যোগাযোগ' : 'Contact', links: [
      [bn ? 'এনবিআর সদর দপ্তর' : 'NBR headquarters', 'contact'], [bn ? 'মাঠ অফিস' : 'Field offices', 'contact#offices'],
      [bn ? 'সাহায্য ও সহায়তা' : 'Help and support', 'help'], [bn ? 'মতামত ও অভিযোগ' : 'Feedback', 'services/help/complaints'] ] },
  ];
  return (
    <footer className="site-footer ft6" data-fc="Site footer">
      <div className="wrap">
        <div className="ft6-grid">
          <div className="ft6-brand">
            <Link to={`/${lang}`} className="ft6-logo">
              <ConceptMark size={56} />
              <span><b>{t('siteName', lang)}</b><small>{bn ? 'বাংলাদেশ — আয়কর, ভ্যাট ও কাস্টমস' : 'Bangladesh — Income Tax, VAT and Customs'}</small></span>
            </Link>
            <p>{bn ? 'জাতীয় রাজস্ব সংগ্রহ ও একটি শক্তিশালী বাংলাদেশের জন্য আয়কর, ভ্যাট ও কাস্টমস পরিচালনা।' : 'Administering income tax, VAT and customs to support national revenue and a stronger Bangladesh.'}</p>
          </div>
          {cols.map((c) => (
            <nav key={c.h} className="ft6-col" aria-label={c.h}>
              <h2>{c.h}</h2>
              <ul>{c.links.map(([label, to]) => (<li key={label}><Link to={L(to)}>{label}</Link></li>))}</ul>
            </nav>
          ))}
        </div>
        <div className="ft6-base">
          <p><strong>{bn ? 'স্বাধীন রিডিজাইন ধারণা — জাতীয় রাজস্ব বোর্ডের সরকারি ওয়েবসাইট নয়।' : 'Independent redesign concept — not an official website of the National Board of Revenue.'}</strong></p>
          <p className="ft6-note">{bn ? 'নথির লিংক nbr.gov.bd ও অন্যান্য সরকারি উৎসে যায়।' : 'Document links go to nbr.gov.bd and other official sources.'}</p>
          <ul className="ft6-legal"><li><Link to={L('route-map')}>{t('routeMap', lang)}</Link></li>
            <li><a href="https://www.facebook.com/nbr.bangladesh" rel="noopener external">Facebook</a></li><li><a href="https://www.youtube.com/@nbr.bangladesh" rel="noopener external">YouTube</a></li></ul>
        </div>
      </div>
      <img className="ft6-sky" src={skyline} alt="" width="1060" height="171" loading="lazy" decoding="async" />
    </footer>
  );
}
