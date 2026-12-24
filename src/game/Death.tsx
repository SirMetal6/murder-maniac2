import { useEffect, useState } from 'react';
import type { RoleId } from '../content/game';
import { read, write } from '../storage';
import { Figure } from '../ui/Figure';
import { Letters } from './Reveal';

const KEY = 'mm-death-seen';
export const deathSeen = (mark: string) => read(KEY) === mark;
export const forgetDeath = () => read(KEY) && write(KEY, null);

export type Cause = 'crime' | 'verdict' | 'shot' | 'other';
const LAST_WORDS: Record<Cause, string> = {
  crime: 'Il Maniac ti ha trovato.',
  verdict: 'Il Tribunale ha deciso.',
  shot: 'Lo Sceriffo non ha esitato.',
  other: 'La tua partita finisce qui.',
};

/** Tre finali diversi: la lama al buio, il martello del Tribunale, lo sparo. */
export function Death({ name, role, cause, mark, onWatch }: { name: string; role: RoleId; cause: Cause; mark: string; onWatch: () => void }) {
  const [play, setPlay] = useState(() => !deathSeen(mark));
  useEffect(() => write(KEY, mark), [mark]);
  return (
    <section className={`moment dead-screen by-${cause}${play ? ' play' : ''}`}>
      <div className="show-text">
        <p className="kicker">{LAST_WORDS[cause]}</p>
        <h1>R.I.P. <Letters text={name} /></h1>
        <p className="after">Da ora sei un fantasma: niente parole, gesti o indizi ai vivi. Nemmeno sulla tua fine.</p>
        <button type="button" className="btn btn-ink" onClick={onWatch}>Resta a guardare</button>
      </div>
      <div className="grave">
        <div className="soul"><Figure id={role} dead /></div>
        {play && <div className="living" aria-hidden="true"><Figure id={role} /></div>}
      </div>
      {play && (
        <div className="cover scene" aria-hidden="true">
          {cause === 'crime' && <><div className="stalker"><Figure id="maniac" /></div><span className="slash" /><span className="slash two" /></>}
          {cause === 'verdict' && (
            <svg viewBox="0 0 200 200" className="gavel">
              <g className="arm"><rect x="92" y="60" width="98" height="14" rx="7" /><rect x="56" y="30" width="48" height="74" rx="8" /><rect className="band" x="56" y="44" width="48" height="8" /><rect className="band" x="56" y="82" width="48" height="8" /></g>
              <rect x="22" y="140" width="116" height="20" rx="10" /><path className="burst" d="M80 134 60 112M80 134 80 104M80 134 104 114M40 136 18 124M120 136 144 126" />
            </svg>
          )}
          {cause === 'shot' && <svg viewBox="0 0 200 200" className="bang"><path d="M100 6 118 60 168 30 144 82 196 96 146 118 172 168 120 144 102 196 84 146 32 172 56 120 4 104 56 84 28 34 80 58Z" /><text x="100" y="116" textAnchor="middle">BANG</text></svg>}
        </div>
      )}
      {play && <button type="button" className="skip-btn" onClick={() => setPlay(false)}>Salta</button>}
    </section>
  );
}
