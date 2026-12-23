import { useState } from 'react';
import { MENU } from '../data/menu';
import bowl from '../assets/food/p-power.webp';
import { cartTotals, changeQty, rupees, useShop } from '../shop/store';
import { useTitle } from '../shop/router';
import { DietMark, ShopFooter, ShopHeader, Stepper } from '../shop/ui';

const jump = (id: string) => {
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById(id)?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
};

export function Menu() {
  useTitle('Menu | Happy Plate');
  const { cart } = useShop();
  const [vegOnly, setVegOnly] = useState(false);
  const { count, food } = cartTotals(cart);

  const sections = MENU
    .map((c) => ({ ...c, items: vegOnly ? c.items.filter((i) => i.diet === 'veg') : c.items }))
    .filter((c) => c.items.length);

  return (
    <div className="shop">
      <ShopHeader title="Menu" />
      <main id="main" className="page page--wide">
        <h1 className="page__h">What would you like?</h1>

        <div className="tiles">
          {MENU.map((c) => (
            <button key={c.id} type="button" className="tile" onClick={() => jump(c.id)}>
              <img src={c.photo} alt="" width={640} height={480} />
              <span>{c.name}</span>
            </button>
          ))}
          <a className="tile" href="#/protein">
            <img src={bowl} alt="" width={640} height={480} />
            <span>Protein meal plans</span>
          </a>
        </div>

        <label className="switch">
          <input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} />
          <span className="switch__track" aria-hidden="true" />
          Veg only
        </label>

        {sections.map((c) => (
          <section key={c.id} id={c.id} className="cat">
            <h2>{c.name}</h2>
            <ul className="items">
              {c.items.map((i) => (
                <li key={i.id} className="item">
                  <div className="item__text">
                    <DietMark diet={i.diet} />
                    <h3>{i.name}</h3>
                    <p className="item__price">{rupees(i.price)}</p>
                    <p className="item__about">{i.about}</p>
                  </div>
                  <div className="item__side">
                    <img src={i.photo} alt="" width={640} height={480} loading="lazy" />
                    <Stepper name={i.name} qty={cart[i.id] ?? 0} onChange={(by) => changeQty(i.id, by)} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
      <ShopFooter />

      <div className="bar">
        <div className="bar__in">
          <p className="bar__sum" aria-live="polite">
            <strong>{rupees(food)}</strong>
            <span>{count ? `${count} ${count === 1 ? 'item' : 'items'}` : 'Nothing added yet'}</span>
          </p>
          {count
            ? <a className="cta" href="#/checkout">Checkout</a>
            : <span className="cta is-off" aria-hidden="true">Checkout</span>}
        </div>
      </div>
    </div>
  );
}
