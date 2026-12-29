import { useRef, type PointerEvent } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import type { RoleId } from '../content/game';
import { Figure } from '../ui/Figure';
import { canCast } from './Court';
import { Idle } from './Idle';
import { left } from './ui';

type Mood = { id: string; /** C'è qualcosa da fare subito. */ yours?: boolean; figure: RoleId; dead?: boolean; field: string; title: string; text: string };

/** Uguale per tutti i vivi: chi sbircia lo schermo non impara niente sul ruolo. */
export function mood(view: PlayerView, now: number, unopened = false): Mood {
  const { game, me } = view;
  if (game.status === 'ended') {
    const bad = game.winner === 'maniac';
    return { id: bad ? 'lost' : 'won', figure: bad ? 'maniac' : 'sceriffo', field: bad ? '--role-maniac' : '--role-sceriffo', title: bad ? 'Vincono i Maniac' : 'Vincono i Superstiti', text: 'La partita è finita. Ora potete raccontarvi tutto.' };
  }
  if (view.blackout && view.blackout.until > now) return { id: 'dark', figure: 'maniac', field: '--night', title: 'Blackout', text: 'Niente chat, niente richieste. I delitti si scoprono quando torna la luce.' };
  if (canCast(view)) return { id: 'court', yours: true, figure: 'giudice', field: '--role-giudice', title: 'Si vota!', text: 'Il Tribunale aspetta la tua scelta.' };
  if (unopened) return { id: 'role', yours: true, figure: 'superstite', field: '--role-superstite', title: 'Scopri chi sei', text: 'Il tuo ruolo è pronto. Aprilo quando nessuno guarda.' };
  if (game.status === 'setup') return { id: 'setup', figure: 'superstite', field: '--role-superstite', title: 'Manca poco', text: 'Il Mastermind sta preparando la partita.' };
  if (!me.alive) return { id: 'ghost', figure: 'superstite', dead: true, field: '--role-superstite', title: 'Guardi dall’aldilà', text: 'Indovina i ruoli dei vivi, e non dire niente a nessuno.' };
  return { id: 'calm', figure: 'maniac', field: '--red', title: 'Partita in Corso', text: 'Tieni d’occhio tutti.' };
}

export function Stage({ view, now, unopened, onVote, onRole }: { view: PlayerView; now: number; unopened: boolean; onVote: () => void; onRole: () => void }) {
  const { game } = view;
  const box = useRef<HTMLElement>(null);
  const m = mood(view, now, unopened);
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
        {m.yours && <p className="yours">Tocca a te</p>}
        <h2 id="stage-title">{m.title}</h2>
        {dark && <strong role="timer">{left(view.blackout!.until - now)}</strong>}
        <p>{m.text}</p>
        {m.id === 'court' && <button type="button" className="btn btn-ink" onClick={onVote}>Vai al voto</button>}
        {m.id === 'role' && <button type="button" className="btn btn-ink" onClick={onRole}>Vai al fascicolo</button>}
        {game.status === 'ended' && <a className="btn btn-ink" href="#/classifica">Guarda la classifica</a>}
      </div>
      {m.id === 'calm' || (m.id === 'ghost' && game.status === 'running') ? <Idle key={m.id} players={view.players} ghost={m.id === 'ghost'} /> : <div className="stage-figure"><span><Figure id={m.figure} dead={m.dead} /></span></div>}
      {running && <p className="stage-clock">{game.endsAt !== null && <span>Tempo rimasto</span>}<b role="timer">{ends}</b></p>}
    </section>
  );
}
