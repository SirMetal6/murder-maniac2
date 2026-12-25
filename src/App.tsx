import { useEffect, useRef, useState } from 'react';
import { getToken, isReady } from './game/client';
import { readInvite } from './game/invite';
import { Login } from './game/Login';
import { Play } from './game/Play';
import { Enter } from './pages/Enter';
import { RankingPage } from './pages/Ranking';
import { Home } from './pages/Home';
import { HowTo } from './pages/HowTo';
import { RolesPage } from './pages/Roles';
import { UpdatesPage } from './pages/Updates';
import { useMotion } from './ui/motion';
import { NewVersion } from './ui/version';

export type Route = 'home' | 'enter' | 'play' | 'ranking' | 'updates' | 'howto' | 'roles';

const PAGES: Record<string, Route> = { '#/entra': 'enter', '#/gioco': 'play', '#/classifica': 'ranking', '#/novita': 'updates', '#/come-si-gioca': 'howto', '#/ruoli': 'roles' };
export const routeFrom = (hash: string): Route => (hash.startsWith('#/entra/') ? 'enter' : Object.hasOwn(PAGES, hash) ? PAGES[hash] : 'home');

export function App() {
  const [route, setRoute] = useState<Route>(() => routeFrom(location.hash));
  const motion = useMotion();
  const [round, setRound] = useState(0);
  const [invite, setInvite] = useState(() => readInvite(location.hash));
  const main = useRef<HTMLElement>(null);

  // Il codice non resta nell'indirizzo, dove si vedrebbe o si copierebbe per sbaglio.
  useEffect(() => {
    if (invite) history.replaceState(null, '', '#/entra');
  }, [invite]);

  useEffect(() => {
    const change = () => {
      const next = readInvite(location.hash);
      if (next) setInvite(next);
      setRoute(routeFrom(location.hash));
      scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    };
    // La demo cambia giocatore senza ricaricare la pagina.
    const swap = () => setRound((n) => n + 1);
    addEventListener('hashchange', change);
    addEventListener('mm-session', swap);
    return () => {
      removeEventListener('hashchange', change);
      removeEventListener('mm-session', swap);
    };
  }, []);

  const enter = () => {
    setInvite(null);
    if (location.hash === '#/gioco') setRound((n) => n + 1);
    else location.hash = '#/gioco';
  };

  // Chi ha già una sessione va dritto alla partita; chi non ce l'ha passa dall'ingresso.
  const page = () => {
    if (route === 'home') return <Home />;
    if (route === 'ranking') return <RankingPage />;
    if (route === 'updates') return <UpdatesPage />;
    if (route === 'howto') return <HowTo />;
    if (route === 'roles') return <RolesPage />;
    if (!isReady()) return <Enter />;
    if (invite) return <Login key={`${invite.name}/${invite.code}`} invite={invite} onEnter={enter} onRefuse={enter} />;
    if (!getToken()) return <Login onEnter={enter} />;
    return <Play key={round} onExit={() => setRound((n) => n + 1)} />;
  };

  return (
    <>
      {((route !== 'play' && route !== 'enter') || !isReady() || invite || !getToken()) && <header className={`top${route === 'howto' || route === 'roles' || route === 'updates' ? ' on-night' : ''}`}>
        <a className="brand" href="#/" aria-label="Murder Maniac, home">
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M17 1Q31 13 28 31H4Q1 13 17 1Z" fill="var(--ink)" /><path d="M14 20Q9 17 6 14Q6 22 10 22T14 20ZM18 20Q23 17 26 14Q26 22 22 22T18 20Z" fill="var(--cream)" /></svg>
        </a>
        <button type="button" className="round" aria-label={motion.on ? 'Ferma le animazioni' : 'Riattiva le animazioni'} onClick={motion.toggle}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={motion.on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'} /></svg>
        </button>
      </header>}
      <main ref={main} tabIndex={-1}>{page()}</main>
      <NewVersion />
    </>
  );
}
