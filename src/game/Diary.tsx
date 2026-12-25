import { useState } from 'react';
import type { Mark } from '../../supabase/functions/_shared/types.ts';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { Avatar } from '../ui/Avatar';
import type { Act } from './useGame';
import { Panel, when } from './ui';

type Props = { view: PlayerView; act: Act; busy: boolean };
export const MARKS: { id: Mark; label: string; sign: string }[] = [
  { id: 'sospetto', label: 'Sospetto', sign: '!' },
  { id: 'dubbio', label: 'Non so', sign: '?' },
  { id: 'innocente', label: 'Innocente', sign: '✓' },
];
export const MarkBadge = ({ mark }: { mark?: Mark }) => {
  const found = MARKS.find((m) => m.id === mark);
  return found ? <em className={`mark is-${found.id}`}><span aria-hidden="true">{found.sign}</span><span className="sr">, per te: {found.label}</span></em> : null;
};

export function Suspects({ view, act }: Props) {
  const { me } = view;
  const others = view.players.filter((p) => p.id !== me.id);
  return (
    <Panel title="Taccuino dei sospetti">
      <p>Lo vedi solo tu. Ritrovi i segni quando voti.</p>
      <ul className="marks">
        {others.map((p) => (
          <li key={p.id} className={p.alive ? undefined : 'gone'}>
            <Avatar look={p.avatar} dead={!p.alive} /><b id={`mark-${p.id}`}>{p.name}{!p.alive && <small> fantasma</small>}</b>
            <div role="group" aria-labelledby={`mark-${p.id}`}>
              {MARKS.map((m) => {
                const on = me.marks[p.id] === m.id;
                return <button key={m.id} type="button" className={`mark is-${m.id}`} aria-pressed={on} aria-label={m.label} title={m.label} onClick={() => act({ type: 'mark', id: p.id, value: on ? null : m.id })}><span aria-hidden="true">{m.sign}</span></button>;
              })}
            </div>
          </li>
        ))}
      </ul>
      <p className="legend" aria-hidden="true">{MARKS.map((m) => <span key={m.id}><em className={`mark is-${m.id}`}>{m.sign}</em>{m.label}</span>)}</p>
    </Panel>
  );
}

export function Alibis({ view, act, busy }: Props) {
  const { me, game } = view;
  const [place, setPlace] = useState('');
  const [people, setPeople] = useState<string[]>([]);
  const name = (id: string) => view.players.find((p) => p.id === id)?.name ?? 'Un giocatore uscito';
  const toggle = (id: string) => setPeople(people.includes(id) ? people.filter((x) => x !== id) : [...people, id]);
  return (
    <Panel title="Diario degli alibi" side={me.alibis.length ? String(me.alibis.length) : undefined}>
      <p>L’ora si salva da sola e non si può cambiare. Al Tribunale puoi mostrare una voce sola.</p>
      {me.alive && game.status === 'running' && (
        <form onSubmit={async (e) => { e.preventDefault(); if ((await act({ type: 'addAlibi', place, with: people })).ok) { setPlace(''); setPeople([]); } }}>
          <label className="field">Dove sei adesso?<input required maxLength={80} value={place} onChange={(e) => setPlace(e.target.value)} /></label>
          <fieldset className="with"><legend>Con chi?</legend>
            {view.players.filter((p) => p.alive && p.id !== me.id).map((p) => <button key={p.id} type="button" className="chip" aria-pressed={people.includes(p.id)} onClick={() => toggle(p.id)}><Avatar look={p.avatar} />{p.name}</button>)}
          </fieldset>
          <button className="btn btn-cream" disabled={busy}>Salva l’alibi</button>
        </form>
      )}
      {me.alibis.length > 0 && (
        <ol className="timeline">
          {me.alibis.map((x) => (
            <li key={x.id}><time dateTime={new Date(x.at).toISOString()}>{when(x.at)}</time><b>{x.place}</b><span>{x.with.length ? `con ${x.with.map(name).join(', ')}` : 'senza testimoni'}</span>
              <button type="button" className="link" disabled={busy} aria-label={`Cancella l’alibi delle ${when(x.at)}`} onClick={() => act({ type: 'removeAlibi', id: x.id })}>Cancella</button></li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

export function LastWords({ view, act, busy }: Props) {
  const { lastWords, alive } = view.me;
  const [text, setText] = useState(lastWords?.text ?? '');
  const saved = text.trim() === (lastWords?.text ?? '');
  if (!alive) return lastWords?.text ? <Panel title="Ultime parole"><blockquote className="quote">{lastWords.text}</blockquote></Panel> : null;
  return (
    <Panel title="Ultime parole" side={lastWords?.blocked ? 'Bloccate' : lastWords?.text ? 'Pronte' : undefined}>
      <p>{lastWords?.blocked ? 'Il Mastermind le ha fermate: finché non le sblocca, non escono.' : 'Se muori, le leggono tutti insieme alla notizia. Prima le vede solo il Mastermind.'}</p>
      <form onSubmit={(e) => { e.preventDefault(); void act({ type: 'lastWords', text }); }}>
        <label className="field">La tua frase, {140 - text.length} caratteri rimasti<textarea rows={2} maxLength={140} value={text} onChange={(e) => setText(e.target.value)} /></label>
        <button className="btn btn-cream" disabled={busy || saved}>{saved && text ? 'Salvate' : 'Salva'}</button>
      </form>
    </Panel>
  );
}
