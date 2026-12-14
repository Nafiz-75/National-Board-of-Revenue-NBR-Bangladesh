import { useState, type FormEvent } from 'react';
import { useLang } from '../../lib/i18n';
import { HandoffButton } from '../Ext';
import '../../styles/screens.css';

const toLatin = (s: string) => s.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)));

/**
 * The home page BIN / eBIN search. This concept holds no registration database, so it checks the
 * number's format and hands over to the official system. It never shows a taxpayer result.
 */
export function BinLookup({ level = 2 }: { level?: 2 | 3 }) {
  const lang = useLang();
  const bn = lang === 'bn';
  const [mode, setMode] = useState<13 | 9>(13);
  const [value, setValue] = useState('');
  const [state, setState] = useState<'idle' | 'empty' | 'bad' | 'ok'>('idle');
  const digits = toLatin(value).replace(/[\s-]/g, '');
  const H = `h${level}` as 'h2' | 'h3';

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setState(!digits ? 'empty' : new RegExp(`^\\d{${mode}}$`).test(digits) ? 'ok' : 'bad');
  };
  const bad = state === 'empty' || state === 'bad';
  const len = bn ? (mode === 13 ? '১৩' : '৯') : String(mode);

  return (
    <section className="sc-bin" aria-labelledby="bin-h">
      <H id="bin-h">{bn ? 'বিআইএন দিয়ে প্রতিষ্ঠান যাচাই' : 'Check a business by its BIN'}</H>
      <div className="o-tabs" role="group" aria-label={bn ? 'নম্বরের ধরন' : 'Number type'}>
        {([13, 9] as const).map((m) => (
          <button key={m} type="button" className={mode === m ? 'on' : ''} aria-pressed={mode === m} onClick={() => { setMode(m); setState('idle'); }}>
            {m === 13 ? (bn ? '১৩ সংখ্যার বিআইএন' : '13-digit BIN') : (bn ? 'ইবিআইএন (৯ সংখ্যা)' : 'eBIN (9 digits)')}
          </button>
        ))}
      </div>
      <form className="sc-bin-form" onSubmit={submit} noValidate>
        <div className="field">
          <label htmlFor="bin-no">{bn ? `${len} সংখ্যার নম্বর` : `${len}-digit number`}</label>
          <input id="bin-no" inputMode="numeric" autoComplete="off" value={value} aria-invalid={bad} aria-describedby="bin-msg" onChange={(e) => { setValue(e.target.value); setState('idle'); }} />
        </div>
        <button type="submit" className="btn">{bn ? 'যাচাই করুন' : 'Check'}</button>
      </form>
      <div id="bin-msg" aria-live="polite">
        {state === 'empty' && <p className="sc-err">{bn ? 'নম্বরটি লিখুন।' : 'Enter the number.'}</p>}
        {state === 'bad' && <p className="sc-err">{bn ? `ঠিক ${len}টি সংখ্যা দিন। বাংলা বা ইংরেজি অঙ্ক চলবে।` : `Enter exactly ${len} digits. Bangla or English digits both work.`}</p>}
        {state === 'ok' && (
          <div className="sc-done">
            <p><b>{bn ? 'নম্বরের গঠন ঠিক আছে।' : 'The number has the right format.'}</b> {bn ? 'এই ধারণা সাইটে নিবন্ধনের তথ্যভাণ্ডার নেই, তাই প্রতিষ্ঠানটি আছে কি না এখানে বলা যায় না।' : 'This concept holds no registration database, so it cannot say whether the business exists.'}</p>
            <HandoffButton href="https://nbr.gov.bd/">{bn ? 'nbr.gov.bd-এ যাচাই করুন' : 'Verify on nbr.gov.bd'}</HandoffButton>
          </div>
        )}
      </div>
    </section>
  );
}
