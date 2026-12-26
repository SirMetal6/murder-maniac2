import { useState } from 'react';
import { DECK, Row } from '../content/deck';
import { Deck } from './Deck';

const CHAPTERS = [...new Set(DECK.map((s) => s.chapter))].slice(1);

/** La locandina della presentazione: si apre dall'inizio o dal capitolo che serve. */
export function Presentation() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="intro wrap" aria-labelledby="presentazione" data-quiet>
      <h2 id="presentazione">La presentazione</h2>
      <p className="story-lead">Tutto il gioco, passo per passo. Bella anche sulla TV.</p>
      <button type="button" className="intro-poster" onClick={() => setOpen(0)}>
        <span className="intro-title">Come si gioca a Murder Maniac</span>
        <span className="btn btn-ink">Apri la presentazione</span>
        <Row ids={['spia', 'sceriffo', 'maniac', 'giullare', 'medico']} />
      </button>
      <ul className="intro-chapters" aria-label="Capitoli">{CHAPTERS.map((c) => <li key={c}><button type="button" onClick={() => setOpen(DECK.findIndex((s) => s.chapter === c))}>{c}</button></li>)}</ul>
      {open !== null && <Deck start={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
