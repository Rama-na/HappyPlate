import { useRef, useState, type FormEvent } from 'react';
import { DELIVERY_TIME, LENGTHS, lengthById, priceOf, proteinById, type LengthId } from '../data/bowls';
import { dayMonth, longDay, openDays, weekday } from '../lib/dates';
import { bowlOn, nextAfter, renew } from '../lib/plan';
import { go, useTitle } from '../lib/router';
import { cleanPhone, isPhone, newOrderId, plural, rupees, set, useStore, type Details } from '../lib/store';
import { PaySheet } from '../ui/PaySheet';
import { Choice, Field, Page, Round } from '../ui/ui';

type Errors = Partial<Record<keyof Details, string>>;

function check(d: Details): Errors {
  const e: Errors = {};
  if (!d.name.trim()) e.name = 'Enter your name.';
  if (!isPhone(d.phone)) e.phone = 'Enter a 10-digit mobile number.';
  if (d.address.trim().length < 8) e.address = 'Enter your door number, street and area.';
  if (!/^\d{6}$/.test(d.pincode.trim())) e.pincode = 'Enter a 6-digit pincode.';
  else if (!d.pincode.trim().startsWith('600')) e.pincode = 'We only deliver in Chennai for now (600 pincodes).';
  return e;
}

export function Checkout({ isRenewal }: { isRenewal: boolean }) {
  useTitle('Checkout | Happy Plate');
  const { protein, length, details, plan } = useStore();
  const renewing = isRenewal ? plan : null;
  const [renewFor, setRenewFor] = useState<LengthId>(renewing?.lengthId ?? 'week');
  const days = openDays(6);
  const [picked, setPicked] = useState(days[0]);
  const [errors, setErrors] = useState<Errors>({});
  const [paying, setPaying] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const p = proteinById(renewing ? renewing.protein : protein);
  const l = lengthById(renewing ? renewFor : length);
  const total = priceOf(l, p.id);
  // left open past the 9 PM cut-off, the chosen day may no longer be on offer
  const date = renewing ? nextAfter(renewing) : days.includes(picked) ? picked : days[0];
  const first = bowlOn(date);
  const what = plural(l.bowls, `${p.name.toLowerCase()} bowl`);

  const edit = (key: keyof Details) => (value: string) => {
    set({ details: { ...details, [key]: value } });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = check(details);
    setErrors(found);
    const bad = Object.keys(found)[0];
    if (bad) form.current?.querySelector<HTMLElement>(`#${bad}`)?.focus();
    else setPaying(true);
  };

  const paid = (paidWith: string) => {
    const who = {
      name: details.name.trim(),
      phone: cleanPhone(details.phone),
      address: `${details.address.trim()}, Chennai ${details.pincode.trim()}`,
    };
    set({
      order: { id: newOrderId(), what, bowls: l.bowls, total, date, renewal: !!renewing, paidWith, ...who },
      // a single bowl is a one-off, so it leaves any running plan alone
      ...(renewing
        ? { plan: renew(renewing, l.id, l.bowls) }
        : l.bowls > 1 && {
          plan: { lengthId: l.id, protein: p.id, bowls: l.bowls, start: date, skipped: [], pauses: [], pausedFrom: null, ...who },
        }),
    });
    go('/confirmed');
  };

  return (
    <Page at="/meal-plan" narrow>
      <h1>{renewing ? 'Renew your plan' : 'Where should it go?'}</h1>

      <section className="summary" aria-label="Your order">
        <Round src={first.photo} />
        <p><b>{what}</b><span>{l.bowls > 1 ? `Starts with the ${first.name.toLowerCase()}` : first.name}</span></p>
        <p className="summary__price"><b>{rupees(total)}</b>{!renewing && <a href="#/meal-plan">Change</a>}</p>
      </section>

      <form ref={form} onSubmit={submit} noValidate>
        {renewing ? (
          <>
            <Choice label="How many more?" name="renew" value={renewFor}
              options={LENGTHS.filter((x) => x.bowls > 1).map((x) => ({ id: x.id, body: x.name }))} onChange={setRenewFor} />
            <p className="fine">They follow on from your current bowls, from {longDay(date)}.</p>
          </>
        ) : (
          <>
            <Choice label={l.bowls > 1 ? 'Start on' : 'Deliver on'} name="date" value={date} layout="thirds"
              options={days.map((d) => ({ id: d, body: <span className="date"><b>{weekday(d)}</b>{dayMonth(d)}</span> }))}
              onChange={setPicked} />
            <p className="fine">Delivered {DELIVERY_TIME}. Order by 9 PM for the next day.</p>
          </>
        )}

        <Field id="name" label="Name" autoComplete="name" value={details.name} error={errors.name} onChange={edit('name')} />
        <Field id="phone" label="Mobile number" hint="For delivery updates on WhatsApp." type="tel" autoComplete="tel-national" value={details.phone} error={errors.phone} onChange={edit('phone')} />
        <Field id="address" label="Address" autoComplete="street-address" value={details.address} error={errors.address} onChange={edit('address')} />
        <Field id="pincode" label="Pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" value={details.pincode} error={errors.pincode} onChange={edit('pincode')} />

        <button type="submit" className="btn btn--full">Pay {rupees(total)}</button>
        <p className="fine">Free delivery, tax included. See our <a href="#/policies/refunds">refund policy</a>.</p>
        <p className="notice">Preview only. No money is taken and no food is sent.</p>
      </form>
      {paying && <PaySheet amount={total} onPaid={paid} onClose={() => setPaying(false)} />}
    </Page>
  );
}
