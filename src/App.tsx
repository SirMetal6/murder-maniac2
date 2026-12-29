import { useEffect, useRef, useState } from 'react';
import { getToken, isReady } from './game/client';
import { readInvite } from './game/invite';
import { Login } from './game/Login';
import { Play } from './game/Play';
import { icons } from './game/ui';
import { Enter } from './pages/Enter';
import { RankingPage } from './pages/Ranking';
import { CollectionPage } from './pages/Collection';
import { Home } from './pages/Home';
import { UpdatesPage } from './pages/Updates';
import { Intro, wantsIntro } from './ui/Intro';
import { isStill, isWanted } from './ui/motion';
import { Passage, type Kind } from './ui/Passage';
import { SettingsSheet } from './ui/Settings';
import { setMood } from './ui/sound';
import { SoundButton } from './ui/SoundButton';
import { NewVersion } from './ui/version';

export type Route = 'home' | 'enter' | 'play' | 'ranking' | 'updates' | 'videos';

const PAGES: Record<string, Route> = { '#/entra': 'enter', '#/gioco': 'play', '#/classifica': 'ranking', '#/novita': 'updates', '#/video': 'videos' };
export const routeFrom = (hash: string): Route => (hash.startsWith('#/entra/') ? 'enter' : Object.hasOwn(PAGES, hash) ? PAGES[hash] : 'home');

export function App() {
  const [route, setRoute] = useState<Route>(() => routeFrom(location.hash));
  const [intro, setIntro] = useState<'on' | 'out' | null>(() => (wantsIntro() ? 'on' : null));
  const [pass, setPass] = useState<{ kind: Kind; out: boolean; key: number } | null>(null);
  const [settings, setSettings] = useState(false);
  const [round, setRound] = useState(0);
  const [invite, setInvite] = useState(() => readInvite(location.hash));
  const main = useRef<HTMLElement>(null);
  const timers = useRef<number[]>([]);
  const last = useRef(route);
  /** Quello che deve cambiare insieme alla prossima pagina, mentre lo schermo è coperto. */
  const after = useRef<{ kind: Kind; run: () => void } | null>(null);

  const travel = (kind: Kind, change: () => void) => {
    timers.current.forEach(clearTimeout);
    if (isStill() || !isWanted('mm-passage')) {
      setPass(null);
      return change();
    }
    const key = Date.now();
    setPass({ kind, out: false, key });
    timers.current = [
      window.setTimeout(change, 660),
      window.setTimeout(() => setPass({ kind, out: true, key }), kind === 'home' ? 1000 : 1750),
      window.setTimeout(() => setPass(null), kind === 'home' ? 1750 : 2500),
    ];
  };

  // Il codice non resta nell'indirizzo, dove si vedrebbe o si copierebbe per sbaglio.
  useEffect(() => {
    if (invite) history.replaceState(null, '', '#/entra');
  }, [invite]);

  useEffect(() => {
    const change = () => {
      const [next, to] = [readInvite(location.hash), routeFrom(location.hash)];
      const extra = after.current;
      after.current = null;
      const turn = () => {
        extra?.run();
        if (next) setInvite(next);
        setSettings(false);
        setRoute(to);
        scrollTo(0, 0);
        main.current?.focus({ preventScroll: true });
      };
      if (to === last.current && !extra) return turn();
      last.current = to;
      travel(extra?.kind ?? to, turn);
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
    if (location.hash === '#/gioco') return travel('play', () => { setInvite(null); setRound((n) => n + 1); });
    after.current = { kind: 'play', run: () => setInvite(null) };
    location.hash = '#/gioco';
  };

  // Chi ha già una sessione va dritto alla partita; chi non ce l'ha passa dall'ingresso.
  const page = () => {
    if (route === 'home') return <Home />;
    if (route === 'ranking') return <RankingPage />;
    if (route === 'updates') return <UpdatesPage />;
    if (route === 'videos') return <CollectionPage />;
    if (!isReady()) return <Enter />;
    if (invite) return <Login key={`${invite.name}/${invite.code}`} invite={invite} onEnter={enter} onRefuse={enter} />;
    if (!getToken()) return <Login onEnter={enter} />;
    return <Play key={round} onExit={() => travel('exit', () => setRound((n) => n + 1))} />;
  };

  return (
    <>
      {intro !== 'on' && ((route !== 'play' && route !== 'enter') || !isReady() || invite || !getToken()) && <header className={`top${route === 'updates' || route === 'videos' ? ' on-night' : ''}`}>
        <a className="brand" href="#/" aria-label="Murder Maniac, home">
          <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M17 1Q31 13 28 31H4Q1 13 17 1Z" fill="var(--ink)" /><path d="M14 20Q9 17 6 14Q6 22 10 22T14 20ZM18 20Q23 17 26 14Q26 22 22 22T18 20Z" fill="var(--cream)" /></svg>
        </a>
        <div className="top-keys"><SoundButton /><button type="button" className="round" aria-label="Impostazioni" onClick={() => setSettings(true)}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={icons.gear} /></svg>
        </button></div>
      </header>}
      <main ref={main} tabIndex={-1}>{intro !== 'on' && page()}</main>
      {settings && <SettingsSheet onClose={() => setSettings(false)} />}
      {pass && <Passage key={pass.key} kind={pass.kind} out={pass.out} />}
      {intro && <Intro onOpen={() => setIntro('out')} onDone={() => setIntro(null)} />}
      <NewVersion />
    </>
  );
}
