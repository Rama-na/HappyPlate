import { useEffect, useRef } from 'react';
import { useRoute } from './lib/router';
import { Landing } from './pages/Landing';
import { About } from './pages/About';
import { MealPlan } from './pages/MealPlan';
import { Checkout } from './pages/Checkout';
import { Confirmed } from './pages/Confirmed';
import { MyPlan } from './pages/MyPlan';
import { Community, Private, Reservation } from './pages/Reservation';
import { Policies } from './pages/Policies';

function page(route: string) {
  const [, name, sub = ''] = route.split('/');
  switch (name) {
    case 'about': return <About />;
    case 'meal-plan':
    case 'menu': // addresses shared with the client in the first preview
    case 'protein': return <MealPlan />;
    case 'reservation':
      if (sub === 'community') return <Community />;
      if (sub === 'private') return <Private />;
      return <Reservation />;
    case 'checkout': return <Checkout key={sub} isRenewal={sub === 'renew'} />;
    case 'confirmed': return <Confirmed />;
    case 'my-plan':
    case 'plan': return <MyPlan />;
    case 'policies': return <Policies id={sub} />;
    default: return <Landing />;
  }
}

export default function App() {
  const route = useRoute();
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    // tell screen readers the page changed
    const main = document.getElementById('main');
    if (main) { main.tabIndex = -1; main.focus({ preventScroll: true }); }
  }, [route]);

  return page(route);
}
