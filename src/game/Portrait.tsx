import { useState, type ReactNode } from 'react';
import type { Avatar as Look } from '../../supabase/functions/_shared/avatar.ts';
import { Avatar, tint } from '../ui/Avatar';

const LINES = ['Che c’è?', 'Io dormivo.', 'Non guardarmi così.', 'Ho un alibi.', 'Chiedi in giro.'];

/** Una persona in grande, sul suo colore. Se la tocchi si nasconde e risponde. */
export function Portrait({ look, dead, label, title, children }: { look: Look; dead: boolean; label: string; title: string; children?: ReactNode }) {
  const [taps, setTaps] = useState(0);
  return (
    <section className={`persona${dead ? ' is-ghost' : ''}`} style={{ ['--field' as string]: dead ? '#2b2321' : tint(look) }} aria-label={title}>
      <p className="yours">{label}</p>
      <h2>{title}</h2>
      <button type="button" className="stage-figure" aria-label="Stuzzica il personaggio" onClick={() => setTaps(taps + 1)}><span key={taps} className={taps ? 'jump' : undefined}><Avatar look={look} dead={dead} /></span></button>
      <p className="bubble" role="status">{taps > 0 && <span key={taps}>{dead ? 'Buuu.' : LINES[(taps - 1) % LINES.length]}</span>}</p>
      {children}
    </section>
  );
}
