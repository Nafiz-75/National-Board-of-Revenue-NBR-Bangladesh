import { useEffect, useId, useState } from 'react';
import { t, useLang } from '../lib/i18n';
import { IconSearch } from './Icons';

export function SearchForm({ initial = '', onSubmit, autoFocus, big }: { initial?: string; onSubmit: (q: string) => void; autoFocus?: boolean; big?: boolean }) {
  const lang = useLang();
  const id = useId();
  const [v, setV] = useState(initial);
  useEffect(() => setV(initial), [initial]);
  return (
    <form role="search" data-fc="Search form" className={`search-form${big ? ' big' : ''}`} onSubmit={(e) => { e.preventDefault(); if (v.trim()) onSubmit(v.trim()); }}>
      <label htmlFor={id} className="visually-hidden">{t('searchLabel', lang)}</label>
      <span className="search-field">
        <IconSearch className="search-ico" />
        <input id={id} type="search" name="q" value={v} onChange={(e) => setV(e.target.value)} placeholder={t('searchPlaceholder', lang)}
          autoFocus={autoFocus} autoComplete="off" enterKeyHint="search" />
      </span>
      <button type="submit"><IconSearch /> <span>{t('search', lang)}</span></button>
    </form>
  );
}
