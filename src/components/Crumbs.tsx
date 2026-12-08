import { Link } from 'react-router-dom';
import { t, useLang } from '../lib/i18n';

export type Crumb = { label: string; to?: string; lang?: string };

export function Crumbs({ items }: { items: Crumb[] }) {
  const lang = useLang();
  const all: Crumb[] = [{ label: t('home', lang), to: `/${lang}` }, ...items];
  return (
    <nav className="crumbs wrap" aria-label={lang === 'bn' ? 'আপনি এখানে আছেন' : 'You are here'}>
      <ol>
        {all.map((c, i) => (
          <li key={i} lang={c.lang}>
            {c.to && i < all.length - 1 ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}
