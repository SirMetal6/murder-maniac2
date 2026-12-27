import type { ReactNode } from 'react';
import type { Avatar as Look } from '../../supabase/functions/_shared/avatar.ts';
import { Avatar, tint } from '../ui/Avatar';

/** Una persona in grande, sul suo colore. */
export function Portrait({ look, dead, label, title, children }: { look: Look; dead: boolean; label: string; title: string; children?: ReactNode }) {
  return (
    <section className={`persona${dead ? ' is-ghost' : ''}`} style={{ ['--field' as string]: dead ? '#2b2321' : tint(look) }} aria-label={title}>
      <p className="yours">{label}</p>
      <h2>{title}</h2>
      <div className="stage-figure"><span><Avatar look={look} dead={dead} /></span></div>
      {children}
    </section>
  );
}
