import { useState } from 'react';
import { Row } from '../content/deck';
import { Deck } from './Deck';

/** La locandina della presentazione. */
export function Presentation() {
  const [open, setOpen] = useState(false);
  return (
    <section className="intro wrap" aria-labelledby="presentazione" data-quiet>
      <h2 id="presentazione">La presentazione</h2>
      <p className="story-lead">Tutto il gioco, passo per passo. Bella anche sulla TV.</p>
      <button type="button" className="intro-poster" onClick={() => setOpen(true)}>
        <span className="intro-title">Come si gioca a Murder Maniac</span>
        <span className="btn btn-ink">Apri la presentazione</span>
        <Row ids={['spia', 'sceriffo', 'maniac', 'giullare', 'medico']} />
      </button>
      {open && <Deck onClose={() => setOpen(false)} />}
    </section>
  );
}
