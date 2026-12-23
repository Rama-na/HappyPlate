import { useState, type FormEvent } from 'react';
import { WEEK, dietName, planById, planPrice } from '../data/protein';
import { addDays, dayMonth, firstOpenDay, isSunday, longDay, toDate, today, weekday } from '../shop/dates';
import { deliveries, mealsLeft, pause, resume, skip, unskip, type ActivePlan } from '../shop/plan';
import { go, useTitle } from '../shop/router';
import { rupees, set, useShop } from '../shop/store';
import { ShopFooter, ShopHeader } from '../shop/ui';

const PREVIEW_CODE = '1234';
const SIGNED_IN = 'hp-preview-signed-in';

const signedIn = () => { try { return sessionStorage.getItem(SIGNED_IN) === '1'; } catch { return false; } };

/** A plan part-way through, so this page has something to show before anyone buys one. */
function samplePlan(phone: string): ActivePlan {
  let start = addDays(today(), -5);
  if (isSunday(start)) start = addDays(start, 1);
  return {
    planId: 'monthly', diet: 'nonveg', meals: 24, start, name: 'Priya', phone,
    address: '12 Sample Street, T. Nagar, Chennai 600017', skipped: [], pauses: [], pausedFrom: null,
  };
}

export function MyPlan() {
  useTitle('My plan | Happy Plate');
  const { plan } = useShop();
  const [open, setOpen] = useState(signedIn);

  const enter = (phone: string) => {
    try { sessionStorage.setItem(SIGNED_IN, '1'); } catch { /* stays signed in until the page reloads */ }
    if (!plan) set({ plan: samplePlan(phone) });
    setOpen(true);
  };

  return (
    <div className="shop">
      <ShopHeader title="My plan" />
      <main id="main" className="page page--narrow">
        {open && plan ? <Dashboard plan={plan} /> : <SignIn onDone={enter} />}
      </main>
      <ShopFooter />
    </div>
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
      const digits = phone.replace(/\D/g, '').slice(-10);
      if (!/^[6-9]\d{9}$/.test(digits)) { setError('Enter a 10-digit mobile number.'); return; }
      setPhone(digits); setError(''); setStep('code');
    } else if (code.trim() === PREVIEW_CODE) onDone(phone);
    else setError('That code isn’t right. Check it and try again.');
  };

  return (
    <form onSubmit={submit} noValidate className="signin">
      <h1 className="page__h">{step === 'phone' ? 'Find my plan' : 'Enter the code'}</h1>
      <p className="page__p">
        {step === 'phone' ? 'Use the mobile number you ordered with. We send a code, so there is no password.' : `Sent on WhatsApp to +91 ${phone}.`}
      </p>
      {step === 'phone' ? (
        <div className="f" key="phone">
          <label htmlFor="p">Mobile number</label>
          <input id="p" type="tel" inputMode="tel" autoComplete="tel-national" value={phone}
            onChange={(e) => { setPhone(e.target.value); setError(''); }} aria-invalid={!!error} aria-describedby="p-err" />
          <p className="f__err" id="p-err">{error}</p>
        </div>
      ) : (
        <div className="f" key="code">
          <label htmlFor="c">4-digit code</label>
          <input id="c" className="code" inputMode="numeric" autoComplete="one-time-code" maxLength={4} value={code} autoFocus
            onChange={(e) => { setCode(e.target.value); setError(''); }} aria-invalid={!!error} aria-describedby="c-err" />
          <p className="f__err" id="c-err">{error}</p>
        </div>
      )}
      <button type="submit" className="cta cta--full">{step === 'phone' ? 'Send code' : 'Open my plan'}</button>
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
  const info = planById(plan.planId);
  const now = today();
  const cutoff = firstOpenDay();
  const due = deliveries(plan);
  const left = mealsLeft(plan);
  const paused = plan.pausedFrom !== null;
  const save = (p: ActivePlan) => set({ plan: p });

  const days = [
    ...due.filter((d) => d >= now).map((d) => ({ d, off: false })),
    ...plan.skipped.filter((d) => d >= now && (!plan.pausedFrom || d < plan.pausedFrom)).map((d) => ({ d, off: true })),
  ].sort((a, b) => (a.d < b.d ? -1 : 1));
  const shown = all ? days : days.slice(0, 6);
  const last = due[due.length - 1];

  const renew = () => { set({ choice: { planId: plan.planId, diet: plan.diet } }); go('/checkout/renew'); };

  return (
    <>
      <h1 className="page__h">
        {left === 0 ? 'Your plan has finished.' : `${left} ${left === 1 ? 'lunch' : 'lunches'} left`}
      </h1>
      <p className="page__p">
        {info.name} plan, {dietName(plan.diet).toLowerCase()}, for {plan.name}.{' '}
        {left > 0 && (paused ? 'Paused.' : `Last lunch on ${longDay(last)}.`)}
      </p>

      {left > 0 && (
        <div className={`panel pausebox${paused ? ' is-paused' : ''}`}>
          <p>
            {paused
              ? <>No lunches from <strong>{longDay(plan.pausedFrom!)}</strong>. Your remaining meals are kept.</>
              : <>Going away? Pause and keep your remaining meals.</>}
          </p>
          <button type="button" className="cta cta--line" onClick={() => save(paused ? resume(plan) : pause(plan))}>
            {paused ? 'Resume deliveries' : 'Pause plan'}
          </button>
        </div>
      )}

      {days.length > 0 && (
        <section className="cat" aria-labelledby="next-h">
          <h2 id="next-h">Coming up</h2>
          <ul className="sched">
            {shown.map(({ d, off }) => {
              const meal = WEEK[plan.diet][toDate(d).getDay() - 1];
              const canChange = d >= cutoff;
              return (
                <li key={d} className={off ? 'is-off' : ''}>
                  <span className="datechip"><b>{weekday(d)}</b>{dayMonth(d)}</span>
                  <span className="sched__meal">
                    {off ? 'Skipped, moved to the end' : meal.name}
                    {!off && <small>{meal.protein} g protein, {meal.kcal} kcal</small>}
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
          <p className="fine">You can skip a day until 9 PM the night before.</p>
        </section>
      )}

      <div className="panel renew">
        <div>
          <h2>Renew</h2>
          <p>{info.meals} more lunches for {rupees(planPrice(info, plan.diet))}.</p>
        </div>
        <button type="button" className="cta" onClick={renew}>Renew plan</button>
      </div>
      <p className="notice">Preview only. Changes stay on this phone.</p>
    </>
  );
}
