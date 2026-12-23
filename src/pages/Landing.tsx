import tall from '../assets/food/landing-tall.webp';
import wide from '../assets/food/landing-wide.webp';
import { asset } from '../lib/asset';
import { useTitle } from '../shop/router';
import { SocialLinks } from '../shop/ui';

export function Landing() {
  useTitle('Happy Plate: order food or a protein meal plan');
  return (
    <main className="land" id="main">
      <picture>
        <source media="(min-width: 760px) and (min-aspect-ratio: 1/1)" srcSet={wide} />
        <img className="land__photo" src={tall} alt="A brass thali with rice, flatbread and seven small bowls, seen from above" fetchPriority="high" />
      </picture>
      <img className="land__logo" src={asset('logo.png')} alt="Happy Plate" width={88} height={88} />
      <div className="land__body">
        <h1>One meal, or a&nbsp;week of them.</h1>
        <p>Home-style food and high-protein lunches, delivered in Chennai.</p>
        <div className="land__actions">
          <a className="land__btn" href="#/menu">Order</a>
          <a className="land__btn land__btn--gold" href="#/protein">Protein meals</a>
        </div>
        <nav className="land__links" aria-label="More">
          <a href="#/about">About</a>
          <SocialLinks />
        </nav>
      </div>
    </main>
  );
}
