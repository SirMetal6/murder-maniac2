import { useEffect, useRef, useState } from 'react';
import { ROLES, RULES, WEAPONS } from '../content/game';
import { Dossier } from '../ui/Dossier';
import { RoleCard } from '../ui/RoleCard';

const pick = () => ROLES[Math.floor(Math.random() * ROLES.length)];

export function Home() {
  const [role, setRole] = useState(pick);
  const [open, setOpen] = useState(false);
  const cta = useRef<HTMLAnchorElement>(null);
  const [sticky, setSticky] = useState(false);

  // Il pulsante in basso appare solo quando quello principale è uscito dallo schermo.
  useEffect(() => {
    if (!cta.current || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => setSticky(!entry.isIntersecting));
    observer.observe(cta.current);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    if (!open) setRole(pick());
    setOpen(!open);
  };

  return (
    <div className={sticky ? 'has-sticky' : undefined}>
      <section className="hero wrap">
        <div className="hero-copy rise">
          <h1>Uno di voi è l’assassino</h1>
          <p className="lead">
            Murder Maniac si gioca dal vivo, tra amici. Indagate e sospettate di persona: ruoli, delitti e voti li
            custodisce il telefono.
          </p>
          <a ref={cta} className="btn btn-primary" href="#/entra">Entra in partita</a>
        </div>
        <Dossier role={role} open={open} onToggle={toggle} />
      </section>

      <section className="section wrap" aria-labelledby="regole">
        <div className="section-head"><h2 id="regole">Le 3 regole d’oro</h2></div>
        <ol className="rules reveal">
          {RULES.map((rule) => (
            <li key={rule.title}><div><h3>{rule.title}</h3><p>{rule.text}</p></div></li>
          ))}
        </ol>
      </section>

      <section className="section wrap" aria-labelledby="ruoli">
        <div className="section-head">
          <h2 id="ruoli">Chi potresti essere</h2>
          <p className="lead">Tocca un ruolo per scoprire cosa sa fare.</p>
        </div>
        <h3 className="faction">Superstiti</h3>
        <ul className="roles reveal">
          {ROLES.filter((r) => r.faction === 'superstiti').map((r) => <RoleCard key={r.id} role={r} />)}
        </ul>
        <h3 className="faction">Maniac</h3>
        <ul className="roles reveal">
          {ROLES.filter((r) => r.faction === 'maniac').map((r) => <RoleCard key={r.id} role={r} />)}
        </ul>
      </section>

      <section className="section wrap" aria-labelledby="armi">
        <div className="section-head">
          <h2 id="armi">Armi per finta</h2>
          <p className="lead">Tre modi sicuri per simulare un delitto dal vivo.</p>
        </div>
        <ul className="weapons reveal">
          {WEAPONS.map((w) => <li key={w.title}><h3>{w.title}</h3><p>{w.text}</p></li>)}
        </ul>
      </section>

      <section className="section wrap notes" aria-label="Altre regole">
        <div>
          <h3>I fantasmi tacciono</h3>
          <p>Chi viene eliminato non può parlare, fare gesti o dare indizi ai vivi, nemmeno sulla propria morte.</p>
        </div>
        <div>
          <h3>L’Intelligence può intervenire</h3>
          <p>Se lo chiede più della metà dei superstiti vivi, entra in vigore una regola a sorpresa per tutta la partita.</p>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="classifica">
        <div className="empty">
          <h2 id="classifica">Classifica e archivio</h2>
          <p>Ancora nessuna partita conclusa. Qui troverete vincitori, delitti e meme.</p>
        </div>
      </section>

      <footer className="foot wrap">Murder Maniac è un gioco: solo armi finte e solo tra chi ha accettato di giocare.</footer>

      {sticky && (
        <div className="sticky"><a className="btn btn-primary" href="#/entra">Entra in partita</a></div>
      )}
    </div>
  );
}
