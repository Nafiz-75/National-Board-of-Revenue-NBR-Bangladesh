import { Link } from 'react-router-dom';
import { PHOTOS, type PhotoId } from '../data/photos';
import { useLang } from '../lib/i18n';

/** A real, credited photograph. The credit is always visible; full source links are on the concept page. */
export function Photo({ id, sizes, className, priority, credit = 'overlay' }: {
  id: PhotoId; sizes: string; className?: string; priority?: boolean; credit?: 'overlay' | 'below' | 'none';
}) {
  const lang = useLang();
  const p = PHOTOS[id];
  return (
    <figure className={`photo ${className ?? ''} credit-${credit}`}>
      <img src={p.src} srcSet={p.srcSet} sizes={sizes} width={p.width} height={p.height} alt={p.alt[lang]}
        loading={priority ? 'eager' : 'lazy'} decoding="async" {...(priority ? { fetchPriority: 'high' as const } : {})} />
      {credit !== 'none' && <PhotoCredit id={id} />}
    </figure>
  );
}

export function PhotoCredit({ id }: { id: PhotoId }) {
  const lang = useLang();
  const p = PHOTOS[id];
  return (
    <figcaption className="photo-credit">
      {p.place[lang]} · {lang === 'bn' ? 'ছবি' : 'Photo'}: <span lang="en">{p.author}</span>, {p.license}{' '}
      <Link to={`/${lang}/about-this-concept#photo-credits`}>{lang === 'bn' ? 'উৎস' : 'source'}</Link>
    </figcaption>
  );
}
