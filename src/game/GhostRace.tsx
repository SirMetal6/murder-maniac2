import type { GhostRow } from '../../supabase/functions/_shared/film.ts';
import type { RoleId } from '../../supabase/functions/_shared/types.ts';
import type { PlayerView, View } from '../../supabase/functions/_shared/views.ts';
import { ROLES } from '../content/game';
import { Avatar } from '../ui/Avatar';
import { Choose, roleOptions } from '../ui/Choose';
import type { Act } from './useGame';
import { Panel } from './ui';

const roleName = (id: string) => ROLES.find((r) => r.id === id)?.name ?? '?';
const right = (n: number) => (n === 1 ? '1 ruolo indovinato' : `${n} ruoli indovinati`);

/** Chi è morto gioca ancora: prova a indovinare il ruolo di ogni vivo. */
export function GhostGuesses({ view, act, busy }: { view: PlayerView; act: Act; busy: boolean }) {
  const { me } = view;
  if (!me.canGuess) return null;
  const guesses = me.guesses ?? {};
  const targets = view.players.filter((p) => p.alive && p.id !== me.id && !me.mates.some((m) => m.id === p.id));
  const closed = Object.keys(guesses).filter((id) => !targets.some((p) => p.id === id));
  const name = (id: string) => view.players.find((p) => p.id === id)?.name ?? 'Un giocatore uscito';
  const options = [{ id: '', name: 'Non lo so' }, ...roleOptions(view.roles.map((r) => r.id))];
  const done = targets.filter((p) => guesses[p.id]).length;
  return (
    <Panel title="La gara dei fantasmi" tone="cream" side={targets.length ? `${done} su ${targets.length}` : undefined}>
      <p><b>Che ruolo hanno i vivi?</b> Scegline uno per ogni nome. Puoi cambiare idea finché quella persona è viva: poi la risposta resta com’è.</p>
      <ul className="guesses">{targets.map((p) => (
        <li key={p.id}><Avatar look={p.avatar} /><div aria-busy={busy}><Choose label={p.name} value={guesses[p.id] ?? ''} options={options} onChange={(role) => void act({ type: 'bet', target: p.id, role: (role || null) as RoleId | null })} /></div></li>
      ))}</ul>
      {closed.length > 0 && <p>Risposte chiuse: {closed.map((id) => `${name(id)}, ${roleName(guesses[id])}`).join('; ')}.</p>}
      <ol className="race-prizes" aria-label="Punti"><li><b>4</b>al primo</li><li><b>3</b>al secondo</li><li><b>2</b>al terzo</li><li><b>1</b>a tutti gli altri</li></ol>
      <p>Gareggiate solo tra fantasmi: vince chi ne azzecca di più. In parità sta davanti chi è morto per ultimo. Serve almeno un ruolo giusto. I vivi non vedono niente.</p>
    </Panel>
  );
}

/** A partita finita: com'è andata tra i fantasmi. */
export function GhostBoard({ view, rows }: { view: View; rows: GhostRow[] }) {
  if (!rows.some((r) => r.guessed)) return null;
  return (
    <Panel title="La gara dei fantasmi" tone="cream">
      <ol className="race">{rows.map((r, i) => {
        const p = view.players.find((x) => x.id === r.id);
        return <li key={r.id}><span className="place">{i + 1}</span>{p && <Avatar look={p.avatar} dead />}<div><b>{r.name}</b><small>{right(r.right)}</small></div><strong>+{r.points}</strong></li>;
      })}</ol>
    </Panel>
  );
}
