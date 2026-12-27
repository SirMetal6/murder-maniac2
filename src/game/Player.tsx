import { Report } from './Report';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { useThreads } from './Chat';
import { canCast, Court } from './Court';
import { Death } from './Death';
import { Alibis, LastWords, Notes, Suspects } from './Diary';
import { Intelligence } from './Intelligence';
import { LetterScene } from './Letters';
import { Me } from './Me';
import { Knock, moments, MomentScene, useMoments } from './Moment';
import { Notifications } from './Notifications';
import { Now } from './Now';
import { People, Person } from './People';
import { SCENE_SOUND } from '../ui/scores';
import { play, useAwake } from '../ui/sound';
import { FalseAlarm, ScareScene } from './Scares';
import { Senses } from './Senses';
import { Shows } from '../ui/Settings';
import { SoundButton } from '../ui/SoundButton';
import { useSeen } from './seen';
import { Avatar } from '../ui/Avatar';
import { Panel, Tabs, useConfirm, useNow, useSlide } from './ui';
import type { Act } from './useGame';

type Tab = 'now' | 'me' | 'people';
/** Una pagina sopra le tre schede. Persone e conversazioni portano con sé il loro id. */
export type Page = 'kill' | 'court' | 'intel' | 'suspects' | 'alibis' | 'words' | 'notes' | 'settings' | `person:${string}` | `chat:${string}`;
export type Go = (page: Page) => void;
const TITLES: Record<string, string> = { court: 'Tribunale', intel: 'Intelligence', suspects: 'Sospetti', alibis: 'Alibi', words: 'Ultime parole', notes: 'Appunti', settings: 'Impostazioni', kill: 'Segnala un delitto' };

/** Il tasto Indietro del telefono chiude la pagina, invece di uscire dal gioco. */
function usePage() {
  const [page, setPage] = useState<Page | null>(null);
  const top = useRef(0);
  useEffect(() => {
    if (history.state?.page) history.replaceState(null, '');
    const back = () => {
      top.current = history.state?.top ?? 0;
      setPage(history.state?.page ?? null);
    };
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, []);
  // Tornando indietro si ritrova il punto di prima.
  useLayoutEffect(() => {
    scrollTo(0, top.current);
  }, [page]);
  const open: Go = (next) => {
    history.replaceState({ page, top: scrollY }, '');
    history.pushState({ page: next, top: 0 }, '');
    top.current = 0;
    setPage(next);
  };
  const close = () => {
    top.current = 0;
    if (history.state?.page) history.replaceState(null, '');
    setPage(null);
    scrollTo(0, 0);
  };
  return { page, open, close, back: () => (history.state?.page ? history.back() : close()) };
}

/** La musica del finale suona una volta sola, non a ogni ritorno sulla pagina. */
let told = false;
export function Player({ view, act, busy, onLogout, onChat }: { view: PlayerView; act: Act; busy: boolean; onLogout: () => void; onChat: (open: boolean) => void }) {
  const [tab, setTab] = useState<Tab>('now');
  const { ask, dialog } = useConfirm();
  const { me, game } = view;
  const seen = useSeen(view, act);
  // Riaprendo l'app un fantasma torna subito a guardare.
  const [watched, setWatched] = useState(() => (me.deathId && seen.has(me.deathId) ? me.deathId : null));
  const dying = me.deathId !== null && me.deathId !== watched && game.status === 'running' && game.pausedAt === null;
  const running = game.status === 'running' && game.pausedAt === null;
  // Gli spaventi si vedono appena arrivano; di quelli arretrati conta solo l'ultimo.
  const scares = running && me.alive ? me.scares.filter((x) => !seen.has(x.id)) : [];
  const [scare, setScare] = useState<PlayerView['me']['scares'][number] | null>(null);
  const fresh = scares.at(-1);
  // Con l'app aperta arriva un falso avviso da toccare. Chi entra dalla notifica del telefono lo ha già toccato: lo spavento parte subito.
  const shownAt = useRef(Date.now());
  useEffect(() => {
    const back = () => document.visibilityState === 'visible' && (shownAt.current = Date.now());
    document.addEventListener('visibilitychange', back);
    return () => document.removeEventListener('visibilitychange', back);
  }, []);
  const bait = useRef({ id: '', sudden: false });
  if (fresh && bait.current.id !== fresh.id) bait.current = { id: fresh.id, sudden: !import.meta.env.VITE_DEMO && (document.hidden || Date.now() - shownAt.current < 5000) };
  const sudden = !!fresh && bait.current.sudden;
  const frighten = () => {
    if (!fresh) return;
    setScare(fresh);
    seen.mark(scares.map((x) => x.id));
  };
  const clue = running && !dying ? view.letters.find((x) => x.photo && !seen.has(x.id)) : undefined;
  const [photo, setPhoto] = useState<PlayerView['letters'][number] | null>(null);
  const [awake, wakeUp] = useAwake();
  const news = useMoments(view, seen, !awake || dying || !!scare || sudden || !!photo || !!clue);
  useEffect(() => {
    if (sudden && !scare && !dying) frighten();
  }, [fresh?.id, scare, dying]);
  useEffect(() => {
    if (!awake || !clue || photo || scare || sudden || news.next) return;
    setPhoto(clue);
    seen.mark([clue.id]);
  }, [clue?.id, photo, scare, sudden, news.next, awake]);
  const now = useNow(view.now, game.pausedAt);
  const { page, open, close, back } = usePage();
  const [kind, id] = page?.split(':') ?? [];
  const thread = kind === 'chat' ? id : null;
  const threads = useThreads(view, true, [thread, (x) => (x === null ? back() : open(`chat:${x}`))]);
  const chatting = thread !== null;
  useEffect(() => onChat(chatting), [chatting]);
  const leave = async () => {
    if (await ask({ title: 'Vuoi uscire?', text: 'Per rientrare ti servirà di nuovo il tuo codice.', yes: 'Esci' })) onLogout();
  };
  const go = (t: Tab) => {
    setTab(t);
    close();
  };
  // Votare contro qualcuno dalla sua pagina porta in aula con il nome già scelto.
  const slide = useSlide(['now', 'me', 'people'].indexOf(tab), page !== null);
  const [accused, setAccused] = useState<string | undefined>(undefined);
  const court = (who?: string) => {
    setAccused(who);
    open('court');
  };
  useEffect(() => {
    if (dying && awake) seen.mark([me.deathId!]);
  }, [dying, me.deathId, awake]);
  useEffect(() => {
    if (game.status !== 'ended') told = false;
    if (game.status !== 'ended' || told) return;
    told = true;
    play(game.winner === 'maniac' ? SCENE_SOUND.lost : 'fanfare');
  }, [game.status]);

  if (game.pausedAt !== null) {
    if (thread === 'master') return <div className="game"><header className="game-top"><Avatar look={me.avatar} dead={!me.alive} /><h1>{me.name}</h1><span className="state">In pausa</span></header><div className="sheet"><People view={view} act={act} now={now} threads={threads} onPerson={() => {}} /></div></div>;
    const unread = threads.unread.master ?? 0;
    return <section className="moment"><h1>Fermi tutti.</h1><p>Il Mastermind ha messo in pausa la partita. Questa schermata si sblocca da sola.</p><button type="button" className="btn btn-cream" onClick={() => open('chat:master')}>Scrivi al Mastermind{unread > 0 && `: ${unread} da leggere`}</button></section>;
  }
  if (dying && !awake) return <Knock onOpen={wakeUp} />;
  if (dying) {
    const cause = me.death === 'crime' || me.death === 'verdict' || me.death === 'shot' ? me.death : 'other';
    return <Death key={me.deathId} name={me.name} role={me.role ?? 'superstite'} cause={cause} onWatch={() => setWatched(me.deathId)} />;
  }

  const person = kind === 'person' ? view.players.find((p) => p.id === id) : undefined;
  const unopened = me.role !== null && game.status !== 'ended' && !seen.has(`role-${me.role}`);
  return (
    <div className="game">
      {page && !chatting ? (
        <header className="game-top is-page"><button type="button" className="round" aria-label="Indietro" onClick={back}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg></button><h1>{person ? 'Giocatori' : TITLES[page] ?? ''}</h1></header>
      ) : tab === 'me' && !chatting ? <header className="game-top"><h1>Profilo</h1></header> : (
        <header className="game-top"><Avatar look={me.avatar} dead={!me.alive} /><h1>{me.name}</h1><span className="state">{me.alive ? 'In vita' : 'Fantasma'}</span>{!chatting && <SoundButton />}</header>
      )}
      <div className={`sheet${slide}`} key={page ?? tab}>
        {page === null && tab === 'now' && <Now view={view} act={act} busy={busy} now={now} unread={threads.unread} fresh={unopened} onVote={() => court()} onRole={() => go('me')} go={open} />}
        {page === null && tab === 'me' && <Me view={view} act={act} busy={busy} seen={seen} secret={threads.unread.maniac ?? 0} go={open} onLeave={leave} />}
        {((page === null && tab === 'people') || chatting) && <People view={view} act={act} now={now} threads={threads} onPerson={(x) => (x === me.id ? go('me') : open(`person:${x}`))} />}
        {person && <Person view={view} act={act} person={person} unread={threads.unread[person.id] ?? 0} onWrite={() => open(`chat:${person.id}`)} onVote={() => court(person.id)} />}
        {page === 'court' && <Court view={view} act={act} busy={busy} accused={accused} />}
        {page === 'intel' && <Intelligence view={view} act={act} busy={busy} now={now} />}
        {page === 'kill' && (me.canReport && me.alive ? <Report view={view} act={act} busy={busy} /> : <Panel title="Tutto tranquillo"><p>La Legge Marziale è finita: qui non si segnala più niente.</p></Panel>)}
        {page === 'suspects' && <Suspects view={view} act={act} busy={busy} />}
        {page === 'alibis' && <Alibis view={view} act={act} busy={busy} />}
        {page === 'words' && <LastWords view={view} act={act} busy={busy} />}
        {page === 'notes' && <Notes view={view} act={act} busy={busy} />}
        {page === 'settings' && <><Notifications /><Shows /><Senses /></>}
      </div>
      <Tabs value={tab} onChange={go} items={[
        { id: 'now', label: 'Home', icon: 'game', alert: canCast(view) || unopened },
        { id: 'me', label: 'Profilo', icon: 'me' },
        { id: 'people', label: 'Giocatori', icon: 'people', alert: threads.alert },
      ]} />
      {dialog}
      {!scare && fresh && !sudden && <FalseAlarm kind={fresh.kind} onOpen={frighten} />}
      {!awake && !sudden && !scare && (!!clue || moments(view, seen.has).length > 0) && <Knock onOpen={wakeUp} />}
      {scare && <ScareScene key={scare.id} kind={scare.kind} name={me.name} onDone={() => setScare(null)} />}
      {!scare && photo && <LetterScene key={photo.id} letter={photo} onDone={() => setPhoto(null)} />}
      {news.next && <MomentScene key={news.next.ids.join()} moment={news.next} canVote={canCast(view)} onDone={news.done} onCourt={() => { news.done(); court(); }} />}
    </div>
  );
}
