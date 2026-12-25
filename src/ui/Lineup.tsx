import { useState } from 'react';
import { ROLES } from '../content/game';
import { Figure } from './Figure';

/** Sette volti del manifesto, diversi a ogni apertura: tre dietro e quattro davanti. */
export function Lineup() {
  const [cast] = useState(() => {
    const deck = ROLES.map((r) => r.id);
    return Array.from({ length: 7 }, () => deck.splice(Math.floor(Math.random() * deck.length), 1)[0]);
  });
  return <div className="lineup" aria-hidden="true">{cast.map((id, i) => <div key={id} className={`spot spot-${i}`} data-role={id} style={{ ['--i' as string]: i }}><Figure id={id} /></div>)}</div>;
}
