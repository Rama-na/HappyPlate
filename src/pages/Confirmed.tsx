import { longDay } from '../shop/dates';
import { useTitle } from '../shop/router';
import { rupees, useShop, type Order } from '../shop/store';
import { ShopFooter, ShopHeader } from '../shop/ui';

const message = (o: Order): string[] => [
  `Hi ${o.name.split(/\s+/)[0]}, your Happy Plate ${o.kind === 'plan' ? 'plan' : 'order'} ${o.id} is confirmed.`,
  o.lines.map((l) => (o.kind === 'plan' ? l.name : `${l.qty} × ${l.name}`)).join('\n'),
  `${o.renewal ? 'New lunches from' : o.kind === 'plan' ? 'First lunch' : 'Arriving'}: ${longDay(o.date)}, ${o.slot}`,
  `Paid: ${rupees(o.total)}`,
];

export function Confirmed() {
  useTitle('Order confirmed | Happy Plate');
  const { order: o } = useShop();

  if (!o) {
    return (
      <div className="shop">
        <ShopHeader title="Your order" />
        <main id="main" className="page page--narrow empty">
          <h1 className="page__h">No recent order on this phone</h1>
          <a className="cta" href="#/menu">See the menu</a>
        </main>
      </div>
    );
  }

  const isPlan = o.kind === 'plan';
  return (
    <div className="shop">
      <ShopHeader title={`Order ${o.id}`} />
      <main id="main" className="page page--narrow">
        <svg className="tick" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true">
          <circle cx="32" cy="32" r="29" /><path d="M20 33l8.500 8.500L45 24" />
        </svg>
        <h1 className="page__h">{o.renewal ? 'Your plan is renewed.' : isPlan ? 'Your plan is set.' : 'Your order is in.'}</h1>
        <p className="page__p">
          {o.renewal ? 'The new lunches start' : isPlan ? 'First lunch arrives' : 'It arrives'} <strong>{longDay(o.date)}</strong>, {o.slot}.
        </p>

        <section className="panel" aria-label="Receipt">
          <dl className="sum">
            {o.lines.map((l) => (
              <div key={l.name}><dt>{isPlan ? l.name : `${l.qty} × ${l.name}`}</dt><dd>{rupees(l.amount)}</dd></div>
            ))}
            <div><dt>Delivery</dt><dd>{o.delivery ? rupees(o.delivery) : 'Free'}</dd></div>
            <div className="sum__total"><dt>Paid with {o.paidWith === 'Card' ? 'card' : o.paidWith}</dt><dd>{rupees(o.total)}</dd></div>
          </dl>
          <p className="fine">Going to {o.address}</p>
        </section>

        <section className="wa" aria-labelledby="wa-h">
          <h2 id="wa-h">The WhatsApp message to +91 {o.phone}</h2>
          <div className="wa__bubble">{message(o).map((t) => <p key={t}>{t}</p>)}</div>
          <p className="notice">Preview only. This order was not sent to a kitchen, and no message goes out yet.</p>
        </section>

        {isPlan
          ? <a className="cta cta--full" href="#/plan">Manage my plan</a>
          : <a className="cta cta--full" href="#/menu">Order something else</a>}
      </main>
      <ShopFooter />
    </div>
  );
}
