import { useEffect, useRef, useState } from 'react';
import type { PlayerView, PublicBulletin } from '../../supabase/functions/_shared/views.ts';
import { Chat, useUnread } from './Chat';
import { canCast, Court } from './Court';
import { Death, forgetDeath } from './Death';
import { Alibis, LastWords, Suspects } from './Diary';
import { Intelligence } from './Intelligence';
import { MomentScene, useMoments } from './Moment';
import { Notifications } from './Notifications';
import { RoleFile } from './RoleFile';
import { left, Panel, Tabs, useConfirm, useNow, when } from './ui';
import type { Act } from './useGame';

type Tab = 'game' | 'role' | 'court' | 'chat' | 'notes';

export function Bulletins({ list }: { list: PublicBulletin[] }) {
  if (!list.length) return <Panel title="Bollettini"><p>Ancora nessuna notizia. Per ora.</p></Panel>;
  return (
    <section className="news-list" aria-label="Bollettini">
      <h2>Bollettini</h2>
      <ol>
        {list.map((b) => (
          <li key={b.id} className={`paper is-${b.kind}`}>
            <time dateTime={new Date(b.at).toISOString()}>{when(b.at)}</time>
            <h3>{b.title}</h3>
            {b.text && <p>{b.text}</p>}
            {(b.weapon || b.time) && (
              <dl>
                {b.weapon && <div><dt>Arma</dt><dd>{b.weapon}</dd></div>}
                {b.time && <div><dt>Ora</dt><dd>{when(b.time)}</dd></div>}
              </dl>
            )}
            {b.victim?.words && <blockquote className="quote">{b.victim.words}</blockquote>}
            {b.polluted && <p className="flag">Prove inquinate</p>}
            {b.curfew && <p className="flag">Delitto durante il coprifuoco</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Notes({ view, act }: { view: PlayerView; act: Act }) {
  const [text, setText] = useState(view.me.notes);
  const [state, setState] = useState<'saved' | 'typing' | 'failed'>('saved');
  const latest = useRef(text);
  const saved = useRef(text);
  const save = useRef<() => Promise<void>>(async () => {});
  save.current = async () => {
    const value = latest.current;
    if (value === saved.current) return;
    const { ok } = await act({ type: 'notes', text: value });
    if (ok) saved.current = value;
    setState(!ok ? 'failed' : latest.current === value ? 'saved' : 'typing');
  };
  useEffect(() => {
    if (text === saved.current) return;
    const t = setTimeout(() => void save.current(), 1200);
    return () => clearTimeout(t);
  }, [text]);
  useEffect(() => () => void save.current(), []);
  return (
    <Panel title="Appunti liberi" side={<span role="status">{state === 'saved' ? 'Salvati' : state === 'typing' ? 'Sto salvando…' : 'Non salvati'}</span>}>
      <label className="field">Alibi, orari, sospetti. Li vedi solo tu.
        <textarea className="notes" rows={8} maxLength={10_000} value={text} onChange={(e) => { latest.current = e.target.value; setText(e.target.value); setState('typing'); }} />
      </label>
      {state === 'failed' && <button type="button" className="btn btn-cream" onClick={() => void save.current()}>Riprova a salvare</button>}
    </Panel>
  );
}

function Overview({ view, act, busy, onVote }: { view: PlayerView; act: Act; busy: boolean; onVote: () => void }) {
  const { game, me } = view;
  const now = useNow(view.now, game.pausedAt);
  const alive = view.players.filter((p) => p.alive).length;
  return (
    <>
      {view.blackout && view.blackout.until > now && (
        <section className="dark-panel"><h2>Blackout</h2><strong role="timer">{left(view.blackout.until - now)}</strong><p>Niente chat e niente richieste. I delitti si scoprono quando torna la luce.</p></section>
      )}
      {canCast(view) && (
        <Panel title="Si vota!" tone="red"><p>Il Tribunale aspetta la tua scelta.</p><button type="button" className="btn btn-ink" onClick={onVote}>Vai al voto</button></Panel>
      )}
      {game.status === 'setup' && <Panel title="Manca poco"><p>La partita non è ancora iniziata. Intanto, se il Mastermind li ha assegnati, puoi leggere il tuo ruolo.</p></Panel>}
      {game.status === 'ended' && <Panel title={game.winner === 'maniac' ? 'Vincono i Maniac' : 'Vincono i Superstiti'} tone="red"><p>La partita è finita. Ora potete raccontarvi tutto.</p><a className="btn btn-ink" href="#/classifica">Guarda la classifica</a></Panel>}
      {game.status === 'running' && (
        <div className="clock"><span>{game.endsAt === null ? 'Senza limite di tempo' : 'Tempo rimasto'}</span>{game.endsAt !== null && <strong role="timer">{left(game.endsAt - now)}</strong>}</div>
      )}
      <Bulletins list={view.bulletins} />
      <Panel title="In città" side={`${alive} vivi su ${view.players.length}`}>
        <ul className="names">{view.players.map((p) => <li key={p.id} className={p.alive ? undefined : 'gone'}>{p.name}{p.id === me.id && ' (tu)'}{!p.alive && <span className="sr">, fantasma</span>}</li>)}</ul>
      </Panel>
      <Intelligence view={view} act={act} busy={busy} now={now} />
      <Notifications />
    </>
  );
}

export function Player({ view, act, busy, onLogout, onChat }: { view: PlayerView; act: Act; busy: boolean; onLogout: () => void; onChat: (open: boolean) => void }) {
  const [tab, setTab] = useState<Tab>('game');
  const [watching, setWatching] = useState(false);
  const { ask, dialog } = useConfirm();
  const { me, game } = view;
  const news = useMoments(view);
  const now = useNow(view.now, game.pausedAt);
  const unread = useUnread(view, tab === 'chat');
  useEffect(() => onChat(tab === 'chat'), [tab]);
  const leave = async () => {
    if (await ask({ title: 'Vuoi uscire?', text: 'Per rientrare ti servirà di nuovo il tuo codice.', yes: 'Esci' })) onLogout();
  };
  const go = (t: Tab) => {
    setTab(t);
    scrollTo(0, 0);
  };
  useEffect(() => {
    if (!me.alive) return;
    setWatching(false);
    forgetDeath();
  }, [me.alive]);

  if (game.pausedAt !== null) {
    return <section className="moment"><h1>Fermi tutti.</h1><p>Il Mastermind ha messo in pausa la partita. Questa schermata si sblocca da sola.</p></section>;
  }
  if (!me.alive && !watching && game.status === 'running') {
    const cause = me.death === 'crime' || me.death === 'verdict' || me.death === 'shot' ? me.death : 'other';
    return <Death name={me.name} role={me.role ?? 'superstite'} cause={cause} mark={`${me.id}:${game.id}`} onWatch={() => setWatching(true)} />;
  }

  return (
    <div className="game">
      <header className="game-top"><h1>{me.name}</h1><span className="state">{me.alive ? 'In vita' : 'Fantasma'}</span><button type="button" className="link" onClick={leave}>Esci</button></header>
      <div className="sheet" key={tab}>
        {tab === 'game' && <Overview view={view} act={act} busy={busy} onVote={() => go('court')} />}
        {tab === 'role' && <RoleFile view={view} act={act} busy={busy} />}
        {tab === 'court' && <Court view={view} act={act} busy={busy} />}
        {tab === 'chat' && <Chat view={view} act={act} now={now} />}
        {tab === 'notes' && <><Suspects view={view} act={act} busy={busy} /><Alibis view={view} act={act} busy={busy} /><LastWords view={view} act={act} busy={busy} /><Notes view={view} act={act} /></>}
      </div>
      <Tabs value={tab} onChange={go} items={[
        { id: 'game', label: 'Partita', icon: 'game' },
        { id: 'role', label: 'Ruolo', icon: 'role' },
        { id: 'court', label: 'Tribunale', icon: 'court', alert: canCast(view) },
        { id: 'chat', label: 'Chat', icon: 'chat', alert: unread > 0 },
        { id: 'notes', label: 'Appunti', icon: 'notes' },
      ]} />
      {dialog}
      {news.next && <MomentScene key={news.next.ids.join()} moment={news.next} canVote={canCast(view)} onDone={news.done} onCourt={() => { news.done(); go('court'); }} />}
    </div>
  );
}
