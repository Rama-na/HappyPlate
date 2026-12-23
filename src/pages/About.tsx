import closeUp from '../assets/close-up.webp';
import { LEAST_PROTEIN } from '../data/bowls';
import { useTitle } from '../lib/router';
import { Page } from '../ui/ui';

export function About() {
  useTitle('About | Happy Plate');
  return (
    <Page at="/about">
      <div className="about">
        <h1>We make six bowls, and we make them well.</h1>
        <img className="about__photo" src={closeUp} alt="Close-up of spiced grilled protein with egg, sweetcorn, edamame and tomato" width={1340} height={890} />
        <p className="about__lead">
          Happy Plate is a small Chennai kitchen with one long table. By day we deliver bowls with
          enough protein to keep you full. Some evenings we lay the table, for a shared dinner or
          a private one.
        </p>
        <dl className="about__points">
          <div>
            <dt>Protein comes first</dt>
            <dd>Every bowl is built around paneer, egg or chicken, with at least {LEAST_PROTEIN} g of protein. We weigh it, so the number is the same each time.</dd>
          </div>
          <div>
            <dt>Six is enough</dt>
            <dd>One bowl for each day we cook. A short menu means fresher ingredients, less waste, and dishes we have made hundreds of times.</dd>
          </div>
          <div>
            <dt>Cooked that morning</dt>
            <dd>Grains, vegetables and protein are prepared the same day and reach you by 1:30 PM. Nothing is frozen and reheated.</dd>
          </div>
        </dl>
        <div className="about__next">
          <a className="btn" href="#/meal-plan">See the six bowls</a>
          <a className="btn btn--line" href="#/reservation">Dinner at our table</a>
        </div>
      </div>
    </Page>
  );
}
