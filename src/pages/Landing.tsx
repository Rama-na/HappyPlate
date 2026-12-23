import photoSmall from '../assets/table-900.webp';
import photo from '../assets/table-1320.webp';
import logo from '../assets/logo.webp';
import { LOWEST_PRICE } from '../data/bowls';
import { useTitle } from '../lib/router';
import { rupees } from '../lib/store';

export function Landing() {
  useTitle('Happy Plate: an invitation to slow down');
  return (
    <main className="land" id="main">
      <img className="land__photo" src={photo} srcSet={`${photoSmall} 900w, ${photo} 1320w`} sizes="(max-width: 759px) 180vw, 100vw"
        alt="The Happy Plate table laid for dinner, with lilies in front of a softly lit arch" fetchPriority="high" />
      <img className="land__logo" src={logo} alt="Happy Plate" width={72} height={72} />
      <div className="land__body">
        <h1>An invitation to slow&nbsp;down.</h1>
        <p>Fresh, high-protein bowls delivered in Chennai, and dinners at our own table.</p>
        <nav aria-label="Main">
          <a href="#/about"><b>About</b><span>How we cook</span></a>
          <a className="is-main" href="#/meal-plan"><b>Meal plan</b><span>From {rupees(LOWEST_PRICE)} a bowl</span></a>
          <a href="#/reservation"><b>Reservation</b><span>Shared or private</span></a>
        </nav>
      </div>
    </main>
  );
}
