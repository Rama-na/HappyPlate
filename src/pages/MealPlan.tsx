import { BOWLS, DELIVERY_TIME, LENGTHS, PROTEINS, facts, lengthById, priceOf, proteinById } from '../data/bowls';
import { useTitle } from '../lib/router';
import { plural, rupees, set, useStore } from '../lib/store';
import { Choice, DietMark, Page, Round } from '../ui/ui';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function MealPlan() {
  useTitle('Meal plan | Happy Plate');
  const { protein, length } = useStore();
  const p = proteinById(protein);
  const l = lengthById(length);

  return (
    <>
      <Page at="/meal-plan">
        <h1>Six bowls. One for each day.</h1>
        <p className="lead">Pick your protein once. We put it on a different bowl every day.</p>

        <Choice label="Your protein" name="protein" value={protein} layout="thirds"
          options={PROTEINS.map((x) => ({ id: x.id, body: <><DietMark mark={x.mark} />{x.name}</> }))}
          onChange={(v) => set({ protein: v })} />

        <ol className="bowls">
          {BOWLS.map((b, i) => {
            const f = facts(b, p);
            return (
              <li key={b.name}>
                <Round src={b.photo} />
                <div>
                  <p className="bowls__day">{DAYS[i]}</p>
                  <h2>{b.name}</h2>
                  <p className="bowls__in">{b.inside}, with {p.name.toLowerCase()}</p>
                  <p className="bowls__facts"><b>{f.protein} g</b> protein <span>{f.kcal} kcal</span></p>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="fine">Photos show each bowl before the {p.name.toLowerCase()} goes on.</p>

        <div className="lengths">
          <Choice label="How many?" name="length" value={length} layout="thirds"
            options={LENGTHS.map((x) => ({
              id: x.id,
              body: (
                <>
                  <b>{x.name}</b>
                  <strong>{rupees(x.each[protein])}</strong>
                  <small>{x.bowls > 1 ? 'a bowl' : 'in all'}</small>
                  <small>{x.note}</small>
                </>
              ),
            }))}
            onChange={(v) => set({ length: v })} />
          <p className="fine">
            Delivery is free, {DELIVERY_TIME}. Skip or pause whenever you like. Plans never renew on their own.
            Already with us? <a href="#/my-plan">Manage my plan</a>
          </p>
        </div>
      </Page>
      <div className="bar">
        <div>
          <p aria-live="polite"><b>{rupees(priceOf(l, protein))}</b><span>{plural(l.bowls, `${p.name.toLowerCase()} bowl`)}</span></p>
          <a className="btn" href="#/checkout">Continue</a>
        </div>
      </div>
    </>
  );
}
