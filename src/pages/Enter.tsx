import { Stamp } from '../ui/Stamp';

export function Enter() {
  return (
    <section className="enter wrap rise">
      <Stamp>In preparazione</Stamp>
      <h1>L’accesso non è ancora attivo</h1>
      <p className="lead">Stiamo costruendo la nuova versione. Da qui entreranno giocatori e Mastermind.</p>
      <a className="btn btn-quiet" href="#/">Torna alla home</a>
    </section>
  );
}
