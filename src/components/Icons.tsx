// Small inline SVG icon set (decorative; always paired with visible text).
type P = { className?: string; size?: number };
const base = (size = 20) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, focusable: false });

export const IconSearch = ({ size, className }: P) => (<svg {...base(size)} className={className}><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>);
export const IconMenu = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M4 7h16M4 12h16M4 17h16" /></svg>);
export const IconClose = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M6 6l12 12M18 6 6 18" /></svg>);
export const IconExternal = ({ size = 14, className = 'ext-mark' }: P) => (<svg {...base(size)} className={className}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>);
export const IconDoc = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h6" /></svg>);
export const IconArrow = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const IconBack = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>);
export const IconPhone = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>);
export const IconGlobe = ({ size, className }: P) => (<svg {...base(size)} className={className}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>);
export const IconAlert = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M12 3 2 20h20z" /><path d="M12 10v4M12 17v.5" /></svg>);
export const IconCheck = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="m5 12 5 5L20 7" /></svg>);
export const IconFilter = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M4 5h16l-6 7v6l-4 2v-8z" /></svg>);

/** Simplified seal placeholder: a green disc with a red circle (flag motif) — not the official NBR logo. */
export const ConceptMark = ({ size = 40 }: P) => (
  <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false" className="brand-mark">
    <circle cx="20" cy="20" r="19" fill="#006A4E" />
    <circle cx="20" cy="20" r="15.5" fill="none" stroke="#F4F8F6" strokeWidth="1.5" />
    <circle cx="18.5" cy="20" r="7.5" fill="#E0243B" />
  </svg>
);

// Task icons (same 24px grid, 1.8 stroke, round caps)
export const IconReturn = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="m9 14 2 2 4-4" /></svg>);
export const IconIdCard = ({ size, className }: P) => (<svg {...base(size)} className={className}><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="11" r="2" /><path d="M6 16c.6-1.4 1.7-2 3-2s2.4.6 3 2M15 10h3M15 13h3" /></svg>);
export const IconShop = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M4 9h16l-1.5-5h-13z" /><path d="M5 9v11h14V9" /><path d="M9 20v-6h6v6" /><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9" /></svg>);
export const IconWallet = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M4 7a2 2 0 0 1 2-2h11v4" /><rect x="4" y="7" width="16" height="12" rx="2" /><path d="M16 13h2" /></svg>);
export const IconBag = ({ size, className }: P) => (<svg {...base(size)} className={className}><rect x="5" y="7" width="14" height="13" rx="2" /><path d="M9 7V4h6v3M9 11v5M15 11v5" /></svg>);
export const IconShip = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M3 15h18l-2.5 4.5h-13z" /><rect x="6" y="9" width="5" height="6" /><rect x="11" y="9" width="5" height="6" /><rect x="8.5" y="4" width="5" height="5" /></svg>);

export const IconChevronDown = ({ size = 16, className }: P) => (<svg {...base(size)} className={className}><path d="m6 9 6 6 6-6" /></svg>);
export const IconChevronRight = ({ size = 18, className }: P) => (<svg {...base(size)} className={className}><path d="m9 6 6 6-6 6" /></svg>);
export const IconDownload = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></svg>);
export const IconPercent = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M19 5 5 19" /><circle cx="7" cy="7" r="2.5" /><circle cx="17" cy="17" r="2.5" /></svg>);
export const IconChart = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M5 20V12M10 20V7M15 20v-9M20 20V4" /></svg>);
export const IconHelp = ({ size, className }: P) => (<svg {...base(size)} className={className}><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01" /></svg>);
// Brand glyphs for NBR's own social pages (linked from nbr.gov.bd). Filled, 24px grid.
export const IconFacebook = ({ size = 18, className }: P) => (<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}><path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.4V21z" /></svg>);
export const IconYoutube = ({ size = 18, className }: P) => (<svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}><path fill="currentColor" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8M10 15V9l5.2 3z" /></svg>);
