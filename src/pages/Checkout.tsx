import { useRef, useState, type FormEvent } from 'react';
import { FREE_DELIVERY_FROM, SLOTS } from '../data/menu';
import { DIETS, PLANS, PLAN_SLOT, dietName, planById, planPrice } from '../data/protein';
import { dayMonth, longDay, openDays, weekday } from '../shop/dates';
import { nextAfter, renew } from '../shop/plan';
import { PaySheet } from '../shop/PaySheet';
import { go, useTitle } from '../shop/router';
import { cartTotals, changeQty, newOrderId, rupees, set, useShop, type Details } from '../shop/store';
import { Choice, DietMark, ShopHeader, Stepper } from '../shop/ui';

type Errors = Partial<Record<keyof Details, string>>;

const cleanPhone = (s: string) => s.replace(/\D/g, '').replace(/^(?:91|0)(?=\d{10}$)/, '');

function check(d: Details): Errors {
  const e: Errors = {};
  if (!d.name.trim()) e.name = 'Enter your name.';
  if (!/^[6-9]\d{9}$/.test(cleanPhone(d.phone))) e.phone = 'Enter a 10-digit mobile number.';
  if (d.address.trim().length < 8) e.address = 'Enter your door number, street and area.';
  if (!/^\d{6}$/.test(d.pincode.trim())) e.pincode = 'Enter a 6-digit pincode.';
  else if (!d.pincode.trim().startsWith('600')) e.pincode = 'We only deliver in Chennai for now (600 pincodes).';
  return e;
}

/**
 * One page for every kind of order: a basket, a new meal plan, or more meals on
 * the plan the customer already has.
 */
export function Checkout({ mode }: { mode: 'food' | 'plan' | 'renew' }) {
  useTitle('Checkout | Happy Plate');
  const { cart, choice, details, plan: current } = useShop();
  const isPlan = mode !== 'food';
  const renewing = mode === 'renew' ? current : null;
  const days = openDays(6);
  const [picked, setPicked] = useState(days[0]);
  const [slot, setSlot] = useState<string>(SLOTS[0]);
  const [errors, setErrors] = useState<Errors>({});
  const [paying, setPaying] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // left open past the 9 PM cut-off, the chosen day may no longer be on offer
  const date = renewing ? nextAfter(renewing) : days.includes(picked) ? picked : days[0];
  const basket = cartTotals(cart);
  const plan = planById(choice.planId);
  const total = isPlan ? planPrice(plan, choice.diet) : basket.total;

  const edit = (key: keyof Details, value: string) => {
    set({ details: { ...details, [key]: value } });
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = check(details);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) form.current?.querySelector<HTMLElement>(`#${first}`)?.focus();
    else setPaying(true);
  };

  const paid = (paidWith: string) => {
    const name = details.name.trim();
    const phone = cleanPhone(details.phone);
    const address = `${details.address.trim()}, Chennai ${details.pincode.trim()}`;
    set({
      order: {
        id: newOrderId(),
        renewal: !!renewing,
        kind: isPlan ? 'plan' : 'food',
        lines: isPlan
          ? [{ name: `${plan.name} protein plan, ${dietName(choice.diet).toLowerCase()}, ${plan.meals} lunches`, qty: 1, amount: total }]
          : basket.lines.map((l) => ({ name: l.item.name, qty: l.qty, amount: l.qty * l.item.price })),
        delivery: isPlan ? 0 : basket.delivery,
        total, date, slot: isPlan ? PLAN_SLOT : slot, name, phone, address, paidWith,
      },
      ...(isPlan
        ? { plan: renewing ? renew(renewing, plan.id, plan.meals) : { planId: plan.id, diet: choice.diet, meals: plan.meals, start: date, name, phone, address, skipped: [], pauses: [], pausedFrom: null } }
        : { cart: {} }),
    });
    go('/confirmed');
  };

  if (!isPlan && !basket.count) return <Empty />;

  const field = (key: keyof Details, label: string, props: Record<string, string>, hint?: string) => (
    <div className="f">
      <label htmlFor={key}>{label}</label>
      {hint && <p className="f__hint" id={`${key}-hint`}>{hint}</p>}
      {key === 'address'
        ? <textarea id={key} rows={2} value={details[key]} onChange={(e) => edit(key, e.target.value)}
            aria-invalid={!!errors[key]} aria-describedby={`${key}-err`} {...props} />
        : <input id={key} value={details[key]} onChange={(e) => edit(key, e.target.value)}
            aria-invalid={!!errors[key]} aria-describedby={`${hint ? `${key}-hint ` : ''}${key}-err`} {...props} />}
      <p className="f__err" id={`${key}-err`}>{errors[key]}</p>
    </div>
  );

  return (
    <div className="shop">
      <ShopHeader title="Checkout" back={renewing ? '/plan' : isPlan ? '/protein' : '/menu'} />
      <main id="main" className="page page--split">
        <h1 className="sr-only">Checkout</h1>

        <section className="panel" aria-labelledby="sum-h">
          <h2 id="sum-h">{isPlan ? 'Your plan' : 'Your order'}</h2>
          {isPlan ? (
            <>
              <Choice label="Length" name="plan" value={choice.planId}
                options={PLANS.map((p) => ({ id: p.id, name: p.name }))}
                onChange={(planId) => set({ choice: { ...choice, planId } })} />
              {renewing
                ? <p className="fine">{dietName(choice.diet)}, the same as your current plan.</p>
                : <Choice label="I eat" name="diet" value={choice.diet}
                    options={DIETS.map((d) => ({ id: d.id, name: <><DietMark diet={d.id} />{d.name}</> }))}
                    onChange={(diet) => set({ choice: { ...choice, diet } })} />}
              <dl className="sum">
                <div><dt>{plan.meals} lunches at {rupees(plan.perMeal[choice.diet])}</dt><dd>{rupees(total)}</dd></div>
                <div><dt>Delivery</dt><dd>Free</dd></div>
                <div className="sum__total"><dt>Total</dt><dd>{rupees(total)}</dd></div>
              </dl>
            </>
          ) : (
            <>
              <ul className="lines">
                {basket.lines.map(({ item, qty }) => (
                  <li key={item.id}>
                    <DietMark diet={item.diet} />
                    <span className="lines__name">{item.name}</span>
                    <Stepper name={item.name} qty={qty} onChange={(by) => changeQty(item.id, by)} />
                    <span className="lines__amt">{rupees(item.price * qty)}</span>
                  </li>
                ))}
              </ul>
              <dl className="sum">
                <div><dt>Items</dt><dd>{rupees(basket.food)}</dd></div>
                <div><dt>Delivery</dt><dd>{basket.delivery ? rupees(basket.delivery) : 'Free'}</dd></div>
                <div className="sum__total"><dt>Total</dt><dd>{rupees(total)}</dd></div>
              </dl>
              {basket.delivery > 0 && (
                <p className="fine">Add {rupees(FREE_DELIVERY_FROM - basket.food)} more for free delivery.</p>
              )}
            </>
          )}
        </section>

        <form ref={form} className="panel" onSubmit={submit} noValidate>
          <h2>{renewing ? 'Your details' : isPlan ? 'Where and when to start' : 'Where and when'}</h2>
          {field('name', 'Name', { autoComplete: 'name' })}
          {field('phone', 'Mobile number', { type: 'tel', inputMode: 'tel', autoComplete: 'tel-national' }, 'Your order updates come here on WhatsApp.')}
          {field('address', 'Address', { autoComplete: 'street-address' })}
          {field('pincode', 'Pincode', { inputMode: 'numeric', autoComplete: 'postal-code', maxLength: '6' })}

          {!renewing && <Choice label={isPlan ? 'First lunch on' : 'Delivery day'} name="date" value={date}
            options={days.map((d) => ({ id: d, name: <span className="datechip"><b>{weekday(d)}</b>{dayMonth(d)}</span> }))}
            onChange={setPicked} />}
          {isPlan
            ? (
              <p className="fine">
                {renewing
                  ? `The new lunches follow on from your current ones, from ${longDay(date)}.`
                  : `Lunch arrives ${PLAN_SLOT}, Monday to Saturday.`}
              </p>
            )
            : <Choice label="Time" name="slot" value={slot} options={SLOTS.map((s) => ({ id: s as string, name: s }))} onChange={setSlot} />}

          <div className="bar bar--pay">
            <div className="bar__in">
              <p className="bar__sum"><strong>{rupees(total)}</strong><span>{isPlan ? 'Starts' : 'For'} {longDay(date)}</span></p>
              <button type="submit" className="cta">Pay now</button>
            </div>
          </div>
          <p className="notice">Preview only. No money is taken and no food is sent.</p>
          <p className="fine">By paying you accept our <a href="#/policies/refunds">refund</a> and <a href="#/policies/delivery">delivery</a> policies.</p>
        </form>
      </main>
      {paying && <PaySheet amount={total} onPaid={paid} onClose={() => setPaying(false)} />}
    </div>
  );
}

function Empty() {
  return (
    <div className="shop">
      <ShopHeader title="Checkout" back="/menu" />
      <main id="main" className="page page--narrow empty">
        <h1 className="page__h">Nothing to check out yet</h1>
        <p className="page__p">Add a dish from the menu and it will show up here.</p>
        <a className="cta" href="#/menu">See the menu</a>
      </main>
    </div>
  );
}
