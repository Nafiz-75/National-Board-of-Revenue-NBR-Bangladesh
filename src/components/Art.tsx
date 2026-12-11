import type { ReactElement } from 'react';

/**
 * Line illustration for "Help by phone", drawn to match the engraved task artwork: green hatching, one red accent (the cord),
 * a white highlight. Decorative only.
 */
export function PhoneArt({ className }: { className?: string }) {
  const holes: ReactElement[] = [];
  for (let i = 0; i < 10; i++) {
    const t = (-60 + i * 30) * (Math.PI / 180) + Math.PI * 0.12;
    holes.push(<ellipse key={i} cx={100 + Math.cos(t) * 31} cy={96 + Math.sin(t) * 22} rx="4.6" ry="3.4" fill="#0E4B35" />);
  }
  const hatch: ReactElement[] = [];
  for (let i = 0; i < 14; i++) hatch.push(<line key={i} x1={40 + i * 9} y1={128} x2={36 + i * 9} y2={142} />);
  return (
    <svg className={className} viewBox="0 0 200 150" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="ph-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A9673" /><stop offset="1" stopColor="#0F5038" /></linearGradient>
        <linearGradient id="ph-h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4BA582" /><stop offset="1" stopColor="#14583F" /></linearGradient>
      </defs>
      <path d="M28 136c-12-2-20-10-18-20 2-9 12-12 18-7 6 5 2 15-6 15-9 0-12-10-5-15" fill="none" stroke="#D9213B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M30 70c-14 2-22 12-20 24" fill="none" stroke="#D9213B" strokeWidth="3.2" strokeLinecap="round" strokeDasharray="0.1 6.5" />
      <path d="M34 142c-5 0-7-3-6-7l12-32c3-8 10-13 19-13h90c9 0 16 5 19 13l12 32c1 4-1 7-6 7z" fill="url(#ph-b)" stroke="#093A28" strokeWidth="2.4" strokeLinejoin="round" />
      <g stroke="#CFE9DB" strokeWidth="1.1" opacity=".5" strokeLinecap="round">{hatch}</g>
      <ellipse cx="100" cy="96" rx="52" ry="31" fill="#EAF7ED" stroke="#093A28" strokeWidth="2.2" />
      <ellipse cx="100" cy="96" rx="44" ry="26" fill="none" stroke="#093A28" strokeWidth="1" strokeDasharray="2 3" opacity=".6" />
      {holes}
      <ellipse cx="100" cy="96" rx="15" ry="9.5" fill="#2F8461" stroke="#093A28" strokeWidth="1.6" />
      <ellipse cx="100" cy="96" rx="5" ry="3" fill="#EAF7ED" />
      <path d="M62 78c9-8 22-12 38-12" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity=".75" />
      <path d="M52 62l6 10M148 62l-6 10" stroke="#093A28" strokeWidth="6" strokeLinecap="round" />
      <path d="M26 40c0-8 7-13 15-13 5 0 8 2 11 6 12 6 28 8 48 8s36-2 48-8c3-4 6-6 11-6 8 0 15 5 15 13 0 9-6 14-13 14-5 0-9-3-9-8 0-1 0-2 1-3-14 5-31 7-53 7s-39-2-53-7c1 1 1 2 1 3 0 5-4 8-9 8-7 0-13-5-13-14z" fill="url(#ph-h)" stroke="#093A28" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M62 37c12 4 24 5 38 5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}
