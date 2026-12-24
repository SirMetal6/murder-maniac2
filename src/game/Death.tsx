import { useEffect, useState } from 'react';
import type { RoleId } from '../content/game';
import { read, write } from '../storage';
import { Figure } from '../ui/Figure';
import { Bang, Gavel } from '../ui/Scenes';
import { Letters, longest } from './Reveal';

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
        <h1 style={{ ['--len' as string]: longest(name) }}>R.I.P. <Letters text={name} /></h1>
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
          {cause === 'verdict' && <Gavel />}
          {cause === 'shot' && <Bang />}
        </div>
      )}
      {play && <button type="button" className="skip-btn" onClick={() => setPlay(false)}>Salta</button>}
    </section>
  );
}
