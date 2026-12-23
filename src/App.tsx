import { Suspense, lazy, useEffect, useRef } from 'react';
import { useRoute } from './shop/router';
import { Landing } from './pages/Landing';
import { Menu } from './pages/Menu';
import { Protein } from './pages/Protein';
import { Checkout } from './pages/Checkout';
import { Confirmed } from './pages/Confirmed';
import { MyPlan } from './pages/MyPlan';
import { Policies } from './pages/Policies';

// The supper club story carries GSAP and Lenis, so it only loads when opened.
const AboutPage = lazy(() => import('./pages/AboutPage'));

function page(route: string) {
  const [, name, sub = ''] = route.split('/');
  switch (name) {
    case 'menu': return <Menu />;
    case 'protein': return <Protein />;
    case 'checkout': return <Checkout key={sub} mode={sub === 'plan' || sub === 'renew' ? sub : 'food'} />;
    case 'confirmed': return <Confirmed />;
    case 'plan': return <MyPlan />;
    case 'policies': return <Policies id={sub} />;
    case 'about': return <Suspense fallback={<div className="loading" />}><AboutPage /></Suspense>;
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
