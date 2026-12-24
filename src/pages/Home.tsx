import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ROLES, RULES, WEAPONS } from '../content/game';
import { Figure } from '../ui/Figure';
import { Lineup, useLights } from '../ui/Lineup';
import { usePop } from '../ui/motion';
import { RULE_ART, WEAPON_ART } from '../ui/Props';
import { Wordmark } from '../ui/Wordmark';
import { Podium, useRanking } from './Ranking';

export function Home() {
  const lights = useLights();
  const { data } = useRanking();
  const hero = useRef<HTMLElement>(null);
  const deck = useRef<HTMLUListElement>(null);
  const [sticky, setSticky] = useState(false);
  usePop();

  // Il pulsante in basso c'è solo quando nessun altro "Entra in partita" è visibile.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const seen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setSticky(seen.size === 0);
    });
    document.querySelectorAll('[data-enter]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // I personaggi seguono con gli occhi il dito o il mouse.
  const look = (e: PointerEvent) => {
    const box = hero.current!.getBoundingClientRect();
    hero.current!.style.setProperty('--lx', String(((e.clientX - box.left) / box.width) * 2 - 1));
    hero.current!.style.setProperty('--ly', String(((e.clientY - box.top) / box.height) * 2 - 1));
  };

  const slide = (way: number) => {
    const still = document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
    const card = deck.current!.firstElementChild as HTMLElement;
    deck.current!.scrollBy({ left: way * (card.offsetWidth + 16), behavior: still ? 'auto' : 'smooth' });
  };

  return (
    <>
      <section ref={hero} className={`hero${lights.dark ? ' dark' : ''}`} onPointerMove={look} onPointerDown={look}>
        <Wordmark />
        <div className="hero-copy">
          <p className="tagline">Uno di voi è l’assassino.</p>
          <div className="actions">
            <a data-enter className="btn btn-ink" href="#/entra">Entra in partita</a>
            <button type="button" className="btn btn-line" onClick={lights.press}>{lights.over ? 'Ricomincia' : 'Spegni la luce'}</button>
          </div>
          <p className="news" role="status">{lights.news}</p>
        </div>
        <Lineup alive={lights.alive} />
      </section>

      <section className="roles" aria-labelledby="ruoli">
        <div className="wrap roles-head">
          <h2 id="ruoli">Chi sarai?</h2>
          <div className="arrows">
            <button type="button" className="round" aria-label="Ruoli precedenti" onClick={() => slide(-1)}><Arrow flip /></button>
            <button type="button" className="round" aria-label="Ruoli successivi" onClick={() => slide(1)}><Arrow /></button>
          </div>
        </div>
        <ul ref={deck} className="deck" tabIndex={0} aria-label="I sette ruoli" data-pop>
          {ROLES.map((role, i) => (
            <li key={role.id} className={`card card-${role.id}`} style={{ ['--field' as string]: `var(--role-${role.id})`, ['--i' as string]: i }}>
              <h3>{role.name}</h3>
              <p>{role.detail}</p>
              <Figure id={role.id} />
            </li>
          ))}
        </ul>
      </section>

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
          <dl className="notes">
            <div><dt>I fantasmi tacciono</dt><dd>Chi viene eliminato non parla, non fa gesti e non dà indizi ai vivi.</dd></div>
            <div><dt>L’Intelligence interviene</dt><dd>Se lo chiede più della metà dei superstiti vivi, entra in vigore una regola a sorpresa.</dd></div>
            <div><dt>Ogni partita vale punti</dt><dd>Contano le vittorie, i voti azzeccati e arrivare in vita alla fine.</dd></div>
          </dl>
        </div>
      </section>

      <section className="rank-teaser" aria-labelledby="podio">
        <h2 id="podio">{data?.rows.length ? 'Chi comanda in città' : 'Il podio ti aspetta.'}</h2>
        {data?.rows.length ? <Podium rows={data.rows} /> : null}
        <a className="btn btn-ink" href="#/classifica">Vedi la classifica</a>
      </section>

      <section className="finale">
        <h2>Non fidarti di nessuno.</h2>
        <a data-enter className="btn btn-ink" href="#/entra">Entra in partita</a>
        <div className="peek" data-pop><Figure id="maniac" /></div>
      </section>

      {sticky && <div className="sticky"><a className="btn btn-red" href="#/entra">Entra in partita</a></div>}
    </>
  );
}

function Arrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={flip ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  );
}
