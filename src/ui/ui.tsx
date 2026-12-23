import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import logo from '../assets/logo.webp';
import { SITE } from '../data/site';

/** The only navigation on the site, the same three links on every page. */
export const NAV = [
  { path: '/about', name: 'About' },
  { path: '/meal-plan', name: 'Meal plan' },
  { path: '/reservation', name: 'Reservation' },
] as const;

export function Page({ at, narrow, children }: { at?: string; narrow?: boolean; children: ReactNode }) {
  return (
    <div className="site">
      <header className="top">
        <a className="top__logo" href="#/" aria-label="Happy Plate, home"><img src={logo} alt="" width={52} height={52} /></a>
        <nav aria-label="Main">
          {NAV.map((n) => (
            <a key={n.path} href={`#${n.path}`} aria-current={at === n.path ? 'page' : undefined}>{n.name}</a>
          ))}
        </nav>
      </header>
      <main id="main" className={narrow ? 'page page--narrow' : 'page'}>{children}</main>
      <Footer />
    </div>
  );
}

function Footer() {
  const [note, setNote] = useState('');
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(''), 3200);
    return () => clearTimeout(t);
  }, [note]);

  const social = [
    { name: 'Instagram', href: SITE.instagram },
    { name: 'WhatsApp', href: SITE.whatsapp && `https://wa.me/${SITE.whatsapp}` },
  ];
  return (
    <footer className="foot">
      <nav aria-label="More">
        <a href="#/my-plan">My plan</a>
        <a href="#/policies/refunds">Policies</a>
        {social.map((l) => l.href
          ? <a key={l.name} href={l.href} target="_blank" rel="noreferrer noopener">{l.name}</a>
          : (
            <button key={l.name} type="button" onClick={() => setNote(`${l.name} opens here once the account is added.`)}>
              {l.name}
            </button>
          ))}
      </nav>
      <p>Preview site. Bowls, prices, nutrition figures, dates and food photos are samples.</p>
      <span className={`toast${note ? ' is-on' : ''}`} role="status">{note}</span>
    </footer>
  );
}

const MARK = { veg: 'Vegetarian', egg: 'Contains egg', nonveg: 'Non-vegetarian' };

/** The square-and-dot mark Indian packaging uses. */
export function DietMark({ mark }: { mark: keyof typeof MARK }) {
  return <span className={`diet diet--${mark}`} role="img" aria-label={MARK[mark]} />;
}

/** A bowl is always shown as a full circle, seen from above. */
export function Round({ src, className = '' }: { src: string; className?: string }) {
  return <span className={`round ${className}`}><img src={src} alt="" width={560} height={560} loading="lazy" /></span>;
}

/** Pick exactly one, as large tap targets. */
export function Choice<T extends string>({ label, name, value, options, onChange, layout = 'row' }: {
  label: string;
  name: string;
  value: T;
  options: { id: T; body: ReactNode }[];
  onChange: (v: T) => void;
  layout?: 'row' | 'thirds' | 'list';
}) {
  return (
    <fieldset className={`choice choice--${layout}`}>
      <legend>{label}</legend>
      <div>
        {options.map((o) => (
          <label key={o.id}>
            <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>{o.body}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
};

export function Field({ id, label, error, hint, onChange, ...rest }: FieldProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="field__hint" id={`${id}-hint`}>{hint}</p>}
      <input id={id} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error}
        aria-describedby={`${hint ? `${id}-hint ` : ''}${id}-err`} {...rest} />
      <p className="field__err" id={`${id}-err`}>{error}</p>
    </div>
  );
}

export function Tick() {
  return (
    <svg className="tick" viewBox="0 0 64 64" width="60" height="60" aria-hidden="true">
      <circle cx="32" cy="32" r="30" /><path d="M20 33l8.500 8.500L45 24" />
    </svg>
  );
}
