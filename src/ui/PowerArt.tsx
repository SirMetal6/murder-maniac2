import type { ReactNode } from 'react';
import type { RoleId } from '../content/game';

export type PowerId = Exclude<RoleId, 'maniac'> | 'blackout' | 'conceal';

const chambers = Array.from({ length: 6 }, (_, i) => [60 + 31 * Math.sin((i * Math.PI) / 3), 60 - 31 * Math.cos((i * Math.PI) / 3)]);
// "i" è l'inchiostro, "a" il chiaro, "o" il foro nel colore del ruolo.
const art = (used: boolean): Record<PowerId, ReactNode> => ({
  sceriffo: <g className="spin"><circle className="i" cx="60" cy="60" r="54" /><circle className="o" cx="60" cy="60" r="7" />{chambers.map(([x, y], i) => <circle key={i} className={i || used ? 'o' : 'a'} cx={x} cy={y} r="12" />)}{!used && <circle className="i" cx="60" cy="29" r="4.500" />}</g>,
  giudice: <><g className="swing"><path className="i" d="M58 40H116V54H58Z" /><rect className="i" x="28" y="16" width="42" height="62" rx="9" /><path className="a" d="M28 28H70V36H28ZM28 58H70V66H28Z" /></g><rect className="i" x="8" y="92" width="84" height="18" rx="9" /></>,
  spia: <><path className="i" d="M74 74 112 110" strokeWidth="18" strokeLinecap="round" stroke="var(--pi)" /><circle className="i" cx="50" cy="50" r="46" /><path className="a" d="M14 50Q50 14 86 50 50 86 14 50Z" /><circle className="i look" cx="50" cy="50" r="13" /></>,
  celebrita: <><path className="i" d="m60 4 16 36 39 4-29 27 8 39-34-20-34 20 8-39L5 44l39-4z" /><path className="a glint" d="m60 30 8 18 20 2-15 13 4 20-17-10-17 10 4-20-15-13 20-2z" /></>,
  sindaco: <><g className="slip"><rect className="a" x="38" y="4" width="44" height="52" rx="5" /><path d="m48 28 9 9 16-18" fill="none" stroke="var(--pi)" strokeWidth="7" /></g><path className="i" d="M8 50H112V114Q112 118 108 118H12Q8 118 8 114Z" /><path className="o" d="M28 60H92V69H28Z" /></>,
  superstite: <><path className="i" d="M2 60Q60-6 118 60 60 126 2 60Z" /><circle className="a" cx="60" cy="60" r="25" /><circle className="i look" cx="60" cy="60" r="11" /></>,
  blackout: <><path className="a" d="M60 4A41 41 0 0 1 82 80Q78 84 78 92H42Q42 84 38 80A41 41 0 0 1 60 4Z" /><path className="i" d="M43 96H77V104H43ZM49 108H71V116H49Z" /><path d="M48 84V56L60 66 72 56V84" fill="none" stroke="var(--field)" strokeWidth="6" /><path d="M10 104 110 12" stroke="var(--pi)" strokeWidth="13" strokeLinecap="round" /></>,
  conceal: <><path d="M22 92Q12 20 60 16T98 92M36 104Q26 34 60 31T84 106M50 110Q42 48 60 46T70 112" fill="none" stroke="var(--cream)" strokeWidth="8" strokeLinecap="round" /><path className="i wipe" d="M-4 74 116 34 124 56 4 96Z" /></>,
});

export const PowerArt = ({ id, used = false }: { id: PowerId; used?: boolean }) => <svg viewBox="0 0 120 120" className={`power-art art-${id}`} aria-hidden="true">{art(used)[id]}</svg>;
