import { Fragment, useEffect, useRef, useState } from 'react';
import { ROLES, type RoleId } from '../content/game';
import { GUIDE } from '../content/guide';
import { read, write } from '../storage';
import { Figure } from '../ui/Figure';

const KEY = 'mm-role-seen';
/** La scena si vede una volta per ruolo e per partita. */
export const roleSeen = (mark: string) => read(KEY) === mark;
export const markRole = (mark: string) => write(KEY, mark);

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
    box.current!.showModal();
    // Chi cambia app non lascia il ruolo in vista.
    const hide = () => document.visibilityState === 'hidden' && onDone();
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, []);
  return (
    <dialog ref={box} className={`show reveal${id === 'maniac' ? ' light' : ''}${skip ? ' skip' : ''}`} style={{ ['--field' as string]: `var(--role-${id})` }} aria-labelledby="reveal-title" onCancel={(e) => { e.preventDefault(); onDone(); }}>
      <div className="flood" aria-hidden="true" />
      <div className="show-text">
        <p className="kicker">{id === 'superstite' ? 'Sei un' : 'Sei'}</p>
        <h2 id="reveal-title"><Letters text={role.name} /></h2>
        <p className="goal">{GUIDE[id].goal}</p>
      </div>
      <Figure id={id} />
      <button type="button" className="btn btn-ink" onClick={onDone}>Lo so solo io</button>
      <div className="cover seal" aria-hidden="true"><i><b>Top secret</b></i><i><b>Top secret</b></i><span className="slash" /></div>
      <button type="button" className="skip-btn" onClick={() => setSkip(true)}>Salta</button>
    </dialog>
  );
}
