import { useState } from 'react';
import { serviceArt } from '../data/art';
import boxIncome from '../assets/art/box-income-tax.webp';
import boxVat from '../assets/art/box-vat.webp';
import boxCustoms from '../assets/art/box-customs.webp';
import boxTravel from '../assets/art/box-travel.webp';
import boxPayments from '../assets/art/box-payments.webp';
import boxHelp from '../assets/art/box-help.webp';
import { Link, useParams } from 'react-router-dom';
import { CATEGORIES, DOCUMENTS, SERVICES, norm } from '../data';
import { DocRow } from '../components/Rows';
import { category, findService, portal, servicesIn } from '../data/services';
import { Crumbs } from '../components/Crumbs';
import { Ext, HandoffButton, hostOf } from '../components/Ext';
import { num, t, useLang } from '../lib/i18n';
import { usePageTitle } from '../lib/meta';
import { NotFound } from './NotFound';
import { IconArrow, IconCheck, IconPhone, IconSearch } from '../components/Icons';
import { hostCheck } from '../components/HostStatus';
import { HeroArt } from '../components/HeroArt';

const BOX: Record<string, string> = { 'income-tax': boxIncome, vat: boxVat, customs: boxCustoms, travel: boxTravel, payments: boxPayments, help: boxHelp };

export function ServicesIndex() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [q, setQ] = useState('');
  usePageTitle(t('services', lang));
  const nq = norm(q);
  const cards = CATEGORIES.map((c) => {
    const all = servicesIn(c.slug);
    const list = nq ? all.filter((s) => norm(`${s.title.bn ?? ''} ${s.title.en ?? ''}`).includes(nq)) : all;
    return { c, list };
  }).filter((x) => x.list.length);
  return (
    <>
      <Crumbs items={[{ label: t('services', lang) }]} />
      <div className="wrap">
        <header className="page-head has-art compact">
          <div className="ph-text">
            <h1>{bn ? 'সব সেবা' : 'All services'}</h1>
            <p className="lede">{bn
              ? `${num(SERVICES.length, lang)}টি সেবা, কাজ অনুযায়ী সাজানো। কী লাগবে এবং কোন সরকারি সিস্টেমে যেতে হবে, দেখে নিন।`
              : `${SERVICES.length} services, organised by task. See what you need and which official system to use.`}</p>
          </div>
          <HeroArt k="services" />
        </header>
        <div className="dir-head">
          <h2>{bn ? 'সেবা ব্রাউজ করুন' : 'Browse services'}<span className="dir-count">{num(SERVICES.length, lang)} {bn ? 'টি সেবা' : 'services'}</span></h2>
          <div className="dir-search">
            <IconSearch size={20} />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={bn ? `${num(SERVICES.length, lang)}টি সেবায় খুঁজুন` : `Search all ${SERVICES.length} services`}
              placeholder={bn ? `${num(SERVICES.length, lang)}টি সেবায় খুঁজুন` : `Search all ${SERVICES.length} services`} />
          </div>
        </div>
        {cards.length === 0 && <p className="meta-note" role="status">{bn ? 'কোনো সেবা মেলেনি।' : 'No service matches.'}</p>}
        <ul className="dir-cards">
          {cards.map(({ c, list }) => (
            <li key={c.slug} className="dir-card">
              <div className="dir-card-head">
                <h3 id={`c-${c.slug}`}><Link to={`/${lang}/services/${c.slug}`}>{c.title[lang]}</Link></h3>
                {BOX[c.slug] && <img src={BOX[c.slug]} alt="" width="120" height="96" decoding="async" loading="lazy" />}
              </div>
              <p className="dir-who">{c.who[lang]}</p>
              <ul className="dir-links" aria-labelledby={`c-${c.slug}`}>
                {list.map((s) => (
                  <li key={s.slug}><Link to={`/${lang}/services/${c.slug}/${s.slug}`}><span>{s.title[lang] ?? s.title.bn}</span><IconArrow size={18} /></Link></li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export function CategoryPage() {
  const lang = useLang();
  const bn = lang === 'bn';
  const { cat } = useParams();
  const c = category(cat);
  usePageTitle(c ? c.title[lang] : '');
  if (!c) return <NotFound />;
  const list = servicesIn(c.slug);
  return (
    <>
      <Crumbs items={[{ label: t('services', lang), to: `/${lang}/services` }, { label: c.title[lang] }]} />
      <div className="wrap">
        <header className="page-head has-art">
          <div className="ph-text">
            <h1>{c.title[lang]}</h1>
            <p className="lede">{c.intro[lang]}</p>
          </div>
          <HeroArt k={c.slug} />
        </header>
        <section className="svc-section" aria-labelledby="svc-h">
          <h2 id="svc-h">{bn ? `${c.title.bn} সংক্রান্ত সেবা` : `${c.title.en} services`}</h2>
          <ul className="svc-cards">
            {list.map((s, n) => {
              const p = portal(s.portalId);
              return (
                <li key={s.slug} className="svc-card">
                  <h3><Link to={`/${lang}/services/${c.slug}/${s.slug}`}>{s.title[lang] ?? s.title.bn}</Link></h3>
                  <p>{s.summary[lang] ?? s.summary.bn}</p>
                  {p && <p className="svc-where">{bn ? 'যেখানে করবেন:' : 'Where you do it:'} <span className="domain">{hostOf(p.url)}</span></p>}
                  <Link className={`btn svc-btn${n === 0 ? ' red' : ' outline'}`} to={`/${lang}/services/${c.slug}/${s.slug}`}>
                    {bn ? 'গাইড দেখুন' : 'View guide'} <IconArrow size={16} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </>
  );
}
const VER_TEXT = {
  'official-faq': { bn: 'এনবিআরের প্রশ্নোত্তর (এফএকিউ) পাতা থেকে যাচাই করা', en: 'Checked against NBR’s FAQ pages' },
  'official-portal': { bn: 'সরকারি পোর্টালের নিজস্ব পাতা থেকে যাচাই করা', en: 'Checked against the official portal’s own page' },
  'menu-label': { bn: 'শুধু এনবিআর মেনুর নাম ও লিংক যাচাই করা; বিস্তারিত পোর্টালে দেখুন', en: 'Only the NBR menu label and link were checked; see the portal for details' },
} as const;

export function ServicePage() {
  const lang = useLang();
  const bn = lang === 'bn';
  const { cat, slug } = useParams();
  const s = findService(cat, slug);
  const c = category(cat);
  usePageTitle(s ? (s.title[lang] ?? s.title.bn) : '');
  if (!s || !c) return <NotFound />;
  const p = portal(s.portalId);
  const L = (x?: { bn: string; en?: string }) => (x ? (x[lang] ?? x.bn) : '');

  const action = p && (
    <div className="handoff" aria-labelledby="handoff-h">
      <h2 id="handoff-h" className="visually-hidden">{bn ? 'শুরু করুন' : 'Start'}</h2>
      {s.before && s.before.length > 0 && (
        <p className="handoff-pre">
          {bn ? `শুরুর আগে ${num(s.before.length, lang)}টি জিনিস লাগবে — ` : `You will need ${s.before.length} ${s.before.length === 1 ? 'thing' : 'things'} before you start — `}
          <a href="#before-h">{bn ? 'তালিকা দেখুন' : 'see the list'}</a>
        </p>
      )}
      <HandoffButton href={p.url}>{L(s.actionLabel) || L(p.name)}</HandoffButton>
      <p className="handoff-note">
        {bn ? 'খুলবে:' : 'Opens:'} <span className="domain">{hostOf(p.url)}</span> — {L(p.name)}.{' '}
        {bn ? 'এটি একটি আলাদা সরকারি সিস্টেম; সেখানে পাসওয়ার্ড বা ওটিপি দেবেন, এখানে নয়।' : 'It is a separate official system; enter passwords or OTPs there, never here.'}
      </p>
      {(() => {
        const c = hostCheck(p.url);
        if (!c || c.state === 'ok' || c.state === 'cert-chain') return null;
        return <p className="handoff-note warn-text">{bn
          ? `৮ ডিসেম্বর ২০২৬-এ আমাদের পরীক্ষায় এই ঠিকানা ${c.state === 'http' ? `সার্ভার ত্রুটি (HTTP ${c.status}) দিয়েছে` : c.state === 'dns' ? 'খুঁজে পাওয়া যায়নি' : 'সাড়া দেয়নি'}। না খুললে পরে চেষ্টা করুন বা হেল্পলাইনে ফোন করুন।`
          : `When we checked on 8 Dec 2026 this address ${c.state === 'http' ? `returned a server error (HTTP ${c.status})` : c.state === 'dns' ? 'could not be found' : 'did not respond'}. If it does not open, try later or call the helpline.`}</p>;
      })()}
    </div>
  );

  return (
    <>
      <Crumbs items={[{ label: t('services', lang), to: `/${lang}/services` }, { label: c.title[lang], to: `/${lang}/services/${c.slug}` }, { label: L(s.title) }]} />
      <div className="wrap">
        <header className="page-head service-head has-art">
          <div className="ph-text">
            <p className="kicker">{c.title[lang]}</p>
            <h1>{L(s.title)}</h1>
            <p className="lede">{L(s.summary)}</p>
          </div>
          <HeroArt k={c.slug} />
        </header>
        <div className="layout-split">
          <article className="service-main">
            {/* Mobile and desktop: the next action comes right after the purpose. Prerequisites sit directly under it. */}
            {action}
            {s.documents && (() => {
              const spec = s.documents;
              const inc = new RegExp(spec.include, 'i'); const exc = spec.exclude ? new RegExp(spec.exclude, 'i') : null;
              const all = DOCUMENTS.filter((d) => d.type === spec.type);
              const text = (d: (typeof all)[number]) => `${d.title.bn ?? ''} ${d.title.en ?? ''}`;
              const main = all.filter((d) => inc.test(text(d)) && !(exc && exc.test(text(d))));
              const other = all.filter((d) => !main.includes(d));
              return (
                <section aria-labelledby="docs-h" className="service-docs">
                  <h2 id="docs-h">{L(spec.title)}</h2>
                  <ul className="register">{main.slice(0, spec.limit ?? 5).map((d) => <DocRow key={d.id} d={d} />)}</ul>
                  <p><Link to={`/${lang}/documents?type=${spec.type}&q=${encodeURIComponent(bn ? 'ব্যাগেজ' : 'baggage')}`}>
                    {bn ? `সব যাত্রী ব্যাগেজ বিধি ও সংশোধনী (${num(main.length, lang)}টি)` : `All passenger baggage rules and amendments (${main.length})`}</Link></p>
                  {spec.otherTitle && other.length > 0 && (
                    <details className="other-docs">
                      <summary>{L(spec.otherTitle)} ({num(other.length, lang)})</summary>
                      <ul className="register">{other.map((d) => <DocRow key={d.id} d={d} />)}</ul>
                    </details>
                  )}
                </section>
              );
            })()}
            {s.before && s.before.length > 0 && (
              <section aria-labelledby="before-h" className="before">
                <h2 id="before-h">{bn ? 'শুরু করার আগে যা লাগবে' : 'What you need before you start'}</h2>
                <div className={`before-panel${serviceArt(`${s.category}/${s.slug}`) ? ' has-art' : ''}`}>
                  <ul className="checklist">
                    {s.before.map((b, i) => <li key={i}><IconCheck size={18} /> <span>{L(b)}</span></li>)}
                  </ul>
                  {serviceArt(`${s.category}/${s.slug}`) && <img className="before-art" src={serviceArt(`${s.category}/${s.slug}`)} alt="" width="384" height="384" loading="lazy" decoding="async" />}
                </div>
              </section>
            )}
            {s.steps && (
              <section aria-labelledby="steps-h">
                <h2 id="steps-h">{bn ? 'ধাপগুলো' : 'Steps'}</h2>
                <ol className="steps">
                  {s.steps.map((st, i) => <li key={i}><span>{L(st.title)}</span>{st.body && <p>{L(st.body)}</p>}</li>)}
                </ol>
              </section>
            )}
            {!s.before && p && (
              <div className="plain-note"><p>{bn
                ? 'কী কী কাগজ বা তথ্য লাগবে, তা এনবিআরের ওয়েবসাইটে আমরা খুঁজে পাইনি। পোর্টালে দেখুন অথবা নিচের হেল্পলাইনে ফোন করুন।'
                : 'We could not find on NBR’s website which documents or details you need. Check on the portal, or call the helpline below.'}</p></div>
            )}
          </article>
          <aside className="service-side" aria-label={bn ? 'সম্পর্কিত তথ্য' : 'Related information'}>
            {s.help && (
              <section className="side-box">
                <h2><IconPhone size={18} /> {bn ? 'সাহায্য' : 'Help'}</h2>
                <ul>{s.help.map((h, i) => <li key={i}>{L(h)}</li>)}</ul>
              </section>
            )}
            {s.related && (
              <section className="side-box">
                <h2>{bn ? 'সম্পর্কিত' : 'Related'}</h2>
                <ul>{s.related.map((r, i) => <li key={i}><Link to={`/${lang}/${r.to}`}>{L(r.label)}</Link></li>)}</ul>
              </section>
            )}
            <section className="side-box source-box">
              <h2>{bn ? 'তথ্যের উৎস' : 'Where this comes from'}</h2>
              <p className="small">{VER_TEXT[s.verification][lang]}.</p>
              <ul>{s.sources.map((src) => <li key={src.url}><Ext href={src.url} showDomain={false}>{src.label}</Ext></li>)}</ul>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
