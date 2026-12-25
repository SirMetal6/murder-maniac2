import { useRef, useState, type PointerEvent } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import type { RoleId } from '../content/game';
import { Figure } from '../ui/Figure';
import { canCast } from './Court';
import { left } from './ui';

type Mood = { id: string; figure: RoleId; dead?: boolean; field: string; title: string; text: string; lines: string[] };

/** Uguale per tutti i vivi: chi sbircia lo schermo non impara niente sul ruolo. */
export function mood(view: PlayerView, now: number): Mood {
  const { game, me } = view;
  if (game.status === 'setup') return { id: 'setup', figure: 'superstite', field: '--role-superstite', title: 'Manca poco', text: 'Intanto, se il Mastermind ha assegnato i ruoli, puoi leggere il tuo.', lines: ['Si comincia?', 'Io non c’entro.', 'Resta vicino a me.'] };
  if (game.status === 'ended') {
    const bad = game.winner === 'maniac';
    return { id: bad ? 'lost' : 'won', figure: bad ? 'maniac' : 'sceriffo', field: bad ? '--role-maniac' : '--role-sceriffo', title: bad ? 'Vincono i Maniac' : 'Vincono i Superstiti', text: 'La partita è finita. Ora potete raccontarvi tutto.', lines: bad ? ['Troppo facile.', 'Alla prossima.'] : ['Caso chiuso.', 'Dormite tranquilli.'] };
  }
  if (view.blackout && view.blackout.until > now) return { id: 'dark', figure: 'maniac', field: '--night', title: 'Blackout', text: 'Niente chat, niente richieste. I delitti si scoprono quando torna la luce.', lines: ['…', 'Sono qui.', 'Più vicino di così?'] };
  if (canCast(view)) return { id: 'court', figure: 'giudice', field: '--role-giudice', title: 'Si vota!', text: 'Il Tribunale aspetta la tua scelta.', lines: ['Silenzio in aula!', 'Ordine!', 'La corte ascolta.'] };
  if (!me.alive) return { id: 'ghost', figure: 'superstite', dead: true, field: '--role-superstite', title: 'Guardi dall’aldilà', text: 'Sai molte cose. Non dirle a nessuno.', lines: ['Buuu.', 'Acqua in bocca.'] };
  return { id: 'calm', figure: 'maniac', field: '--red', title: 'È uno di voi', text: 'Tieni d’occhio tutti.', lines: ['Chi, io?', 'Ti ho visto.', 'Shh.', 'Dormi bene.', 'Fidati di me.'] };
}

export function Stage({ view, now, onVote }: { view: PlayerView; now: number; onVote: () => void }) {
  const { game } = view;
  const box = useRef<HTMLElement>(null);
  const [taps, setTaps] = useState(0);
  const m = mood(view, now);
  const running = game.status === 'running';
  const dark = m.id === 'dark';
  const ends = game.endsAt === null ? 'Senza limite di tempo' : left(game.endsAt - now);
  const look = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    box.current!.style.setProperty('--lx', String(((e.clientX - r.left) / r.width) * 2 - 1));
    box.current!.style.setProperty('--ly', String(((e.clientY - r.top) / r.height) * 2 - 1));
  };
  return (
    <section ref={box} className={`stage is-${m.id}`} style={{ ['--field' as string]: `var(${m.field})` }} aria-labelledby="stage-title" onPointerMove={look} onPointerDown={look}>
      <div className="stage-text">
        <h2 id="stage-title">{m.title}</h2>
        {dark && <strong role="timer">{left(view.blackout!.until - now)}</strong>}
        <p>{m.text}</p>
        {m.id === 'court' && <button type="button" className="btn btn-ink" onClick={onVote}>Vai al voto</button>}
        {game.status === 'ended' && <a className="btn btn-ink" href="#/classifica">Guarda la classifica</a>}
      </div>
      <button type="button" className="stage-figure" aria-label="Stuzzica il personaggio" onClick={() => setTaps(taps + 1)}>
        <span key={taps} className={taps ? 'jump' : undefined}><Figure id={m.figure} dead={m.dead} /></span>
      </button>
      <p className="bubble" role="status">{taps > 0 && <span key={taps}>{m.lines[(taps - 1) % m.lines.length]}</span>}</p>
      {running && <p className="stage-clock">{game.endsAt !== null && <span>Tempo rimasto</span>}<b role="timer">{ends}</b></p>}
    </section>
  );
}

/** Teste anonime: forme qualunque, mai cappelli o cappucci che ricordino un ruolo. */
const heads = ['M12 60V40Q12 12 40 12T68 40V60Z', 'M13 60V30Q13 16 27 16H53Q67 16 67 30V60Z', 'M8 60Q6 20 40 20T72 60Z', 'M18 60V34Q18 6 40 6T62 34V60Z'];
export function Town({ view }: { view: PlayerView }) {
  const alive = view.players.filter((p) => p.alive).length;
  return (
    <section className="panel" aria-labelledby="town">
      <header><h2 id="town">In città</h2><span className="side">{alive} vivi su {view.players.length}</span></header>
      <ul className="town">
        {view.players.map((p, i) => (
          <li key={p.id} className={p.alive ? undefined : 'gone'} style={{ ['--i' as string]: i }}>
            <svg viewBox="0 0 80 60" aria-hidden="true"><path d={heads[i % heads.length]} />{p.alive ? <g className="eyes"><circle cx="31" cy="40" r="7" /><circle cx="49" cy="40" r="7" /><circle className="dot" cx="32" cy="40" r="3" /><circle className="dot" cx="50" cy="40" r="3" /></g> : <path className="x" d="m26 35 9 9m0-9-9 9m19-9 9 9m0-9-9 9" />}</svg>
            <b>{p.name}</b>{p.id === view.me.id && <small>tu</small>}{!p.alive && <span className="sr">, fantasma</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}
