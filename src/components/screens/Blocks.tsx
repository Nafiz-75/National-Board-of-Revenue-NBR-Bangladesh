import { useState } from 'react';
import { Link } from 'react-router-dom';
import { norm } from '../../data';
import { detectLang, fmtDate, num, t, useLang } from '../../lib/i18n';
import { Ext } from '../Ext';
import { IconArrow, IconDoc, IconExternal, IconSearch } from '../Icons';
import { DataTable, Register } from './Listing';
import { OutLink } from './Shell';
import media from '../../assets/art/hero-media.webp';
import type { Block, FaqGroup, LinkItem } from './types';

const Text = ({ children }: { children: string }) => <span lang={detectLang(children)}>{children}</span>;
const item = (x: LinkItem) => (x.h ? <OutLink href={x.h} text={x.t} /> : <Text>{x.t}</Text>);

/** Nested list of links: each level is indented under its parent. */
function Nested({ items }: { items: LinkItem[] }) {
  return (
    <ul>
      {items.map((x, i) => (
        <li key={i}>
          {item(x)}
          {x.sub && <Nested items={x.sub} />}
        </li>
      ))}
    </ul>
  );
}

function Links({ items, tiles }: { items: LinkItem[]; tiles?: boolean }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const [q, setQ] = useState('');
  if (items.some((x) => x.sub)) {
    return (
      <div className="ol-groups two">
        {items.map((g, i) => (
          <section key={i} className="ol-group sc-nested">
            <h3 lang={detectLang(g.t)}>{g.t}</h3>
            {g.sub ? <Nested items={g.sub} /> : <ul><li>{item(g)}</li></ul>}
          </section>
        ))}
      </div>
    );
  }
  if (tiles) return <div className="ol-tiles">{items.map((x, i) => <div key={i} className="ol-tile">{item(x)}</div>)}</div>;
  const shown = q ? items.filter((x) => norm(x.t).includes(norm(q))) : items;
  return (
    <>
      {items.length > 20 && (
        <form className="sc-find" role="search" onSubmit={(e) => e.preventDefault()}>
          <span className="find-input"><IconSearch size={18} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={bn ? 'নাম দিয়ে খুঁজুন' : 'Search by name'} aria-label={bn ? 'নাম দিয়ে খুঁজুন' : 'Search by name'} /></span>
        </form>
      )}
      {shown.length ? <ul className="ol-list">{shown.map((x, i) => <li key={i}>{item(x)}</li>)}</ul>
        : <div className="empty" role="status"><h2>{bn ? 'কিছু পাওয়া যায়নি' : 'No matches'}</h2></div>}
    </>
  );
}

function Groups({ groups, compact }: { groups: { title: string; items: LinkItem[] }[]; compact?: boolean }) {
  const lang = useLang();
  return (
    <>
      {compact && (
        <nav className="sc-letters" aria-label={lang === 'bn' ? 'অক্ষর' : 'Letters'}>
          {groups.map((g) => <button key={g.title} type="button" onClick={() => document.getElementById(`g-${g.title}`)?.scrollIntoView({ block: 'start' })}>{g.title}</button>)}
        </nav>
      )}
      <div className={`sc-groups${compact ? ' compact' : ''}`}>
        {groups.map((g) => (
          <section key={g.title} id={`g-${g.title}`} className="ol-group">
            <h2 lang={detectLang(g.title)}>{g.title}</h2>
            <ul>{g.items.map((x, i) => <li key={i}>{x.h ? <OutLink href={x.h} text={x.t} source={false} className="sc-link" /> : <Text>{x.t}</Text>}</li>)}</ul>
          </section>
        ))}
      </div>
    </>
  );
}

function Faq({ groups }: { groups: FaqGroup[] }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const tops = [...new Set(groups.map((g) => g.top))];
  const [top, setTop] = useState(tops[0]);
  const [q, setQ] = useState('');
  const needle = norm(q);
  // A search looks across every topic; otherwise one topic is shown at a time.
  const shown = groups
    .filter((g) => needle || g.top === top)
    .map((g) => ({ ...g, qa: needle ? g.qa.filter((x) => {
      // Every word must appear, in any order: "VAT rate" finds "rate of VAT".
      const text = norm(`${x.q} ${x.a.map((b) => ('t' in b ? b.t : 'items' in b ? b.items.join(' ') : '')).join(' ')}`);
      return needle.split(' ').every((w) => text.includes(w));
    }) : g.qa }))
    .filter((g) => g.qa.length);
  const count = shown.reduce((n, g) => n + g.qa.length, 0);
  const topLabel: Record<string, string> = { 'Income tax': 'আয়কর', 'Online income tax return': 'অনলাইন রিটার্ন', Customs: 'কাস্টমস', VAT: 'ভ্যাট' };
  return (
    <div className="sc-faq">
      <form className="sc-find" role="search" onSubmit={(e) => e.preventDefault()}>
        <span className="find-input"><IconSearch size={18} /><input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={bn ? 'প্রশ্ন খুঁজুন, যেমন: রিটার্ন, VAT rate' : 'Search questions, e.g. return, VAT rate'} aria-label={bn ? 'প্রশ্ন খুঁজুন' : 'Search questions'} /></span>
      </form>
      {tops.length > 1 && !needle && (
        <div className="o-tabs" role="group" aria-label={bn ? 'বিষয়' : 'Topic'}>
          {tops.map((x) => <button key={x} type="button" className={x === top ? 'on' : ''} aria-pressed={x === top} onClick={() => setTop(x)}>{bn ? topLabel[x] ?? x : x}</button>)}
        </div>
      )}
      <p className="sc-count" role="status">{num(count, lang)} {bn ? 'টি প্রশ্ন' : 'questions'}</p>
      {!count && (
        <div className="empty">
          <h2>{bn ? 'এই শব্দে কোনো প্রশ্ন পাওয়া যায়নি' : 'No question matches that'}</h2>
          <p>{bn ? 'ছোট বা অন্য শব্দ দিয়ে চেষ্টা করুন। বেশিরভাগ আয়কর প্রশ্ন বাংলায় ও ভ্যাট প্রশ্ন ইংরেজিতে।' : 'Try a shorter or different word. Most income tax questions are in Bangla and VAT questions in English.'}</p>
          <div className="sc-actions">
            <button type="button" className="btn secondary" onClick={() => setQ('')}>{bn ? 'খোঁজ মুছুন' : 'Clear search'}</button>
            <Link className="btn quiet" to={`/${lang}/contact`}>{bn ? 'যোগাযোগ করুন' : 'Contact NBR'}</Link>
          </div>
        </div>
      )}
      {shown.map((g, gi) => (
        <section key={`${g.top}-${g.title}-${gi}`} className="sc-qgroup">
          <h2 className="info-h sm" lang={detectLang(g.title)}>{g.title}</h2>
          {g.qa.map((x, i) => (
            <details key={`${needle}-${i}`} className="sc-q">
              <summary lang={detectLang(x.q)}>{x.q}</summary>
              <div className="sc-a">
                {x.a.length === 0 && <p>{bn ? 'সরকারি পাতায় এই প্রশ্নের উত্তরের লেখা প্রকাশিত নেই।' : 'No answer text is published on the official page for this question.'}</p>}
                {x.a.map((b, j) => b.type === 'p' ? <p key={j} lang={detectLang(b.t)}>{b.t}</p>
                  : b.type === 'ul' ? <ul key={j}>{b.items.map((li, k) => <li key={k} lang={detectLang(li)}>{li}</li>)}</ul>
                  : <DataTable key={j} head={b.head} rows={b.rows} label={x.q} />)}
              </div>
            </details>
          ))}
        </section>
      ))}
    </div>
  );
}

function TreeNode({ node, depth }: { node: LinkItem; depth: number }) {
  if (!node.sub) return <li><span className="sc-leaf" lang="en">{node.t}</span></li>;
  return (
    <li>
      <details open={depth < 2}>
        <summary lang="en">{node.t} <span className="sc-sub">({node.sub.length})</span></summary>
        <ul>{node.sub.map((x, i) => <TreeNode key={i} node={x} depth={depth + 1} />)}</ul>
      </details>
    </li>
  );
}

function Videos({ items }: { items: { id: string; title: string }[] }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const [playing, setPlaying] = useState('');
  return (
    <>
      <p className="meta-note">{bn ? 'ভিডিও চালালে ইউটিউব থেকে লোড হবে। তার আগে ইউটিউবে কিছু পাঠানো হয় না।' : 'A video loads from YouTube when you play it. Nothing is requested from YouTube before that.'}</p>
      <ul className="sc-videos">
        {items.map((v) => (
          <li key={v.id}>
            <div className="sc-frame">
              {playing === v.id ? (
                <iframe src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
              ) : (
                <button type="button" onClick={() => setPlaying(v.id)}>
                  <span className="sc-play" aria-hidden="true" />
                  <span className="visually-hidden">{bn ? 'ভিডিও চালান' : 'Play video'}: {v.title}</span>
                </button>
              )}
            </div>
            <p lang={detectLang(v.title)}>{v.title}</p>
            <Ext href={`https://www.youtube.com/watch?v=${v.id}`} showDomain={false}>{bn ? 'ইউটিউবে দেখুন' : 'Watch on YouTube'}</Ext>
          </li>
        ))}
      </ul>
    </>
  );
}

function Budget({ b }: { b: Extract<Block, { type: 'budget' }> }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const [year, setYear] = useState(b.year);
  const [wing, setWing] = useState(0);
  const names: Record<string, string> = { VAT: 'ভ্যাট', Customs: 'কাস্টমস', 'Income Tax': 'আয়কর', Excise: 'আবগারি' };
  const w = b.wings[wing];
  return (
    <>
      <YearPick value={year} onChange={setYear} />
      {year !== b.year ? <OtherYear year={year} captured={b.year} onBack={() => setYear(b.year)} href="https://nbr.gov.bd/budget/budget/eng" /> : (
        <>
          {b.docs.length > 0 && <div className="ol-tiles">{b.docs.map((x) => <div key={x.h} className="ol-tile">{item(x)}</div>)}</div>}
          <div className="o-tabs" role="group" aria-label={bn ? 'অনুবিভাগ' : 'Wing'}>
            {b.wings.map((x, i) => <button key={x.name} type="button" className={i === wing ? 'on' : ''} aria-pressed={i === wing} onClick={() => setWing(i)}>{bn ? names[x.name] ?? x.name : x.name}</button>)}
          </div>
          <div className="ol-groups">
            {w.groups.map((g) => (
              <section key={g.name} className="ol-group">
                <h2 lang="en">{g.name}</h2>
                <ul>
                  {g.items.length ? g.items.map((x) => <li key={x.h}>{item(x)}</li>)
                    : <li className="sc-none">{bn ? 'এই অর্থবছরে কিছু প্রকাশিত হয়নি' : 'Nothing published for this year'}</li>}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}

const YEARS = Array.from({ length: 17 }, (_, i) => `${2026 - i}-${2027 - i}`);
function YearPick({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const lang = useLang();
  return (
    <div className="field sc-pick">
      <label htmlFor="sc-year">{lang === 'bn' ? 'অর্থবছর' : 'Financial year'}</label>
      <select id="sc-year" value={value} onChange={(e) => onChange(e.target.value)}>
        {YEARS.map((y) => <option key={y} value={y}>{num(y, lang)}</option>)}
      </select>
    </div>
  );
}
function OtherYear({ year, captured, onBack, href }: { year: string; captured: string; onBack: () => void; href: string }) {
  const lang = useLang();
  const bn = lang === 'bn';
  return (
    <div className="empty" role="status">
      <h2>{bn ? `${num(year, lang)} অর্থবছরের নথি এখানে নেই` : `${year} is not included here`}</h2>
      <p>{bn ? `এই ধারণায় শুধু ${num(captured, lang)} অর্থবছরের তালিকা আছে। আগের বছরগুলো সরকারি পাতায় দেখুন।` : `This concept holds the ${captured} list only. Earlier years are on the official page.`}</p>
      <div className="sc-actions">
        <button type="button" className="btn secondary" onClick={onBack}>{num(captured, lang)}</button>
        <Ext href={href}>{bn ? 'সরকারি পাতা' : 'Official page'}</Ext>
      </div>
    </div>
  );
}

function Tariff({ b }: { b: Extract<Block, { type: 'tariff' }> }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const [year, setYear] = useState(b.year);
  const [q, setQ] = useState('');
  const n = norm(q).match(/\d+/)?.[0];
  const sections = n
    ? b.sections.map((s) => ({ ...s, chapters: s.chapters.filter((c) => Number(c.t.match(/\d+/)?.[0]) === Number(n)) })).filter((s) => s.chapters.length)
    : b.sections;
  return (
    <>
      <div className="sc-row">
        <YearPick value={year} onChange={setYear} />
        <div className="field sc-pick">
          <label htmlFor="sc-ch">{bn ? 'অধ্যায় নম্বর' : 'Chapter number'}</label>
          <input id="sc-ch" inputMode="numeric" value={q} onChange={(e) => setQ(e.target.value)} placeholder={bn ? 'যেমন ৮৭' : 'e.g. 87'} />
        </div>
      </div>
      {year !== b.year ? <OtherYear year={year} captured={b.year} onBack={() => setYear(b.year)} href="https://nbr.gov.bd/budget/tariff-schedule/eng" /> : sections.length === 0 ? (
        <div className="empty" role="status"><h2>{bn ? 'এই নম্বরের অধ্যায় নেই' : 'No chapter with that number'}</h2></div>
      ) : (
        <ul className="sc-tariff">
          {sections.map((s) => (
            <li key={s.no}>
              <h2>{bn ? 'সেকশন' : 'Section'} {num(s.no, lang)}</h2>
              <ul>
                {s.chapters.map((c) => (
                  <li key={c.t}>
                    <a href={c.h} rel="noopener external" data-external="true"><IconDoc size={16} /> {bn ? 'অধ্যায়' : 'Chapter'} {num(c.t.replace(/\D+/g, ''), lang)}<span className="visually-hidden"> (PDF, nbr.gov.bd)</span></a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export function BlockView({ b }: { b: Block }) {
  const lang = useLang();
  const bn = lang === 'bn';
  switch (b.type) {
    case 'h': return <h2 className="info-h sm" lang={detectLang(b.t)}>{b.t}</h2>;
    case 'p': return <p className="info-p sc-prose" lang={detectLang(b.t)}>{b.t}</p>;
    case 'ul': return <ul className="sc-ul">{b.items.map((x, i) => <li key={i} lang={detectLang(x)}>{x}</li>)}</ul>;
    case 'links': return <Links items={b.items} tiles={b.tiles} />;
    case 'groups': return <Groups groups={b.groups} compact={b.compact} />;
    case 'facts': return (
      <dl className="sc-facts">
        {b.rows.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt lang="en">{k}</dt><dd lang={detectLang(v)}>{v}</dd></div>)}
      </dl>
    );
    case 'rows': return (<>{b.heading && <h2 className="info-h sm" lang={detectLang(b.heading)}>{b.heading}</h2>}{b.rows.length ? <Register rows={b.rows} /> : <p className="sc-none">{bn ? 'কোনো রেকর্ড প্রকাশিত নেই।' : 'No records published.'}</p>}</>);
    case 'table': return (<>{b.heading && <h2 className="info-h sm" lang={detectLang(b.heading)}>{b.heading}</h2>}<DataTable head={b.head} rows={b.rows} label={b.heading || (bn ? 'সারণি' : 'Table')} /></>);
    case 'faq': return <Faq groups={b.groups} />;
    case 'tree': return <div className="sc-tree"><ul>{b.items.map((x, i) => <TreeNode key={i} node={x} depth={0} />)}</ul></div>;
    case 'honour': return (
      <ol className="sc-honour">
        {b.rows.map((r, i) => (
          <li key={i}>
            <span className="sc-years">{fmtDate(r.from ?? undefined, lang)} – {r.to ? fmtDate(r.to, lang) : (bn ? 'বর্তমান' : 'present')}</span>
            <b lang={detectLang(r.name)}>{r.name}</b>
          </li>
        ))}
      </ol>
    );
    case 'cards': return (
      <ul className="svc-cards sc-cards">
        {b.items.map((c) => (
          <li key={c.title} className="svc-card">
            <h2 lang="en">{c.title}</h2>
            <dl>{c.meta.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <div className="sc-actions">{c.links.map((l) => <Ext key={l.h} href={l.h} showDomain={false}>{l.t}</Ext>)}</div>
          </li>
        ))}
      </ul>
    );
    case 'albums': return (
      <ul className="dir-cards">
        {b.items.map((a) => (
          <li key={a.id} className="dir-card">
            <div className="dir-card-head"><h2><Link to={`/${lang}/media/albums/${a.slug}`} lang="en">{a.title}</Link></h2><img src={media} alt="" width="1100" height="415" /></div>
            <p className="sc-open"><Link to={`/${lang}/media/albums/${a.slug}`}>{bn ? 'অ্যালবাম খুলুন' : 'Open album'} <IconArrow size={16} /></Link></p>
          </li>
        ))}
      </ul>
    );
    case 'photos': return (
      <>
        <p className="meta-note">{bn ? 'ছবিগুলোতে কর্মকর্তা থাকতে পারেন, তাই এই ধারণায় দেখানো হয়নি। প্রতিটি লিংক nbr.gov.bd-এর মূল ছবি খোলে।' : 'The photographs may show officials, so this concept does not reproduce them. Each link opens the original on nbr.gov.bd.'} ({num(b.items.length, lang)})</p>
        <ul className="sc-photos">
          {b.items.map((x, i) => (
            <li key={x.full}>
              <a href={x.full} rel="noopener external" data-external="true">
                <IconExternal size={18} /> <span>{bn ? 'ছবি' : 'Photo'} {num(i + 1, lang)}</span>
                <span className="visually-hidden"> ({t('opensOn', lang)} nbr.gov.bd)</span>
              </a>
            </li>
          ))}
        </ul>
      </>
    );
    case 'videos': return <Videos items={b.items} />;
    case 'budget': return <Budget b={b} />;
    case 'tariff': return <Tariff b={b} />;
  }
}
