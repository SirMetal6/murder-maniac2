import { useEffect, useRef, useState } from 'react';
import { Enter } from './pages/Enter';
import { Home } from './pages/Home';
import { RoleIcon } from './ui/Icon';

export type Route = 'home' | 'enter';

export const routeFrom = (hash: string): Route => (hash === '#/entra' ? 'enter' : 'home');

export function App() {
  const [route, setRoute] = useState<Route>(() => routeFrom(location.hash));
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const change = () => {
      setRoute(routeFrom(location.hash));
      scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    };
    addEventListener('hashchange', change);
    return () => removeEventListener('hashchange', change);
  }, []);

  return (
    <>
      <div className="tape" />
      <header className="wrap">
        <a className="brand" href="#/"><RoleIcon id="maniac" />Murder Maniac</a>
      </header>
      <main ref={main} tabIndex={-1}>{route === 'enter' ? <Enter /> : <Home />}</main>
    </>
  );
}
