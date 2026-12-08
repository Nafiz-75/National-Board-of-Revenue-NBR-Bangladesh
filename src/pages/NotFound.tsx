import { Link, Navigate, useLocation } from 'react-router-dom';
import { useLang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { SearchForm } from '../components/SearchForm';
import { useNavigate } from 'react-router-dom';
import { legacyTarget } from '../data/routeMap';

export function NotFound({ kind }: { kind?: 'document' | 'notice' }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const navigate = useNavigate();
  usePageTitle(bn ? 'পাতা পাওয়া যায়নি' : 'Page not found');
  return (
    <div className="wrap not-found">
      <header className="page-head">
        <p className="kicker">404</p>
        <h1>{kind === 'document' ? (bn ? 'এই নথিটি পাওয়া যায়নি' : 'We could not find this document')
          : kind === 'notice' ? (bn ? 'এই বিজ্ঞপ্তিটি পাওয়া যায়নি' : 'We could not find this notice')
          : (bn ? 'এই পাতাটি পাওয়া যায়নি' : 'We could not find this page')}</h1>
        <p className="lede">{bn ? 'লিংকটি পুরোনো বা ভুল হতে পারে। যা খুঁজছিলেন তা লিখে খুঁজুন:' : 'The link may be old or mistyped. Search for what you were looking for:'}</p>
      </header>
      <SearchForm onSubmit={(v) => navigate(`/${lang}/search?q=${encodeURIComponent(v)}`)} />
      <ul className="nf-links">
        <li><Link to={`/${lang}`}>{bn ? 'প্রথম পাতা' : 'Home'}</Link></li>
        <li><Link to={`/${lang}/services`}>{bn ? 'সব সেবা' : 'All services'}</Link></li>
        <li><Link to={`/${lang}/documents`}>{bn ? 'আইন, বিধি ও ফরম' : 'Laws, rules and forms'}</Link></li>
        <li><Link to={`/${lang}/route-map`}>{bn ? 'পুরোনো এনবিআর লিংক থেকে এসেছেন? লিংক ম্যাপ দেখুন' : 'Came from an old NBR link? See the link map'}</Link></li>
      </ul>
    </div>
  );
}

/** Catch-all: send old nbr.gov.bd-style paths (/regulations/sros/vat-sros/eng) to their new home; otherwise 404. */
export function CatchAll() {
  const { pathname } = useLocation();
  const target = legacyTarget(pathname);
  if (target) return <Navigate replace to={`/${target.lang}/${target.to}`} />;
  return <NotFound />;
}
