import { useState, type FormEvent } from 'react';
import { facts, proteinById } from '../data/bowls';
import { addDays, dayMonth, firstOpenDay, isSunday, longDay, today, weekday } from '../lib/dates';
import { bowlOn, bowlsLeft, deliveries, pause, resume, skip, unskip, type ActivePlan } from '../lib/plan';
import { useTitle } from '../lib/router';
import { cleanPhone, isPhone, plural, set, useStore } from '../lib/store';
import { Field, Page, Round } from '../ui/ui';

const PREVIEW_CODE = '1234';
const SIGNED_IN = 'hp-preview-signed-in';

const signedIn = () => { try { return sessionStorage.getItem(SIGNED_IN) === '1'; } catch { return false; } };

/** A plan part-way through, so this page has something to show before anyone buys one. */
function samplePlan(phone: string): ActivePlan {
  let start = addDays(today(), -5);
  if (isSunday(start)) start = addDays(start, 1);
  return {
    lengthId: 'month', protein: 'chicken', bowls: 24, start, name: 'Priya', phone,
    address: '12 Sample Street, T. Nagar, Chennai 600017', skipped: [], pauses: [], pausedFrom: null,
  };
}

export function MyPlan() {
  useTitle('My plan | Happy Plate');
  const { plan } = useStore();
  const [open, setOpen] = useState(signedIn);

  const enter = (phone: string) => {
    try { sessionStorage.setItem(SIGNED_IN, '1'); } catch { /* stays signed in until the page reloads */ }
    if (!plan) set({ plan: samplePlan(phone) });
    setOpen(true);
  };

  return (
    <Page narrow>
      {open && plan ? <Dashboard plan={plan} /> : <SignIn onDone={enter} />}
    </Page>
  );
}

function SignIn({ onDone }: { onDone: (phone: string) => void }) {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (step === 'phone') {
      if (!isPhone(phone)) { setError('Enter a 10-digit mobile number.'); return; }
      setPhone(cleanPhone(phone)); setError(''); setStep('code');
    } else if (code.trim() === PREVIEW_CODE) onDone(phone);
    else setError('That code isn’t right. Check it and try again.');
  };

  return (
    <form onSubmit={submit} noValidate>
      <h1>{step === 'phone' ? 'Find my plan' : 'Enter the code'}</h1>
      <p className="lead">
        {step === 'phone' ? 'Use the mobile number you ordered with. We send a code, so there is no password.' : `Sent on WhatsApp to +91 ${phone}.`}
      </p>
      {step === 'phone' ? (
        <Field key="phone" id="p" label="Mobile number" type="tel" autoComplete="tel-national" value={phone} error={error}
          onChange={(v) => { setPhone(v); setError(''); }} />
      ) : (
        <Field key="code" id="c" label="4-digit code" inputMode="numeric" autoComplete="one-time-code" maxLength={4} autoFocus
          value={code} error={error} onChange={(v) => { setCode(v); setError(''); }} />
      )}
      <button type="submit" className="btn btn--full">{step === 'phone' ? 'Send code' : 'Open my plan'}</button>
      {step === 'code' && (
        <button type="button" className="textbtn" onClick={() => { setStep('phone'); setCode(''); setError(''); }}>
          Use a different number
        </button>
      )}
      <p className="notice">{step === 'phone' ? 'Preview only. Any 10-digit number works.' : `Preview only. The code is ${PREVIEW_CODE}.`}</p>
    </form>
  );
}

function Dashboard({ plan }: { plan: ActivePlan }) {
  const [all, setAll] = useState(false);
  const p = proteinById(plan.protein);
  const now = today();
  const cutoff = firstOpenDay();
  const due = deliveries(plan);
  const left = bowlsLeft(plan);
  const paused = plan.pausedFrom !== null;
  const save = (p: ActivePlan) => set({ plan: p });

  const days = [
    ...due.filter((d) => d >= now).map((d) => ({ d, off: false })),
    ...plan.skipped.filter((d) => d >= now && (!plan.pausedFrom || d < plan.pausedFrom)).map((d) => ({ d, off: true })),
  ].sort((a, b) => (a.d < b.d ? -1 : 1));
  const shown = all ? days : days.slice(0, 6);
  const last = due[due.length - 1];

  return (
    <>
      <h1>
        {left === 0 ? 'Your plan has finished.' : `${plural(left, 'bowl')} to go`}
      </h1>
      <p className="lead">
        {p.name}, for {plan.name}.{' '}
        {left > 0 && (paused ? 'Paused.' : `The last one is on ${longDay(last)}.`)}
      </p>

      {left > 0 && (
        <div className={`pausebox${paused ? ' is-paused' : ''}`}>
          <p>
            {paused
              ? <>No bowls from <strong>{longDay(plan.pausedFrom!)}</strong>. The rest are kept for you.</>
              : <>Going away? Pause, and we keep the rest for you.</>}
          </p>
          <button type="button" className="btn btn--line" onClick={() => save(paused ? resume(plan) : pause(plan))}>
            {paused ? 'Resume deliveries' : 'Pause plan'}
          </button>
        </div>
      )}

      {days.length > 0 && (
        <section aria-labelledby="next-h">
          <h2 id="next-h">Coming up</h2>
          <ul className="sched">
            {shown.map(({ d, off }) => {
              const bowl = bowlOn(d);
              const f = facts(bowl, p);
              const canChange = d >= cutoff;
              return (
                <li key={d} className={off ? 'is-off' : ''}>
                  <Round src={bowl.photo} />
                  <span className="date"><b>{weekday(d)}</b>{dayMonth(d)}</span>
                  <span className="sched__meal">
                    {off ? 'Skipped' : bowl.name}
                    {!off && <small>{f.protein} g protein</small>}
                  </span>
                  {canChange
                    ? (
                      <button type="button" onClick={() => save(off ? unskip(plan, d) : skip(plan, d))}
                        aria-label={`${off ? 'Undo skip' : 'Skip'} ${longDay(d)}`}>
                        {off ? 'Undo' : 'Skip'}
                      </button>
                    )
                    : <span className="sched__lock">{d === now ? 'Today' : 'Being cooked'}</span>}
                </li>
              );
            })}
          </ul>
          {days.length > 6 && (
            <button type="button" className="textbtn" onClick={() => setAll(!all)}>
              {all ? 'Show fewer days' : `Show all ${days.length} days`}
            </button>
          )}
          <p className="fine">Skip until 9 PM the night before. Skipped bowls move to the end of your plan.</p>
        </section>
      )}

      <a className="btn btn--full" href="#/checkout/renew">Renew plan</a>
      <p className="notice">Preview only. Changes stay on this phone.</p>
    </>
  );
}
