import { useRef, useState } from 'react';
import { FACTIONS, ROLES, type Faction } from '../content/game';
import { Figure } from '../ui/Figure';
import { isStill } from '../ui/motion';

/** Un ruolo alla volta in grande: si pesca a caso o si sceglie dall'elenco. */
export function RolesPage() {
  const [drawn, setDrawn] = useState(() => Math.floor(Math.random() * ROLES.length));
  const [draws, setDraws] = useState(0);
  const top = useRef<HTMLElement>(null);
  const role = ROLES[drawn];
  const show = (i: number) => {
    setDrawn(i);
    setDraws(draws + 1);
    top.current?.scrollIntoView?.({ behavior: isStill() ? 'auto' : 'smooth', block: 'start' });
  };
  return (
    <div className="roles-page">
      <section ref={top} className="roles-box" aria-labelledby="ruoli">
        <div className="roles-head"><h1 id="ruoli">Chi sarai?</h1><p>I ruoli sono {ROLES.length}: Superstiti, Maniac e qualcuno che gioca da solo. Te ne tocca uno, e lo sai solo tu.</p>
          {/* Mai lo stesso ruolo due volte di fila. */}
          <button type="button" className="btn btn-red" onClick={() => show((drawn + 1 + Math.floor(Math.random() * (ROLES.length - 1))) % ROLES.length)}>Pesca un ruolo</button></div>
        <article key={draws} className={`card card-${role.id}${role.faction === 'maniac' ? ' light' : ''}${draws ? ' is-drawn' : ''}`} style={{ ['--field' as string]: `var(--role-${role.id})` }} aria-live="polite">
          <p className="card-side">{FACTIONS[role.faction].name}</p><h2>{role.name}</h2><p>{role.detail}</p><Figure id={role.id} />
        </article>
      </section>
      {(['superstiti', 'maniac', 'neutrale'] as Faction[]).map((f) => (
        <section key={f} className="album" aria-labelledby={`album-${f}`}>
          <h2 id={`album-${f}`}>{FACTIONS[f].name}</h2><p>{FACTIONS[f].goal}</p>
          <ul>{ROLES.map((r, i) => r.faction === f && (
            <li key={r.id}><button type="button" className={f === 'maniac' ? 'light' : undefined} aria-pressed={i === drawn} style={{ ['--field' as string]: `var(--role-${r.id})` }} onClick={() => show(i)}><span aria-hidden="true"><Figure id={r.id} /></span><b>{r.name}</b></button></li>
          ))}</ul>
        </section>
      ))}
      <a className="btn btn-red" href="#/entra">Entra in partita</a>
    </div>
  );
}
