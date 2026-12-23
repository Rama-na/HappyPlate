import { DELIVERY_TIME } from '../data/bowls';
import { longDay } from '../lib/dates';
import { bowlOn } from '../lib/plan';
import { useTitle } from '../lib/router';
import { rupees, useStore } from '../lib/store';
import { Page, Tick } from '../ui/ui';

export function Confirmed() {
  useTitle('Confirmed | Happy Plate');
  const { order: o } = useStore();

  if (!o) {
    return (
      <Page narrow>
        <h1>No recent order on this phone</h1>
        <p className="lead"><a className="btn" href="#/meal-plan">See the six bowls</a></p>
      </Page>
    );
  }

  const isPlan = o.bowls > 1;
  const first = bowlOn(o.date).name.toLowerCase();
  const when = `${longDay(o.date)}, ${DELIVERY_TIME}`;
  return (
    <Page narrow>
      <Tick />
      <h1>{o.renewal ? 'Your plan is renewed.' : isPlan ? 'Your plan is set.' : 'Your bowl is booked.'}</h1>
      <p className="lead">
        {o.renewal ? 'The new bowls start with the ' : isPlan ? 'It starts with the ' : 'The '}
        {first}{!o.renewal && !isPlan && ' arrives'} on <b>{when}</b>.
      </p>
      <dl className="receipt">
        <div><dt>Order</dt><dd>{o.id}</dd></div>
        <div><dt>{o.what}, delivered</dt><dd>{rupees(o.total)}</dd></div>
        <div><dt>Paid with</dt><dd>{o.paidWith}</dd></div>
        <div><dt>Going to</dt><dd>{o.address}</dd></div>
      </dl>

      <h2>On WhatsApp, to +91 {o.phone}</h2>
      <div className="chat">
        <p>Hi {o.name.split(/\s+/)[0]}, order {o.id} is confirmed: {o.what}.</p>
        <p>{isPlan ? 'Starting' : 'Arriving'} {when}.</p>
        {isPlan && <p>To skip a day, pause or renew, open My plan on our site.</p>}
      </div>
      <p className="notice">Preview only. This order was not sent to a kitchen, and no message goes out yet.</p>
      <a className="btn btn--full" href={isPlan ? '#/my-plan' : '#/meal-plan'}>{isPlan ? 'Open my plan' : 'Get a week of bowls'}</a>
    </Page>
  );
}
