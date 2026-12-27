import { useEffect, useState } from 'react';
import type { View } from '../../supabase/functions/_shared/views.ts';
import { FACTIONS, ROLES, type Faction } from '../content/game';
import { Figure } from '../ui/Figure';
import { Presentation } from '../ui/Presentation';
import { TUTORIAL } from '../content/videos';
import { TutorialPoster, VideoPlayer, Videos } from '../ui/Videos';
import { Sheet } from './Sheet';

/** Tutti i ruoli della partita: quali, quanti e cosa fanno. Mai chi li ha. */
export function RolesSheet({ view, onClose }: { view: View; onClose: () => void }) {
  const count = (id: string) => view.roles.find((r) => r.id === id)?.count ?? 0;
  const total = view.roles.reduce((n, r) => n + r.count, 0);
  return (
    <Sheet title="Ruoli in partita" onClose={onClose}>
      <p className="lead">{total ? 'Questi sono i ruoli scelti per questa partita. Non ci sono sempre tutti: li decide il Mastermind, d’accordo con i giocatori.' : 'Il Mastermind non ha ancora assegnato i ruoli. Li sceglie d’accordo con i giocatori, e non ci sono sempre tutti.'}</p>
      {(['superstiti', 'maniac', 'neutrale'] as Faction[]).map((f) => {
        const list = ROLES.filter((r) => r.faction === f && count(r.id));
        const n = list.reduce((sum, r) => sum + count(r.id), 0);
        return n > 0 && (
          <section key={f} className={`side-${f}`} aria-labelledby={`side-${f}`}>
            <h3 id={`side-${f}`} className="side-title">{FACTIONS[f].name}<span>{n} su {total}</span></h3>
            <p className="lead">{FACTIONS[f].goal}</p>
            <ul className="role-list">{list.map((r) => (
              <li key={r.id} className={f === 'maniac' ? 'light' : undefined} style={{ ['--field' as string]: `var(--role-${r.id})` }}>
                <div className="role-list-art"><Figure id={r.id} /></div>
                <div><h4>{r.name}</h4><p><b>{r.power}.</b> {r.detail}</p></div>
                <span className="role-count" aria-label={`${count(r.id)} in partita`}>×{count(r.id)}</span>
              </li>
            ))}</ul>
          </section>
        );
      })}
    </Sheet>
  );
}

/** Prima il video, poi tutto il resto. */
export function GuideSheet({ onClose }: { onClose: () => void }) {
  const [film, setFilm] = useState<string | null>(null);
  // Dopo la pagina, così il video le sta sopra.
  useEffect(() => {
    const timer = setTimeout(() => setFilm(TUTORIAL), 0);
    return () => clearTimeout(timer);
  }, []);
  return (
    <Sheet title="Tutorial" onClose={onClose}>
      <TutorialPoster onPlay={() => setFilm(TUTORIAL)} />
      <Presentation />
      <Videos />
      {film && <VideoPlayer id={film} onChange={setFilm} onClose={() => setFilm(null)} />}
    </Sheet>
  );
}
