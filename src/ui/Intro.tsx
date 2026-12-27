import { useEffect, useRef, useState } from 'react';
import { Figure } from './Figure';
import { isStill, isWanted } from './motion';
import { introSound } from './scores';
import { play } from './sound';
import { justUpdated } from './version';
import { Wordmark } from './Wordmark';

export const wantsIntro = () => isWanted('mm-intro') && !isStill() && !justUpdated();

/** L'apertura: due occhi nel buio, una lama, il titolo. "onOpen" quando il sipario comincia ad alzarsi, "onDone" quando non c'è più. Un tocco la salta. */
export function Intro({ onOpen, onDone }: { onOpen: () => void; onDone: () => void }) {
  const [out, setOut] = useState(false);
  const hush = useRef(() => {});
  useEffect(() => {
    hush.current = play(introSound);
    const timer = setTimeout(() => setOut(true), 4300);
    return () => { clearTimeout(timer); hush.current(); };
  }, []);
  useEffect(() => {
    if (!out) return;
    onOpen();
    const timer = setTimeout(onDone, 750);
    return () => clearTimeout(timer);
  }, [out]);
  return (
    <section className={`opening${out ? ' is-out' : ''}`} aria-label="Intro" onClick={() => setOut(true)}>
      <div className="opening-back" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</div>
      <div className="opening-title" aria-hidden="true"><Wordmark /><p>Uno di voi è l’assassino.</p></div>
      <div className="opening-dark" aria-hidden="true">{['up', 'down'].map((side) => <div key={side} className={`half is-${side}`}><b className="glow" /><Figure id="maniac" /></div>)}</div>
      <i className="slash" aria-hidden="true" />
      <button type="button" className="opening-skip" onClick={() => setOut(true)}>Salta</button>
    </section>
  );
}
