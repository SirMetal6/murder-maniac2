import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { Avatar } from '../ui/Avatar';
import { Gavel } from '../ui/Scenes';
import { Chats, type Threads } from './Chat';
import { canCast } from './Court';
import { MARKS, MarkIcon } from './Diary';
import { Portrait } from './Portrait';
import { Panel, Tile, when } from './ui';
import type { Act } from './useGame';

/** Le chat di gruppo e tutta la città. Ogni volto si tocca: da lì si fa tutto con quella persona. */
export function People({ view, act, now, threads, onPerson }: { view: PlayerView; act: Act; now: number; threads: Threads; onPerson: (id: string) => void }) {
  const chat = <Chats view={view} act={act} now={now} threads={threads} />;
  if (threads.open !== null) return chat;
  const alive = view.players.filter((p) => p.alive).length;
  return (
    <>
      {chat}
      <section className="contacts" aria-labelledby="town">
        <header className="town-head"><h2 id="town">Giocatori</h2><p>{alive} vivi su {view.players.length}</p></header>
        <ul className="town">
          {view.players.map((p, i) => {
            const mine = p.id === view.me.id;
            const count = threads.unread[p.id] ?? 0;
            return (
              <li key={p.id} className={p.alive ? undefined : 'gone'} style={{ ['--i' as string]: i }}>
                <button type="button" onClick={() => onPerson(p.id)}>
                  <Avatar look={p.avatar} dead={!p.alive} /><b>{p.name}</b>{mine && <small>tu</small>}{!p.alive && <span className="sr">, fantasma</span>}
                  {count > 0 && <em>{count}<span className="sr"> da leggere</span></em>}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

const Letter = () => <svg viewBox="0 0 120 120"><path fill="var(--ink)" d="M12 20H108V84H62L36 106V84H12Z" /><path fill="var(--cream)" d="M38 44a8 8 0 1 0 0 16 8 8 0 0 0 0-16m22 0a8 8 0 1 0 0 16 8 8 0 0 0 0-16m22 0a8 8 0 1 0 0 16 8 8 0 0 0 0-16" /></svg>;

/** Una persona in grande e tutto quello che puoi fare con lei. I poteri no: la schermata direbbe il tuo ruolo. */
export function Person({ view, act, person: p, unread, onWrite, onVote }: { view: PlayerView; act: Act; person: PlayerView['players'][number]; unread: number; onWrite: () => void; onVote: () => void }) {
  const { me, tribunal } = view;
  const last = view.chat.messages.filter((m) => m.to && m.to !== 'maniac' && (m.by === p.id || m.to === p.id)).at(-1);
  const alibi = tribunal.alibis.find((x) => x.by === p.id);
  const name = (id: string) => view.players.find((x) => x.id === id)?.name ?? 'un giocatore uscito';
  return (
    <>
      <Portrait key={p.id} look={p.avatar} dead={!p.alive} title={p.name} label={p.alive ? 'In vita' : 'Fantasma'} />
      <div className="tiles">
        {canCast(view) && p.alive && <Tile title="Vota contro" text="Decidi in aula" field="var(--role-giudice)" art={<Gavel />} onClick={onVote} />}
        <Tile title={p.alive ? 'Scrivi' : 'Messaggi'} text={unread ? `${unread} da leggere` : last ? `Ultimo messaggio: ${when(last.at)}` : p.alive ? 'Vi leggete solo voi due' : 'Non risponde più'} field="var(--role-superstite)" art={<Letter />} onClick={onWrite} />
      </div>
      <Panel title="Quanto sospetti?">
        <div className="verdicts" role="group" aria-label={`Quanto sospetti di ${p.name}`}>
          {[...MARKS].reverse().map((m) => {
            const on = me.marks[p.id] === m.id;
            return <button key={m.id} type="button" className="verdict" aria-pressed={on} onClick={() => act({ type: 'mark', id: p.id, value: on ? null : m.id })}><em className={`mark is-${m.id}`} aria-hidden="true"><MarkIcon id={m.id} /></em>{m.label}</button>;
          })}
        </div>
        <p>Lo vedi solo tu, anche quando voti.</p>
      </Panel>
      {alibi && <Panel title="Il suo alibi" tone="cream"><p><b>{alibi.place}</b>, {when(alibi.at)}. {alibi.with.length ? `Dice che c’era anche ${new Intl.ListFormat('it').format(alibi.with.map(name))}.` : 'Senza testimoni.'}</p></Panel>}
    </>
  );
}
