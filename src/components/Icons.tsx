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
    <rect x="1" y="1" width="38" height="38" rx="6" fill="#006A4E" />
    <circle cx="18" cy="20" r="8.5" fill="#C8102E" />
    <path d="M6 33h28" stroke="#FBFAF5" strokeWidth="2" />
  </svg>
);

// Task icons (same 24px grid, 1.8 stroke, round caps)
export const IconReturn = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /><path d="m9 14 2 2 4-4" /></svg>);
export const IconIdCard = ({ size, className }: P) => (<svg {...base(size)} className={className}><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="11" r="2" /><path d="M6 16c.6-1.4 1.7-2 3-2s2.4.6 3 2M15 10h3M15 13h3" /></svg>);
export const IconShop = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M4 9h16l-1.5-5h-13z" /><path d="M5 9v11h14V9" /><path d="M9 20v-6h6v6" /><path d="M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9" /></svg>);
export const IconWallet = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M4 7a2 2 0 0 1 2-2h11v4" /><rect x="4" y="7" width="16" height="12" rx="2" /><path d="M16 13h2" /></svg>);
export const IconBag = ({ size, className }: P) => (<svg {...base(size)} className={className}><rect x="5" y="7" width="14" height="13" rx="2" /><path d="M9 7V4h6v3M9 11v5M15 11v5" /></svg>);
export const IconShip = ({ size, className }: P) => (<svg {...base(size)} className={className}><path d="M3 15h18l-2.5 4.5h-13z" /><rect x="6" y="9" width="5" height="6" /><rect x="11" y="9" width="5" height="6" /><rect x="8.5" y="4" width="5" height="5" /></svg>);
