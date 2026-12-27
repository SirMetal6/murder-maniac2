import { useEffect, useState } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { Avatar } from '../ui/Avatar';
import { Figure } from '../ui/Figure';
import { isStill } from '../ui/motion';
import { Chalk, Suspect, Tape } from '../ui/Scenes';

type Act = 'lurk' | 'ghosts' | 'eyes' | 'suspects' | 'kill' | 'chalk';
const BETWEEN: Act[] = ['kill', 'eyes', 'chalk', 'suspects'];
const EYES = [[8, 30, 50], [62, 12, 64], [36, 48, 78], [74, 58, 46], [14, 68, 40]];
const STAY = 5200;

/** Mentre non succede niente la scena vive da sola: il Maniac, i vostri morti che riaffiorano, occhi nel buio. Uguale per tutti: non dice mai niente sui ruoli. */
export function Idle({ players }: { players: PlayerView['players'] }) {
  const [turn, setTurn] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const dead = players.filter((p) => !p.alive);
  useEffect(() => {
    if (isStill()) return;
    const out = setTimeout(() => setLeaving(true), STAY - 380);
    const next = setTimeout(() => { setLeaving(false); if (document.visibilityState === 'visible') setTurn((n) => n + 1); }, STAY);
    return () => { clearTimeout(out); clearTimeout(next); };
  }, [turn]);
  // Il Maniac torna sempre; i morti veri si vedono spesso, appena ce n'è uno.
  const round = Math.floor(turn / 2);
  const act: Act = turn % 2 === 0 ? 'lurk' : dead.length && round % 2 === 0 ? 'ghosts' : BETWEEN[(dead.length ? Math.floor(round / 2) : round) % BETWEEN.length];
  const shown = Array.from({ length: Math.min(2, dead.length) }, (_, i) => dead[(round + i) % dead.length]);
  return (
    <div key={turn} className={`idle is-${act}${leaving ? ' is-leaving' : ''}`} data-act={act} aria-hidden="true">
      {act === 'lurk' && <div className="idle-maniac"><Figure id="maniac" /></div>}
      {act === 'ghosts' && <>{shown.map((p, i) => <div key={p.id} className="idle-ghost" style={{ ['--i' as string]: i }}><Avatar look={p.avatar} dead /><b>{p.name}</b></div>)}<div className="idle-maniac is-small"><Figure id="maniac" /></div></>}
      {act === 'eyes' && <div className="idle-dark">{EYES.map(([x, y, w], i) => <svg key={i} viewBox="0 0 60 30" style={{ left: `${x}%`, top: `${y}%`, width: w, ['--i' as string]: i }}><path d="M2 6Q16 8 26 20 10 28 2 6ZM58 6Q44 8 34 20 50 28 58 6Z" /></svg>)}</div>}
      {act === 'suspects' && [0, 1, 2].map((i) => <div key={i} className="idle-suspect" style={{ ['--i' as string]: i }}><Suspect /></div>)}
      {act === 'kill' && <><div className="idle-victim"><Suspect /></div><div className="idle-maniac is-lunging"><Figure id="maniac" /></div></>}
      {act === 'chalk' && <><Chalk /><Tape /><Tape className="two" /></>}
    </div>
  );
}
