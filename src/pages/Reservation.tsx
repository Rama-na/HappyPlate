import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import communitySmall from '../assets/community-900.webp';
import communityPhoto from '../assets/community-1320.webp';
import privatePhoto from '../assets/private-960.webp';
import { EVENINGS, PRIVATE_SEATS } from '../data/evenings';
import { addDays, dayMonth, longDay, today, weekday } from '../lib/dates';
import { isConnected, sendReservation, type Reservation as Sent } from '../lib/reservation';
import { useTitle } from '../lib/router';
import { cleanPhone, isPhone, plural, rupees } from '../lib/store';
import { Choice, Field, Page, Tick } from '../ui/ui';

const COMMUNITY = { src: communityPhoto, srcSet: `${communitySmall} 900w, ${communityPhoto} 1320w`, width: 1320, height: 800 };
const PRIVATE = { src: privatePhoto, srcSet: undefined, width: 960, height: 590 };

/** Two ways to eat with us. Each opens its own short form. */
export function Reservation() {
  useTitle('Reservation | Happy Plate');
  return (
    <Page at="/reservation">
      <h1>Come to the table.</h1>
      <p className="lead">Join a shared evening, or have the room to yourselves.</p>
      <div className="tables">
        <a href="#/reservation/community">
          <img {...COMMUNITY} sizes="(min-width: 760px) 50vw, 100vw" alt="" />
          <h2>Community dining</h2>
          <span>One long table, shared with people you haven&rsquo;t met yet</span>
        </a>
        <a href="#/reservation/private">
          <img {...PRIVATE} alt="" />
          <h2>Private dinner</h2>
          <span>The whole table for your own group, on a day you choose</span>
        </a>
      </div>
    </Page>
  );
}

function Seats({ label, count, least, most, onChange }: {
  label: string; count: number; least: number; most: number; onChange: (n: number) => void;
}) {
  return (
    <div className="seats" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" aria-label="One fewer" disabled={count <= least} onClick={() => onChange(count - 1)}>−</button>
      <b aria-live="polite">{count}</b>
      <button type="button" aria-label="One more" disabled={count >= most} onClick={() => onChange(count + 1)}>+</button>
    </div>
  );
}

type Booking = Pick<Sent, 'kind' | 'dinner' | 'seats' | 'waitlist'>;

/** The part both forms share: who you are, sending it, and what happens next. */
function BookingForm({ photo, alt, title, lead, noteLabel, button, fine, booking, invalid, done, children }: {
  photo: typeof COMMUNITY | typeof PRIVATE;
  alt: string;
  title: string;
  lead: string;
  noteLabel: string;
  button: string;
  fine: string;
  booking: Booking;
  /** id of a field above that still needs attention, if any */
  invalid?: () => string | undefined;
  done: { title: string; when: string; next: string };
  children: ReactNode;
}) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [state, setState] = useState<'form' | 'sending' | 'failed' | 'done'>('form');
  const form = useRef<HTMLFormElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (state === 'done') { window.scrollTo(0, 0); heading.current?.focus({ preventScroll: true }); }
  }, [state]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = {
      name: name.trim() ? undefined : 'Enter your name.',
      phone: isPhone(phone) ? undefined : 'Enter a 10-digit mobile number.',
    };
    setErrors(found);
    const bad = invalid?.() ?? (found.name ? 'r-name' : found.phone ? 'r-phone' : undefined);
    if (bad) { form.current?.querySelector<HTMLElement>(`#${bad}`)?.focus(); return; }
    setState('sending');
    try {
      await sendReservation({
        ...booking, fullName: name.trim(), whatsapp: cleanPhone(phone), allergies: note.trim(),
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
        <h1 ref={heading} tabIndex={-1}>{done.title}</h1>
        <p className="lead">{done.when}. {done.next} +91 {cleanPhone(phone)}.</p>
        {!isConnected && <p className="notice">Preview only. This was not sent to anyone.</p>}
        <a className="btn" href="#/">Back to home</a>
      </Page>
    );
  }

  return (
    <Page at="/reservation">
      <a className="back" href="#/reservation">All reservations</a>
      <div className="reserve">
        <img className="reserve__photo" {...photo} sizes="(min-width: 860px) 50vw, 100vw" alt={alt} />
        <div>
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
          <form ref={form} onSubmit={submit} noValidate>
            {children}
            <Field id="r-name" label="Name" autoComplete="name" value={name} error={errors.name}
              onChange={(v) => { setName(v); setErrors({ ...errors, name: undefined }); }} />
            <Field id="r-phone" label="Mobile number" hint="We reply on WhatsApp." type="tel" autoComplete="tel-national" value={phone} error={errors.phone}
              onChange={(v) => { setPhone(v); setErrors({ ...errors, phone: undefined }); }} />
            <Field id="r-note" label={noteLabel} value={note} onChange={setNote} />
            <input ref={trap} className="trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            {state === 'failed' && <p className="field__err" role="alert">That didn’t go through. Check your connection and try again.</p>}
            <button type="submit" className="btn btn--full" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : button}</button>
            <p className="fine">{fine}</p>
          </form>
        </div>
      </div>
    </Page>
  );
}

export function Community() {
  useTitle('Community dining | Happy Plate');
  const open = EVENINGS.filter((e) => e.date >= today());
  const [date, setDate] = useState(open[0]?.date ?? '');
  const [seats, setSeats] = useState(2);
  const evening = open.find((e) => e.date === date);

  if (!evening) {
    return (
      <Page at="/reservation" narrow>
        <h1>New dates are on the way.</h1>
        <p className="lead">There are no shared evenings open right now. You can still ask for a private dinner.</p>
        <a className="btn" href="#/reservation/private">Private dinner</a>
      </Page>
    );
  }

  const waitlist = evening.seatsLeft === 0;
  const most = waitlist ? 6 : Math.min(6, evening.seatsLeft);
  const count = Math.min(seats, most);

  return (
    <BookingForm
      photo={COMMUNITY} alt="Our long table laid for dinner beside rose-patterned wallpaper"
      title="Community dining" lead="One long table and four light courses. Come alone or bring friends."
      noteLabel="Allergies or food preferences (optional)"
      button={waitlist ? 'Join the waitlist' : `Reserve ${plural(count, 'seat')}`}
      fine="Nothing to pay now. You pay on the evening."
      booking={{ kind: 'Community dining', dinner: evening.date, seats: String(count), waitlist: waitlist ? 'Yes' : 'No' }}
      done={{
        title: waitlist ? 'You’re on the waitlist.' : `${plural(count, 'seat')} held for you.`,
        when: `${longDay(evening.date)}, ${evening.time}`,
        next: waitlist ? 'If a seat opens, we’ll message' : 'We’ll confirm on WhatsApp, at',
      }}
    >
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
      <Seats label="Seats" count={count} least={1} most={most} onChange={setSeats} />
    </BookingForm>
  );
}

export function Private() {
  useTitle('Private dinner | Happy Plate');
  const [date, setDate] = useState('');
  const [error, setError] = useState('');
  const [guests, setGuests] = useState(6);
  const earliest = addDays(today(), 3);

  const invalid = () => {
    const problem = !date ? 'Choose a date.' : date < earliest ? `Choose ${dayMonth(earliest)} or later, so we have time to plan.` : '';
    setError(problem);
    return problem ? 'r-date' : undefined;
  };

  return (
    <BookingForm
      photo={PRIVATE} alt="Lilies in a brass vase at the centre of our table"
      title="Private dinner" lead="A birthday, a team, or just your favourite people. The table is yours for the evening."
      noteLabel="The occasion, or any allergies (optional)"
      button="Ask for this date"
      fine="Nothing to pay now. We send a menu and price for your group first."
      booking={{ kind: 'Private dinner', dinner: date, seats: String(guests), waitlist: 'No' }}
      invalid={invalid}
      done={{
        title: 'Your request is in.',
        when: date ? `Dinner for ${guests} on ${longDay(date)}` : '',
        next: 'We’ll check the date and reply on WhatsApp, at',
      }}
    >
      <Field id="r-date" label="Date" type="date" min={earliest} value={date} error={error}
        onChange={(v) => { setDate(v); setError(''); }} />
      <Seats label="Guests" count={guests} least={PRIVATE_SEATS.least} most={PRIVATE_SEATS.most} onChange={setGuests} />
    </BookingForm>
  );
}
