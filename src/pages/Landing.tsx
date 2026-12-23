import tall from '../assets/landing-tall.webp';
import wide from '../assets/landing-wide.webp';
import logo from '../assets/logo.webp';
import { LEAST_PROTEIN, LOWEST_PRICE } from '../data/bowls';
import { useTitle } from '../lib/router';
import { rupees } from '../lib/store';

export function Landing() {
  useTitle('Happy Plate: one good bowl a day');
  return (
    <main className="land" id="main">
      <picture>
        <source media="(min-width: 760px) and (min-aspect-ratio: 1/1)" srcSet={wide} />
        <img className="land__photo" src={tall} alt="A bowl of spiced grilled protein, boiled egg, sweetcorn, tomato, cucumber and red cabbage, seen from above" fetchPriority="high" />
      </picture>
      <img className="land__logo" src={logo} alt="Happy Plate" width={72} height={72} />
      <div className="land__body">
        <h1>One good bowl a&nbsp;day.</h1>
        <p>Fresh, high-protein lunches delivered in Chennai. Six bowls, each with at least {LEAST_PROTEIN} g of protein.</p>
        <nav aria-label="Main">
          <a href="#/about"><b>About</b><span>How we cook</span></a>
          <a className="is-main" href="#/meal-plan"><b>Meal plan</b><span>From {rupees(LOWEST_PRICE)} a bowl</span></a>
          <a href="#/reservation"><b>Reservation</b><span>Dinner at our table</span></a>
        </nav>
      </div>
    </main>
  );
}
