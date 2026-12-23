import { DIETS, PLANS, PLAN_SLOT, WEEK, planPrice, type PlanId } from '../data/protein';
import { dayMonth, thisWeek, today, weekday } from '../shop/dates';
import { go, useTitle } from '../shop/router';
import { rupees, set, useShop } from '../shop/store';
import { Choice, DietMark, ShopFooter, ShopHeader } from '../shop/ui';

export function Protein() {
  useTitle('Protein meals | Happy Plate');
  const { choice } = useShop();
  const { diet } = choice;
  const days = thisWeek();
  const now = today();
  const [weekly, monthly] = PLANS;
  const saving = (weekly.perMeal[diet] - monthly.perMeal[diet]) * monthly.meals;

  const start = (planId: PlanId) => { set({ choice: { planId, diet } }); go('/checkout/plan'); };

  return (
    <div className="shop">
      <ShopHeader title="Protein meals" />
      <main id="main" className="page page--wide">
        <h1 className="page__h">A high-protein lunch, Monday to Saturday.</h1>
        <p className="page__p">
          Pick a plan, pay once, and lunch arrives between {PLAN_SLOT.replace(' to ', ' and ')}.
          Already with us? <a href="#/plan">See my plan</a>
        </p>

        <Choice
          label="I eat" name="diet" value={diet}
          options={DIETS.map((d) => ({ id: d.id, name: <><DietMark diet={d.id} />{d.name}</> }))}
          onChange={(d) => set({ choice: { ...choice, diet: d } })}
        />

        <section className="cat" aria-labelledby="week-h">
          <h2 id="week-h">This week&rsquo;s menu</h2>
          <ol className="week">
            {WEEK[diet].map((m, i) => (
              <li key={m.name} className={`day${days[i] === now ? ' is-today' : ''}`}>
                <img src={m.photo} alt="" width={640} height={480} loading="lazy" />
                <div>
                  <p className="day__when">{weekday(days[i])} {dayMonth(days[i])}{days[i] === now && ', today'}</p>
                  <h3>{m.name}</h3>
                  <p className="day__facts"><strong>{m.protein} g protein</strong> {m.kcal} kcal</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="cat" aria-labelledby="plans-h">
          <h2 id="plans-h">Choose a plan</h2>
          <div className="plans">
            {PLANS.map((p) => (
              <article key={p.id} className={`plan plan--${p.id}`}>
                <div className="plan__head">
                  <h3>{p.name}</h3>
                  {p.id === 'monthly' && <p className="plan__tag">Saves {rupees(saving)}</p>}
                </div>
                <p className="plan__len">{p.length}</p>
                <p className="plan__price"><strong>{rupees(p.perMeal[diet])}</strong> a meal</p>
                <ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
                <button type="button" className="cta cta--full" onClick={() => start(p.id)}>
                  Start for {rupees(planPrice(p, diet))}
                </button>
              </article>
            ))}
          </div>
          <p className="fine">You pay once. We send a WhatsApp reminder before it ends, and nothing renews on its own.</p>
        </section>
      </main>
      <ShopFooter />
    </div>
  );
}
