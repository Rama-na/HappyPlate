import { useEffect, useState, type ReactNode } from 'react';
import type { Diet } from '../data/menu';
import { SITE } from '../data/site';
import { asset } from '../lib/asset';

const DIET_LABEL: Record<Diet, string> = { veg: 'Vegetarian', egg: 'Contains egg', nonveg: 'Non-vegetarian' };

/** The square-and-dot mark Indian packaging uses. */
export function DietMark({ diet }: { diet: Diet }) {
  return <span className={`diet diet--${diet}`} role="img" aria-label={DIET_LABEL[diet]} />;
}

export function Stepper({ name, qty, onChange }: { name: string; qty: number; onChange: (by: number) => void }) {
  if (!qty) {
    return (
      <button type="button" className="add" onClick={() => onChange(1)} aria-label={`Add ${name}`}>ADD</button>
    );
  }
  return (
    <div className="stepper" role="group" aria-label={`${name} quantity`}>
      <button type="button" onClick={() => onChange(-1)} aria-label={`One less ${name}`}>−</button>
      <span aria-live="polite">{qty}</span>
      <button type="button" onClick={() => onChange(1)} aria-label={`One more ${name}`}>+</button>
    </div>
  );
}

/** Pick exactly one of a few options, as large tap targets. */
export function Choice<T extends string>({ label, name, value, options, onChange }: {
  label: string;
  name: string;
  value: T;
  options: { id: T; name: ReactNode }[];
  onChange: (v: T) => void;
}) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div className="choice__row">
        {options.map((o) => (
          <label key={o.id} className="choice__opt">
            <input type="radio" name={name} checked={value === o.id} onChange={() => onChange(o.id)} />
            <span>{o.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ShopHeader({ title, back = '/' }: { title: string; back?: string }) {
  return (
    <header className="top">
      <a className="top__back" href={`#${back}`} aria-label="Back">
        <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
      <p className="top__title">{title}</p>
      <a className="top__home" href="#/" aria-label="Happy Plate home">
        <img src={asset('logo.png')} alt="" width={36} height={36} />
      </a>
    </header>
  );
}

/** Instagram and WhatsApp, which explain themselves until the real links are set. */
export function SocialLinks() {
  const [note, setNote] = useState('');
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => setNote(''), 3200);
    return () => clearTimeout(t);
  }, [note]);

  const links = [
    { name: 'Instagram', href: SITE.instagram },
    { name: 'WhatsApp', href: SITE.whatsapp && `https://wa.me/${SITE.whatsapp}` },
  ];
  return (
    <>
      {links.map((l) => l.href
        ? <a key={l.name} href={l.href} target="_blank" rel="noreferrer noopener">{l.name}</a>
        : (
          <button key={l.name} type="button" onClick={() => setNote(`${l.name} opens here once the account is added.`)}>
            {l.name}
          </button>
        ))}
      <span className={`toast${note ? ' is-on' : ''}`} role="status">{note}</span>
    </>
  );
}

export function ShopFooter() {
  return (
    <footer className="foot">
      <p>Preview site. Dishes, prices, nutrition figures and photos are samples.</p>
      <nav aria-label="More">
        <a href="#/plan">My plan</a>
        <a href="#/about">About</a>
        <a href="#/policies/refunds">Policies</a>
        <SocialLinks />
      </nav>
    </footer>
  );
}
