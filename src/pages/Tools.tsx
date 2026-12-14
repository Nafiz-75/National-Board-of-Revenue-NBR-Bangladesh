import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { detectLang, num, useLang, type B } from '../lib/i18n';
import { HandoffButton } from '../components/Ext';
import { BinLookup } from '../components/screens/BinLookup';
import { Shell } from '../components/screens/Shell';
import survey from '../data/screens/survey.json';

const toLatin = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));

/* ------------------------------------------------------------------ BIN */
export function BinPage() {
  const lang = useLang();
  const bn = lang === 'bn';
  return (
    <Shell title={bn ? 'বিআইএন যাচাই' : 'BIN check'} intro={bn ? '১৩ সংখ্যার বিআইএন বা ৯ সংখ্যার ইবিআইএন।' : 'A 13-digit BIN or a 9-digit eBIN.'} art="vat" group="online">
      <BinLookup />
      <p className="meta-note">{bn ? 'সরকারি প্রথম পাতার হিসাবে ১৩ সংখ্যার বিআইএন তথ্য ৮ ডিসেম্বর ২০২৬ এবং ইবিআইএন তথ্য ৩০ জুন ২০১৯ পর্যন্ত হালনাগাদ।' : 'The official home page gives 8 Dec 2026 as the last update for 13-digit BIN data and 30 Jun 2019 for eBIN data.'}</p>
    </Shell>
  );
}

/* ------------------------------------------------------------------ VAT calculator */
export function VatCalculator() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [amount, setAmount] = useState('');
  const [rate, setRate] = useState('15');
  const [basis, setBasis] = useState<'exclusive' | 'inclusive'>('exclusive');
  const a = Number(toLatin(amount).replace(/,/g, ''));
  const r = Number(toLatin(rate));
  const aBad = amount !== '' && !(a > 0);
  const rBad = !(r >= 0 && r <= 100) || rate === '';
  const ok = a > 0 && !rBad;
  const vat = ok ? (basis === 'exclusive' ? (a * r) / 100 : (a * r) / (100 + r)) : 0;
  const base = ok ? (basis === 'exclusive' ? a : a - vat) : 0;
  const money = (v: number) => (ok ? `৳ ${new Intl.NumberFormat(bn ? 'bn-BD' : 'en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v)}` : '—');

  return (
    <Shell title={bn ? 'ভ্যাট ক্যালকুলেটর' : 'VAT calculator'} intro={bn ? 'মূল্যের সঙ্গে ভ্যাট যোগ করুন, অথবা ভ্যাটসহ মূল্য থেকে ভ্যাট বের করুন।' : 'Add VAT to a price, or find the VAT inside a price that includes it.'} art="vat" group="online">
      <div className="sc-calc">
        <form className="sc-form" onSubmit={(e) => e.preventDefault()} noValidate>
          <fieldset className="sc-choice">
            <legend>{bn ? 'যে মূল্য দিচ্ছেন' : 'The price you enter'}</legend>
            {(['exclusive', 'inclusive'] as const).map((v) => (
              <label key={v}><input type="radio" name="basis" checked={basis === v} onChange={() => setBasis(v)} /> {v === 'exclusive' ? (bn ? 'ভ্যাট ছাড়া' : 'Excludes VAT') : (bn ? 'ভ্যাটসহ' : 'Includes VAT')}</label>
            ))}
          </fieldset>
          <div className="field">
            <label htmlFor="vc-amount">{bn ? 'মূল্য (টাকা)' : 'Price (BDT)'}</label>
            <input id="vc-amount" inputMode="decimal" value={amount} aria-invalid={aBad} onChange={(e) => setAmount(e.target.value)} />
            {aBad && <p className="sc-err" role="alert">{bn ? 'শূন্যের চেয়ে বড় সংখ্যা দিন।' : 'Enter a number greater than zero.'}</p>}
          </div>
          <div className="field">
            <label htmlFor="vc-rate">{bn ? 'ভ্যাট হার (%)' : 'VAT rate (%)'}</label>
            <input id="vc-rate" inputMode="decimal" value={rate} aria-invalid={rBad} aria-describedby="vc-rate-h" onChange={(e) => setRate(e.target.value)} />
            <span className="hint" id="vc-rate-h">{bn ? 'আদর্শ হার ১৫%। আপনার পণ্য বা সেবায় অন্য হার থাকলে সেটি লিখুন।' : 'The standard rate is 15%. If your goods or service has another rate, enter it.'}</span>
            {rBad && <p className="sc-err" role="alert">{bn ? '০ থেকে ১০০-এর মধ্যে হার দিন।' : 'Enter a rate from 0 to 100.'}</p>}
          </div>
        </form>
        <dl className="sc-result" aria-live="polite">
          <div><dt>{bn ? 'ভ্যাট ছাড়া মূল্য' : 'Price without VAT'}</dt><dd>{money(base)}</dd></div>
          <div><dt>{bn ? 'ভ্যাট' : 'VAT'}{ok ? ` (${num(r, lang)}%)` : ''}</dt><dd>{money(vat)}</dd></div>
          <div className="total"><dt>{bn ? 'ভ্যাটসহ মোট' : 'Total with VAT'}</dt><dd>{money(base + vat)}</dd></div>
        </dl>
      </div>
      <p className="meta-note">
        {bn ? 'এটি আনুমানিক হিসাব, কর নির্ধারণ নয়। প্রযোজ্য হার জানতে ' : 'This is an estimate, not an assessment. For the rate that applies, see the '}
        <Link to={`/${lang}/help/faq/vat`}>{bn ? 'ভ্যাট প্রশ্নোত্তর' : 'VAT questions'}</Link>{bn ? ' দেখুন।' : '.'}
      </p>
    </Shell>
  );
}

/* ------------------------------------------------------------------ e-Return training registration */
type Field = { name: string; label: B; type?: string; required?: boolean; options?: [string, B][]; hint?: B };
const FIELDS: Field[] = [
  { name: 'tin', label: { bn: 'আবেদনকারীর টিআইএন', en: 'Applicant’s TIN' }, required: true, hint: { bn: '১২ সংখ্যা। এই ধারণায় আসল টিআইএন দেবেন না।', en: '12 digits. Do not enter a real TIN into this concept.' } },
  { name: 'name', label: { bn: 'আবেদনকারীর নাম', en: 'Applicant’s name' }, required: true },
  { name: 'designation', label: { bn: 'পদবি', en: 'Designation' }, required: true },
  { name: 'org', label: { bn: 'প্রতিষ্ঠানের নাম', en: 'Organisation name' } },
  { name: 'orgTin', label: { bn: 'প্রতিষ্ঠানের টিআইএন', en: 'Organisation TIN' } },
  { name: 'count', label: { bn: 'অংশগ্রহণকারীর সংখ্যা', en: 'Number of participants' }, type: 'number' },
  { name: 'address', label: { bn: 'ঠিকানা', en: 'Address' }, required: true },
  { name: 'mobile', label: { bn: 'মোবাইল নম্বর', en: 'Mobile number' }, type: 'tel', required: true, hint: { bn: '০১ দিয়ে শুরু, ১১ সংখ্যা।', en: '11 digits, starting 01.' } },
  { name: 'email', label: { bn: 'ইমেইল', en: 'Email address' }, type: 'email', required: true },
  { name: 'type', label: { bn: 'প্রশিক্ষণের ধরন', en: 'Training type' }, required: true, options: [['individual', { bn: 'ব্যক্তি করদাতা', en: 'Individual taxpayer' }], ['itp', { bn: 'আইটিপি', en: 'ITP' }]] },
  { name: 'mode', label: { bn: 'প্রশিক্ষণের মাধ্যম', en: 'Training mode' }, required: true, options: [['online', { bn: 'অনলাইন', en: 'Online' }], ['offline', { bn: 'সরাসরি', en: 'Offline' }]] },
  { name: 'date', label: { bn: 'পছন্দের তারিখ', en: 'Preferred date' }, type: 'date', required: true, hint: { bn: 'সরকারি কর্মদিবস (রবি–বৃহস্পতি)।', en: 'A government working day (Sunday to Thursday).' } },
];
const OFFICIAL_FORM = 'https://nbr.gov.bd/form/e-return-training/eng';

function check(f: Field, raw: string): B | null {
  const v = toLatin(raw.trim());
  if (!v) return f.required ? { bn: `${f.label.bn} দিন।`, en: `Enter the ${f.label.en.toLowerCase().replace('tin', 'TIN')}.` } : null;
  if (f.name === 'tin' && !/^\d{12}$/.test(v)) return { bn: 'টিআইএন ১২ সংখ্যার হতে হবে।', en: 'A TIN has 12 digits.' };
  if (f.name === 'mobile' && !/^01\d{9}$/.test(v)) return { bn: '০১ দিয়ে শুরু ১১ সংখ্যা দিন।', en: 'Enter 11 digits starting 01.' };
  if (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(v)) return { bn: 'ইমেইল ঠিকানাটি ঠিক নয়।', en: 'That email address is not complete.' };
  if (f.type === 'number' && !(Number(v) >= 1)) return { bn: '১ বা তার বেশি দিন।', en: 'Enter 1 or more.' };
  if (f.type === 'date') {
    const d = new Date(`${v}T00:00:00`);
    if (d.getDay() === 5 || d.getDay() === 6) return { bn: 'শুক্র ও শনিবার ছুটি। অন্য দিন বাছুন।', en: 'Friday and Saturday are holidays. Choose another day.' };
    if (d.getTime() < new Date().setHours(0, 0, 0, 0)) return { bn: 'আজ বা পরের কোনো দিন বাছুন।', en: 'Choose today or a later date.' };
  }
  return null;
}

export function TrainingForm() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [values, setValues] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, B>>({});
  const [done, setDone] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next: Record<string, B> = {};
    FIELDS.forEach((f) => { const m = check(f, values[f.name] ?? ''); if (m) next[f.name] = m; });
    setErrors(next);
    const first = FIELDS.find((f) => next[f.name]);
    if (first) (e.currentTarget.elements.namedItem(first.name) as HTMLElement)?.focus();
    else setDone(true);
  };
  return (
    <Shell title={bn ? 'ই-রিটার্ন প্রশিক্ষণ নিবন্ধন' : 'e-Return training registration'} intro={bn ? 'প্রশিক্ষণের আবেদন ফরম।' : 'Application form for e-Return training.'} art="form" group="help">
      <p className="sc-note">{bn ? 'এটি ধারণা ফরম: কিছুই পাঠানো বা সংরক্ষণ করা হয় না। আসল আবেদন সরকারি ফরমে করুন।' : 'This is a concept form: nothing is sent or saved. Apply on the official form.'}</p>
      {done ? (
        <div className="sc-done" role="status">
          <h2>{bn ? 'ফরমটি পূরণ ঠিক আছে — কিন্তু পাঠানো হয়নি' : 'The form is complete — but nothing was sent'}</h2>
          <dl className="sc-facts">{FIELDS.filter((f) => values[f.name]).map((f) => <div key={f.name}><dt>{f.label[lang]}</dt><dd>{f.options?.find(([k]) => k === values[f.name])?.[1][lang] ?? values[f.name]}</dd></div>)}</dl>
          <div className="sc-actions">
            <HandoffButton href={OFFICIAL_FORM}>{bn ? 'সরকারি ফরমে আবেদন করুন' : 'Apply on the official form'}</HandoffButton>
            <button type="button" className="btn secondary" onClick={() => setDone(false)}>{bn ? 'সম্পাদনা' : 'Edit'}</button>
            <button type="button" className="btn quiet" onClick={() => { setValues({}); setDone(false); }}>{bn ? 'মুছে ফেলুন' : 'Clear'}</button>
          </div>
        </div>
      ) : (
        <form className="sc-form two" onSubmit={submit} noValidate autoComplete="off">
          {FIELDS.map((f) => {
            const id = `tr-${f.name}`;
            const err = errors[f.name];
            const props = {
              id, name: f.name, value: values[f.name] ?? '', 'aria-invalid': !!err, 'aria-required': f.required,
              'aria-describedby': `${id}-m`,
              onChange: (e: { target: { value: string } }) => { setValues({ ...values, [f.name]: e.target.value }); if (err) setErrors(({ [f.name]: _, ...rest }) => rest); },
            };
            return (
              <div className="field" key={f.name}>
                <label htmlFor={id}>{f.label[lang]}{f.required ? <span className="sc-req"> *</span> : <span className="sc-opt"> ({bn ? 'ঐচ্ছিক' : 'optional'})</span>}</label>
                {f.options
                  ? <select {...props}><option value="">{bn ? 'বাছাই করুন' : 'Select'}</option>{f.options.map(([k, l]) => <option key={k} value={k}>{l[lang]}</option>)}</select>
                  : <input {...props} type={f.type ?? 'text'} />}
                <span id={`${id}-m`}>
                  {err ? <span className="sc-err">{err[lang]}</span> : f.hint && <span className="hint">{f.hint[lang]}</span>}
                </span>
              </div>
            );
          })}
          <div className="sc-actions"><button type="submit" className="btn">{bn ? 'যাচাই করুন' : 'Check form'}</button></div>
        </form>
      )}
    </Shell>
  );
}

/* ------------------------------------------------------------------ Taxpayer survey */
type SurveyField = { kind: string; name?: string; label: string; options?: string[] };
const STEPS = survey.steps as SurveyField[][];

export function Survey() {
  const lang = useLang();
  const bn = lang === 'bn';
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) head.current?.focus(); }, [step, done]);
  const go = (n: number) => { moved.current = true; setStep(n); };
  const set = (k: string, v: string) => setAnswers((a) => ({ ...a, [k]: v }));
  const answered = Object.values(answers).filter(Boolean).length;

  const control = (f: SurveyField, id: string): ReactNode => {
    const key = `${step}:${f.name}`;
    if (f.kind === 'select') {
      return <select id={id} value={answers[key] ?? ''} onChange={(e) => set(key, e.target.value)}><option value="">—</option>{f.options!.map((o) => <option key={o} value={o} lang={detectLang(o)}>{o}</option>)}</select>;
    }
    if (f.kind === 'area') return <textarea id={id} rows={2} value={answers[key] ?? ''} onChange={(e) => set(key, e.target.value)} />;
    return <input id={id} value={answers[key] ?? ''} onChange={(e) => set(key, e.target.value)} />;
  };

  return (
    <Shell title={bn ? 'করদাতা জরিপ' : 'Taxpayer survey'} intro={bn ? 'অনলাইন ভ্যাট ব্যবস্থা নিয়ে ১০ ধাপের প্রশ্নপত্র (২০১৯-২০২০)।' : 'The 10-step questionnaire on the online VAT system (2019-2020).'} art="help" group="help">
      <p className="sc-note">{bn ? 'উত্তর কোথাও পাঠানো বা সংরক্ষণ করা হয় না। পাতা বন্ধ করলে মুছে যায়।' : 'Answers are not sent or saved anywhere. Closing the page clears them.'}{!bn && ' The questions are published in Bangla only.'}</p>
      {done ? (
        <div className="sc-done">
          <h2 ref={head} tabIndex={-1}>{bn ? 'জরিপ শেষ — কিছুই জমা হয়নি' : 'Survey finished — nothing was submitted'}</h2>
          <p>{bn ? `আপনি ${num(answered, lang)}টি ঘর পূরণ করেছেন।` : `You filled in ${answered} fields.`}</p>
          <div className="sc-actions">
            <button type="button" className="btn secondary" onClick={() => { setDone(false); go(0); }}>{bn ? 'উত্তর দেখুন' : 'Review answers'}</button>
            <button type="button" className="btn quiet" onClick={() => { setAnswers({}); setDone(false); go(0); }}>{bn ? 'মুছে ফেলুন' : 'Clear answers'}</button>
          </div>
        </div>
      ) : (
        <>
          <div className="sc-progress">
            <h2 ref={head} tabIndex={-1}>{bn ? 'ধাপ' : 'Step'} {num(step + 1, lang)} / {num(STEPS.length, lang)}</h2>
            <progress max={STEPS.length} value={step + 1} aria-label={bn ? 'অগ্রগতি' : 'Progress'} />
          </div>
          <form className="sc-form" onSubmit={(e) => { e.preventDefault(); if (step + 1 < STEPS.length) go(step + 1); else { moved.current = true; setDone(true); } }}>
            {STEPS[step].map((f, i) => {
              const id = `sv-${step}-${i}`;
              if (f.kind === 'title') return <h3 key={id} lang={detectLang(f.label)}>{f.label}</h3>;
              if (f.kind === 'checkbox' || f.kind === 'radio') {
                return (
                  <fieldset key={id} className="sc-choice">
                    <legend lang={detectLang(f.label)}>{f.label}</legend>
                    {f.options!.map((o, j) => {
                      const key = f.kind === 'radio' ? `${step}:${f.name}` : `${step}:${f.name}:${j}`;
                      const text = o && !/^\d+$/.test(o) ? o : `${bn ? 'বিকল্প' : 'Option'} ${num(j + 1, lang)}`;
                      return (
                        <label key={j}>
                          <input type={f.kind} name={id} checked={f.kind === 'radio' ? answers[key] === text : !!answers[key]} onChange={(e) => set(key, e.target.checked ? text : '')} />
                          <span lang={detectLang(text)}>{text}</span>
                        </label>
                      );
                    })}
                  </fieldset>
                );
              }
              return (
                <div className="field" key={id}>
                  <label htmlFor={id} lang={detectLang(f.label)}>{f.label || (bn ? 'অন্যান্য (লিখুন)' : 'Other (please write)')}</label>
                  {control(f, id)}
                </div>
              );
            })}
            <div className="sc-actions">
              {step > 0 && <button type="button" className="btn secondary" onClick={() => go(step - 1)}>{bn ? 'আগের ধাপ' : 'Previous'}</button>}
              <button type="submit" className="btn">{step + 1 < STEPS.length ? (bn ? 'পরের ধাপ' : 'Next') : (bn ? 'শেষ করুন' : 'Finish')}</button>
            </div>
          </form>
        </>
      )}
    </Shell>
  );
}
