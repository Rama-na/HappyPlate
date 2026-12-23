import { useEffect, useRef, useState, type FormEvent } from 'react';
import photoSmall from '../assets/table-900.webp';
import photo from '../assets/table-1320.webp';
import { EVENINGS } from '../data/evenings';
import { dayMonth, longDay, today, weekday } from '../lib/dates';
import { isConnected, sendReservation } from '../lib/reservation';
import { useTitle } from '../lib/router';
import { cleanPhone, isPhone, plural, rupees } from '../lib/store';
import { Choice, Field, Page, Tick } from '../ui/ui';

const MAX_SEATS = 6;

export function Reservation() {
  useTitle('Reservation | Happy Plate');
  const open = EVENINGS.filter((e) => e.date >= today());
  const [date, setDate] = useState(open[0]?.date ?? '');
  const [seats, setSeats] = useState(2);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [state, setState] = useState<'form' | 'sending' | 'failed' | 'done'>('form');
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const done = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state === 'done') { window.scrollTo(0, 0); done.current?.focus({ preventScroll: true }); }
  }, [state]);

  const evening = open.find((e) => e.date === date);

  if (!evening) {
    return (
      <Page at="/reservation" narrow>
        <h1>New dinner dates are on the way.</h1>
        <p className="lead">There are no evenings open right now. Our bowls are delivered six days a week.</p>
        <a className="btn" href="#/meal-plan">See the six bowls</a>
      </Page>
    );
  }

  const waitlist = evening.seatsLeft === 0;
  const most = waitlist ? MAX_SEATS : Math.min(MAX_SEATS, evening.seatsLeft);
  const count = Math.min(seats, most);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = {
      name: name.trim() ? undefined : 'Enter your name.',
      phone: isPhone(phone) ? undefined : 'Enter a 10-digit mobile number.',
    };
    setErrors(found);
    if (found.name || found.phone) {
      form.current?.querySelector<HTMLElement>(found.name ? '#r-name' : '#r-phone')?.focus();
      return;
    }
    setState('sending');
    try {
      await sendReservation({
        fullName: name.trim(), whatsapp: cleanPhone(phone), allergies: note.trim(),
        dinner: evening.date, seats: String(count), waitlist: waitlist ? 'Yes' : 'No',
        website: trap.current?.value ?? '',
      });
      setState('done');
    } catch {
      setState('failed');
    }
  };

  if (state === 'done') {
    return (
      <Page at="/reservation" narrow>
        <Tick />
        <h1 ref={done} tabIndex={-1}>{waitlist ? 'You’re on the waitlist.' : `${plural(count, 'seat')} held for you.`}</h1>
        <p className="lead">
          {longDay(evening.date)}, {evening.time}.{' '}
          {waitlist ? 'If a seat opens, we’ll message' : 'We’ll confirm on WhatsApp, at'} +91 {cleanPhone(phone)}.
        </p>
        {!isConnected && <p className="notice">Preview only. This reservation was not sent to anyone.</p>}
        <a className="btn" href="#/">Back to home</a>
      </Page>
    );
  }

  return (
    <Page at="/reservation">
      <div className="reserve">
        <img className="reserve__photo" src={photo} srcSet={`${photoSmall} 900w, ${photo} 1320w`} sizes="(min-width: 860px) 50vw, 100vw"
          alt="Our long table laid for dinner, with lilies in front of a softly lit arch" width={1320} height={1164} />
        <div>
          <h1>Dinner at our table.</h1>
          <p className="lead">Some evenings we lay one long table and serve four light courses. Come alone or bring friends.</p>

          <form ref={form} onSubmit={submit} noValidate>
            <Choice label="Evening" name="evening" value={date} layout="list" onChange={setDate}
              options={open.map((e) => ({
                id: e.date,
                body: (
                  <>
                    <b>{weekday(e.date)} {dayMonth(e.date)}, {e.time}</b>
                    <small>{rupees(e.price)} a person</small>
                    <em>{e.seatsLeft ? `${e.seatsLeft} left` : 'Waitlist'}</em>
                  </>
                ),
              }))} />

            <div className="seats" role="group" aria-label="Seats">
              <span>Seats</span>
              <button type="button" aria-label="One seat fewer" disabled={count <= 1} onClick={() => setSeats(count - 1)}>−</button>
              <b aria-live="polite">{count}</b>
              <button type="button" aria-label="One seat more" disabled={count >= most} onClick={() => setSeats(count + 1)}>+</button>
            </div>

            <Field id="r-name" label="Name" autoComplete="name" value={name} error={errors.name}
              onChange={(v) => { setName(v); setErrors({ ...errors, name: undefined }); }} />
            <Field id="r-phone" label="Mobile number" hint="We confirm your seats on WhatsApp." type="tel" autoComplete="tel-national" value={phone} error={errors.phone}
              onChange={(v) => { setPhone(v); setErrors({ ...errors, phone: undefined }); }} />
            <Field id="r-note" label="Allergies or food preferences (optional)" value={note} onChange={setNote} />
            <input ref={trap} className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            {state === 'failed' && <p className="field__err" role="alert">That didn’t go through. Check your connection and try again.</p>}
            <button type="submit" className="btn btn--full" disabled={state === 'sending'}>
              {state === 'sending' ? 'Sending' : waitlist ? 'Join the waitlist' : `Reserve ${plural(count, 'seat')}`}
            </button>
            <p className="fine">Nothing to pay now. You pay on the evening.</p>
          </form>
        </div>
      </div>
    </Page>
  );
}
