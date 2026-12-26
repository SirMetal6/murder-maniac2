import { useEffect, useRef, useState } from 'react';
import { getToken, isReady } from './game/client';
import { readInvite } from './game/invite';
import { Login } from './game/Login';
import { Play } from './game/Play';
import { Enter } from './pages/Enter';
import { RankingPage } from './pages/Ranking';
import { Home } from './pages/Home';
import { UpdatesPage } from './pages/Updates';
import { useMotion } from './ui/motion';
import { Curtain } from './ui/Curtain';
import { setMood, useEntered } from './ui/sound';
import { SoundButton } from './ui/SoundButton';
import { NewVersion } from './ui/version';

export type Route = 'home' | 'enter' | 'play' | 'ranking' | 'updates';

const PAGES: Record<string, Route> = { '#/entra': 'enter', '#/gioco': 'play', '#/classifica': 'ranking', '#/novita': 'updates' };
export const routeFrom = (hash: string): Route => (hash.startsWith('#/entra/') ? 'enter' : Object.hasOwn(PAGES, hash) ? PAGES[hash] : 'home');

export function App() {
  const [route, setRoute] = useState<Route>(() => routeFrom(location.hash));
  const motion = useMotion();
  const entered = useEntered();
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

  const playing = route === 'play' && isReady() && !invite && !!getToken();
  useEffect(() => setMood(playing ? 'game' : 'home'), [playing]);

  const enter = () => {
    setInvite(null);
    if (location.hash === '#/gioco') setRound((n) => n + 1);
    else location.hash = '#/gioco';
  };

  if (!entered) return <main ref={main} tabIndex={-1}><Curtain /></main>;

  // Chi ha già una sessione va dritto alla partita; chi non ce l'ha passa dall'ingresso.
  const page = () => {
    if (route === 'home') return <Home />;
    if (route === 'ranking') return <RankingPage />;
    if (route === 'updates') return <UpdatesPage />;
    if (!isReady()) return <Enter />;
    if (invite) return <Login key={`${invite.name}/${invite.code}`} invite={invite} onEnter={enter} onRefuse={enter} />;
    if (!getToken()) return <Login onEnter={enter} />;
    return <Play key={round} onExit={() => setRound((n) => n + 1)} />;
  };

  return (
    <>
      {((route !== 'play' && route !== 'enter') || !isReady() || invite || !getToken()) && <header className={`top${route === 'updates' ? ' on-night' : ''}`}>
        <a className="brand" href="#/" aria-label="Murder Maniac, home">
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M17 1Q31 13 28 31H4Q1 13 17 1Z" fill="var(--ink)" /><path d="M14 20Q9 17 6 14Q6 22 10 22T14 20ZM18 20Q23 17 26 14Q26 22 22 22T18 20Z" fill="var(--cream)" /></svg>
        </a>
        <div className="top-keys"><SoundButton /><button type="button" className="round" aria-label={motion.on ? 'Ferma le animazioni' : 'Riattiva le animazioni'} onClick={motion.toggle}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={motion.on ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'} /></svg>
        </button></div>
      </header>}
      <main ref={main} tabIndex={-1}>{page()}</main>
      <NewVersion />
    </>
  );
}
