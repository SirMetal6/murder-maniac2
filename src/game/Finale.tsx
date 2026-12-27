import { useState } from 'react';
import type { View } from '../../supabase/functions/_shared/views.ts';
import { ROLES } from '../content/game';
import { Avatar } from '../ui/Avatar';
import { Figure } from '../ui/Figure';
import { filmSteps } from '../ui/FilmArt';
import { Stats } from '../ui/Stats';
import { Cinema } from '../ui/Videos';
import { GhostBoard } from './GhostRace';
import { Face, Panel } from './ui';

const roleName = (id: string | null) => ROLES.find((r) => r.id === id)?.name ?? 'Senza ruolo';
const list = (names: string[]) => new Intl.ListFormat('it').format(names);

/** Solo a partita finita: premi, film della partita e ruoli svelati. */
export function Finale({ view }: { view: View }) {
  const { finale } = view;
  const [open, setOpen] = useState(false);
  if (!finale) return null;
  const { prizes, cast, jesters, hunters } = finale;
  const story = finale.story ?? [];
  const look = (name: string) => (view.kind === 'player' || view.kind === 'master' ? view.players.find((p) => p.name === name)?.avatar : undefined);
  const steps = filmSteps(story, finale.cards ?? cast, finale.stats);
  return (
    <>
      {jesters.length > 0 && <Panel title="E poi c’è chi rideva" role="giullare"><p>{list(jesters)} {jesters.length > 1 ? 'erano Giullari: volevano' : 'era il Giullare: voleva'} essere condannat{jesters.length > 1 ? 'i' : 'o'}, e ce l’{jesters.length > 1 ? 'hanno' : 'ha'} fatta.</p></Panel>}
      {hunters?.length > 0 && <Panel title="Taglia riscossa" role="cacciatore"><p>{list(hunters)} {hunters.length > 1 ? 'cacciavano taglie: i loro bersagli sono stati condannati' : 'cacciava taglie: il suo bersaglio è stato condannato'} dal Tribunale. Vittoria personale.</p></Panel>}
      {prizes.length > 0 && (
        <section className="prizes" aria-labelledby="prizes"><h2 id="prizes">Premi finali</h2>
          <ul>{prizes.map((p) => <li key={p.id} className={`prize-${p.id}`}><div className="prize-who">{p.names.slice(0, 3).map((n) => { const l = look(n); return l && <Avatar key={n} look={l} />; })}</div><h3>{p.title}</h3><p><b>{list(p.names)}</b>{p.text}</p></li>)}</ul>
        </section>
      )}
      {story.length > 0 && (
        <section className="film" aria-labelledby="film">
          <h2 id="film">Il film della partita</h2>
          <button type="button" className="film-poster" onClick={() => setOpen(true)}>
            <span className="film-frame" aria-hidden="true"><Figure id={view.game.winner === 'maniac' ? 'maniac' : 'sceriffo'} /><i><svg viewBox="0 0 24 24" width="38" height="38" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg></i></span>
            <span className="film-title">Guarda il film</span><span className="film-note">Il sorteggio, i delitti, i momenti migliori: {steps.length} scene</span>
          </button>
          <details><summary>Leggi la trama</summary><ol>{steps.map((x, n) => <li key={n}>{x.text}</li>)}</ol></details>
          {open && <Cinema id="film" title="Il film della partita" steps={steps} next={{ label: 'Rivedi dall’inizio', go: () => {} }} onClose={() => setOpen(false)} />}
        </section>
      )}
      {!!finale.stats?.length && <Panel title="La partita in numeri"><Stats list={finale.stats} /></Panel>}
      <GhostBoard view={view} rows={finale.ghosts ?? []} />
      <Panel title="Chi era chi"><ul className="cast">{cast.map((p) => <li key={p.id} className={p.alive ? undefined : 'gone'}><Face role={p.role} dead={!p.alive} /><b>{p.name}</b><small>{roleName(p.role)}</small></li>)}</ul></Panel>
    </>
  );
}
