import { useState } from 'react';
import type { FilmScene } from '../../supabase/functions/_shared/film.ts';
import type { PlayerView, View } from '../../supabase/functions/_shared/views.ts';
import { ROLES } from '../content/game';
import { Avatar } from '../ui/Avatar';
import { Bang, Chalk, Gavel } from '../ui/Scenes';
import type { Act } from './useGame';
import { Face, Panel, when, type Ask } from './ui';

const roleName = (id: string | null) => ROLES.find((r) => r.id === id)?.name ?? 'Senza ruolo';
const list = (names: string[]) => new Intl.ListFormat('it').format(names);
const line = (s: FilmScene) => s.kind === 'verdict' ? (s.vetoed ? 'Condannato dal Tribunale, salvato dal Giudice.' : 'Condannato dal Tribunale.') : s.kind === 'shot' ? `Sparo di ${s.by ?? 'uno Sceriffo'}.` : s.by ? `L’ha ucciso ${s.by}.` : 'Il colpevole non è stato indicato.';

/** Solo a partita finita: premi, film dei delitti e ruoli svelati. */
export function Finale({ view }: { view: View }) {
  const { finale } = view;
  const [at, setAt] = useState(0);
  if (!finale) return null;
  const { film, prizes, cast, jesters, hunters } = finale;
  const s = film[Math.min(at, film.length - 1)];
  const look = (name: string) => (view.kind === 'player' || view.kind === 'master' ? view.players.find((p) => p.name === name)?.avatar : undefined);
  return (
    <>
      {jesters.length > 0 && <Panel title="E poi c’è chi rideva" role="giullare"><p>{list(jesters)} {jesters.length > 1 ? 'erano Giullari: volevano' : 'era il Giullare: voleva'} essere condannat{jesters.length > 1 ? 'i' : 'o'}, e ce l’{jesters.length > 1 ? 'hanno' : 'ha'} fatta.</p></Panel>}
      {hunters?.length > 0 && <Panel title="Taglia riscossa" role="cacciatore"><p>{list(hunters)} {hunters.length > 1 ? 'cacciavano taglie: i loro bersagli sono stati condannati' : 'cacciava taglie: il suo bersaglio è stato condannato'} dal Tribunale. Vittoria personale.</p></Panel>}
      {prizes.length > 0 && (
        <section className="prizes" aria-labelledby="prizes"><h2 id="prizes">Premi finali</h2>
          <ul>{prizes.map((p) => <li key={p.id} className={`prize-${p.id}`}><div className="prize-who">{p.names.slice(0, 3).map((n) => { const l = look(n); return l && <Avatar key={n} look={l} />; })}</div><h3>{p.title}</h3><p><b>{list(p.names)}</b>{p.text}</p></li>)}</ul>
        </section>
      )}
      {s && (
        <section className="film" aria-labelledby="film"><h2 id="film">Il film della partita</h2>
          <div className="film-frame" key={s.id} aria-live="polite">
            <div className={`film-art is-${s.kind}`} aria-hidden="true">{s.kind === 'crime' ? <Chalk /> : s.kind === 'shot' ? <Bang /> : <Gavel />}</div>
            <small>Scena {Math.min(at, film.length - 1) + 1} di {film.length}, {when(s.at)}</small>
            <h3>{s.victim}</h3>
            <p className="film-role">{roleName(s.role)}</p>
            <p className="film-by">{line(s)}</p>
            {s.fake && <p className="film-by">Il bollettino mentiva: diceva {s.fake.weapon}, {when(s.fake.time)}.</p>}
            {(s.weapon || s.place) && <p>{[s.weapon, s.place].filter(Boolean).join(', ')}{s.polluted && '. Le prove erano state occultate'}.</p>}
          </div>
          {film.length > 1 && <div className="film-buttons"><button type="button" className="btn btn-quiet" disabled={at <= 0} onClick={() => setAt(at - 1)}>Indietro</button><button type="button" className="btn btn-red" onClick={() => setAt(at >= film.length - 1 ? 0 : at + 1)}>{at >= film.length - 1 ? 'Rivedi da capo' : 'Avanti'}</button></div>}
        </section>
      )}
      <Panel title="Chi era chi"><ul className="cast">{cast.map((p) => <li key={p.id} className={p.alive ? undefined : 'gone'}><Face role={p.role} dead={!p.alive} /><b>{p.name}</b><small>{roleName(p.role)}</small></li>)}</ul></Panel>
    </>
  );
}

/** I fantasmi guardano, e puntano. */
export function GhostBet({ view, act, busy, ask }: { view: PlayerView; act: Act; busy: boolean; ask: Ask }) {
  const { me } = view;
  const [pick, setPick] = useState('');
  const name = (id: string) => view.players.find((p) => p.id === id)?.name ?? 'un giocatore uscito';
  if (me.bet) return <Panel title="La tua scommessa"><p>Hai puntato su <b>{name(me.bet)}</b>. {view.game.status === 'ended' ? 'La classifica dice com’è andata.' : 'Si scopre alla fine.'}</p></Panel>;
  if (!me.canBet) return null;
  return (
    <Panel title="Scommessa del fantasma" tone="cream">
      <p>Chi è un Maniac? Se indovini, un punto in classifica. Una puntata sola, e chi ha ucciso proprio te non vale.</p>
      <label className="field">Punti su<select value={pick} onChange={(e) => setPick(e.target.value)}><option value="">Scegli</option>{view.players.filter((p) => p.id !== me.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
      <button type="button" className="btn btn-ink" disabled={busy || !pick} onClick={async () => { if (await ask({ title: `Punti su ${name(pick)}?`, text: 'Non si cambia idea. I vivi non lo sapranno.', yes: 'Scommetti' })) void act({ type: 'bet', target: pick }); }}>{pick ? `Scommetti su ${name(pick)}` : 'Scegli un nome'}</button>
    </Panel>
  );
}
