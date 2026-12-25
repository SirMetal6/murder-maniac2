import { RULES, WEAPONS } from '../content/game';
import { Figure } from '../ui/Figure';
import { usePop } from '../ui/motion';
import { RULE_ART, WEAPON_ART } from '../ui/Props';
import { IntelArt, PodiumArt } from '../ui/Scenes';
import { Story } from '../ui/Story';

/** Tutte le regole stanno qui. */
export function HowTo() {
  usePop();
  return (
    <>
      <div className="howto"><h1>Come si gioca</h1><Story /></div>

      <section className="rules" aria-labelledby="regole">
        <div className="wrap">
          <h2 id="regole">Tre regole. Nessuna pietà.</h2>
          <ol>
            {RULES.map((rule, i) => (
              <li key={rule.title} data-pop>{RULE_ART[i]}<div><h3>{rule.title}</h3><p>{rule.text}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="weapons" aria-labelledby="armi">
        <div className="wrap">
          <h2 id="armi">Si uccide per finta.</h2>
          <ul>
            {WEAPONS.map((w, i) => <li key={w.title} data-pop>{WEAPON_ART[i]}<h3>{w.title}</h3><p>{w.text}</p></li>)}
          </ul>
        </div>
      </section>

      <section className="facts" aria-labelledby="notte">
        <div className="wrap">
          <h2 id="notte">Morire non è la fine.</h2>
          <ul>
            <li className="fact-ghost" data-pop><div><h3>I fantasmi tacciono</h3><p>Chi viene eliminato non parla, non fa gesti e non dà indizi ai vivi.</p></div><Figure id="superstite" dead /></li>
            <li className="fact-intel" data-pop><div><h3>L’Intelligence interviene</h3><p>Se lo chiede più della metà dei superstiti vivi, entra in vigore una regola a sorpresa.</p></div><IntelArt id="satellite" /></li>
            <li className="fact-points" data-pop><div><h3>Ogni partita vale punti</h3><p>Contano le vittorie, i voti azzeccati e arrivare in vita alla fine.</p></div><PodiumArt /></li>
          </ul>
        </div>
      </section>

      <section className="finale">
        <h2>Non fidarti di nessuno.</h2>
        <a className="btn btn-ink" href="#/entra">Entra in partita</a>
        <div className="peek" data-pop><Figure id="maniac" /></div>
      </section>
    </>
  );
}
