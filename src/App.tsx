import { useEffect, useRef, useState } from 'react';
import { Enter } from './pages/Enter';
import { Home } from './pages/Home';
import { useMotion } from './ui/motion';

export type Route = 'home' | 'enter';

export const routeFrom = (hash: string): Route => (hash === '#/entra' ? 'enter' : 'home');

export function App() {
  const [route, setRoute] = useState<Route>(() => routeFrom(location.hash));
  const motion = useMotion();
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
      <header className="top">
        <a className="brand" href="#/" aria-label="Murder Maniac, home">
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M17 1Q31 13 28 31H4Q1 13 17 1Z" fill="var(--ink)" /><path d="M14 20Q9 17 6 14Q6 22 10 22T14 20ZM18 20Q23 17 26 14Q26 22 22 22T18 20Z" fill="var(--cream)" /></svg>
        </a>
        <button type="button" className="round" aria-label={motion.on ? 'Ferma le animazioni' : 'Riattiva le animazioni'} onClick={motion.toggle}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={motion.on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'} /></svg>
        </button>
      </header>
      <main ref={main} tabIndex={-1}>{route === 'enter' ? <Enter /> : <Home />}</main>
    </>
  );
}
