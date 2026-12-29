import { Fragment, useEffect, useRef, useState } from 'react';
import { FACTIONS, ROLES, type RoleId } from '../content/game';
import { GUIDE } from '../content/guide';
import { Aura } from '../ui/Aura';
import { Figure } from '../ui/Figure';
import { isStill } from '../ui/motion';
import { revealSound, ROLE_SOUND } from '../ui/scores';
import { play } from '../ui/sound';

/** Lunghezza della parola più lunga: i titoli si stringono quanto basta per farla stare. */
export const longest = (text: string) => Math.max(...text.split(' ').map((w) => w.length));

export const Letters = ({ text }: { text: string }) => (
  <><span className="sr">{text}</span><span aria-hidden="true">{text.split(' ').map((word, w, all) => {
    const before = all.slice(0, w).join('').length;
    return <Fragment key={w}><span className="glyphs">{[...word].map((c, i) => <span className="glyph" key={i} style={{ ['--i' as string]: before + i }}>{c}</span>)}</span>{w < all.length - 1 && ' '}</Fragment>;
  })}</span></>
);

/** Il sigillo si squarcia, due occhi si aprono al buio, poi il colore invade lo schermo e il personaggio salta fuori. */
export function Reveal({ role: id, onDone }: { role: RoleId; onDone: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [skip, setSkip] = useState(false);
  const role = ROLES.find((r) => r.id === id)!;
  useEffect(() => {
    if (!box.current!.open) box.current!.showModal();
    // Senza animazioni, o saltandole, si arriva subito al motivo del ruolo.
    const stop = play(skip || isStill() ? ROLE_SOUND[id] : revealSound(id), skip ? undefined : [40, 700, 40, 500, 160]);
    return stop;
  }, [skip]);
  useEffect(() => {
    // Chi cambia app non lascia il ruolo in vista.
    const hide = () => document.visibilityState === 'hidden' && onDone();
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, []);
  return (
    <dialog ref={box} className={`show reveal${role.faction === 'maniac' ? ' light' : ''}${skip ? ' skip' : ''}`} style={{ ['--field' as string]: `var(--role-${id})` }} aria-labelledby="reveal-title" onCancel={(e) => { e.preventDefault(); onDone(); }}>
      <div className="flood" aria-hidden="true" />
      <Aura />
      <div className="show-text">
        <p className="kicker">{id === 'superstite' ? 'Sei un' : 'Sei'}</p>
        <h2 id="reveal-title"><Letters text={role.name} /></h2>
        <p className="faction-tag">Fazione: {FACTIONS[role.faction].name}</p>
        <p className="goal">{GUIDE[id].goal}</p>
      </div>
      <Figure id={id} />
      <button type="button" className="btn btn-ink" onClick={onDone}>Ricevuto</button>
      <div className="cover seal" aria-hidden="true"><i><b>Top secret</b></i><i><b>Top secret</b></i><span className="slash" /></div>
      <button type="button" className="skip-btn" onClick={() => setSkip(true)}>Salta</button>
    </dialog>
  );
}
