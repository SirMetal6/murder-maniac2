import { Figure } from '../ui/Figure';

export function Enter() {
  return (
    <section className="finale enter">
      <h1>La porta è ancora chiusa.</h1>
      <p>L’accesso non è ancora attivo. Da qui entreranno giocatori e Mastermind.</p>
      <a className="btn btn-ink" href="#/">Torna alla home</a>
      <div className="peek"><Figure id="maniac" /></div>
    </section>
  );
}
