import { Link, useLocation } from 'react-router-dom';
import { num, t, useLang } from '../lib/i18n';

/** Pagination that keeps every other query parameter (filters, search) in the URL. */
export function Pager({ page, pages, total }: { page: number; pages: number; total: number }) {
  const lang = useLang();
  const { pathname, search } = useLocation();
  if (pages <= 1) return null;
  const href = (p: number) => {
    const q = new URLSearchParams(search);
    if (p <= 1) q.delete('page'); else q.set('page', String(p));
    const s = q.toString();
    return pathname + (s ? `?${s}` : '');
  };
  const windowed: (number | '…')[] = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) windowed.push(p);
    else if (windowed[windowed.length - 1] !== '…') windowed.push('…');
  }
  return (
    <nav className="pager" aria-label={lang === 'bn' ? 'পৃষ্ঠা নির্বাচন' : 'Pagination'}>
      <p className="result-count">
        {t('page', lang)} {num(page, lang)} / {num(pages, lang)} · {num(total, lang)} {t('results', lang)}
      </p>
      <ul>
        {page > 1 && <li><Link to={href(page - 1)} rel="prev">← {t('prev', lang)}</Link></li>}
        {windowed.map((p, i) => (
          <li key={i}>
            {p === '…' ? <span aria-hidden="true">…</span>
              : p === page ? <span className="cur" aria-current="page">{num(p, lang)}</span>
              : <Link to={href(p)} aria-label={`${t('page', lang)} ${num(p, lang)}`}>{num(p, lang)}</Link>}
          </li>
        ))}
        {page < pages && <li><Link to={href(page + 1)} rel="next">{t('next', lang)} →</Link></li>}
      </ul>
    </nav>
  );
}
