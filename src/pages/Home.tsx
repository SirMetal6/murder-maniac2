import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { FACTIONS, ROLES } from '../content/game';
import { Brief } from '../ui/Brief';
import { Figure } from '../ui/Figure';
import { Lineup } from '../ui/Lineup';
import { isStill, usePop } from '../ui/motion';
import { Story } from '../ui/Story';
import { VideoPlayer, Videos } from '../ui/Videos';
import { Wordmark } from '../ui/Wordmark';
import { UPDATES } from '../content/updates';
import { UpdateCard } from './Updates';
import { EmptyPodium, Podium, useRanking } from './Ranking';

export function Home() {
  const [drawn, setDrawn] = useState(() => Math.floor(Math.random() * ROLES.length));
  const [draws, setDraws] = useState(0);
  const [video, setVideo] = useState<string | null>(null);
  const role = ROLES[drawn];
  const card = useRef<HTMLDivElement>(null);
  // Il ruolo pescato arriva in mezzo allo schermo. Si misura il posto, perché la carta è ancora in volo.
  useEffect(() => {
    if (draws) card.current?.scrollIntoView?.({ behavior: isStill() ? 'auto' : 'smooth', block: 'center' });
  }, [draws]);
  const { data } = useRanking();
  const hero = useRef<HTMLElement>(null);
  const [sticky, setSticky] = useState(false);
  usePop();

  // Il pulsante in basso c'è solo quando nessun altro "Entra in partita" è visibile, e mai sopra il podio.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const seen = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
      setSticky(seen.size === 0);
    });
    document.querySelectorAll('[data-enter], [data-quiet]').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [draws]);

  // I personaggi seguono con gli occhi il dito o il mouse.
  const look = (e: PointerEvent) => {
    const box = hero.current!.getBoundingClientRect();
    hero.current!.style.setProperty('--lx', String(((e.clientX - box.left) / box.width) * 2 - 1));
    hero.current!.style.setProperty('--ly', String(((e.clientY - box.top) / box.height) * 2 - 1));
  };

  // Mai lo stesso ruolo due volte di fila.
  const draw = () => {
    setDrawn((drawn + 1 + Math.floor(Math.random() * (ROLES.length - 1))) % ROLES.length);
    setDraws(draws + 1);
  };

  return (
    <>
      <section ref={hero} className="hero" onPointerMove={look} onPointerDown={look}>
        <Wordmark />
        <div className="hero-copy">
          <p className="tagline">Uno di voi è l’assassino.</p>
          <div className="actions">
            <a data-enter className="btn btn-ink" href="#/entra">Entra in partita</a>
            <button type="button" className="btn btn-line" onClick={() => document.getElementById('storia')?.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' })}>Tutorial</button>
          </div>
        </div>
        <Lineup />
      </section>

      <div id="storia"><Brief /><Story /><Videos /></div>

      <section className="roles" aria-labelledby="ruoli">
        <div className="wrap roles-box">
          <div className="roles-head"><h2 id="ruoli">Chi sarai?</h2><p>I ruoli possibili sono {ROLES.length}, ma non ci sono sempre tutti: il Mastermind sceglie quali usare, d’accordo con i giocatori.</p><button type="button" className="btn btn-red" onClick={draw}>Pesca un ruolo</button></div>
          <div ref={card} className="card-slot"><article key={draws} data-quiet className={`card card-${role.id}${role.faction === 'maniac' ? ' light' : ''}${draws ? ' is-drawn' : ''}`} style={{ ['--field' as string]: `var(--role-${role.id})` }} aria-live="polite">
            <p className="card-side">{FACTIONS[role.faction].name}</p><h3>{role.name}</h3><p>{role.detail}</p><button type="button" className="mini" onClick={() => setVideo(role.id)}>Guarda il video</button><Figure id={role.id} />
          </article></div>
        </div>
      </section>

      <section className="rank-teaser" aria-labelledby="podio" data-quiet>
        <h2 id="podio">{data?.rows.length ? <>Chi comanda<br />in città</> : <>Il podio<br />ti aspetta.</>}</h2>
        <a className="btn btn-ink" href="#/classifica">Vedi la classifica</a>
        {data?.rows.length ? <Podium rows={data.rows} /> : <EmptyPodium />}
      </section>

      <section className="whatsnew" aria-labelledby="novita">
        <div className="wrap"><h2 id="novita">Aggiornamenti</h2><UpdateCard u={UPDATES[0]} level="h3" /><a className="btn btn-ink" href="#/novita">Tutti gli aggiornamenti</a></div>
      </section>

      <section className="finale">
        <h2>Non fidarti di nessuno.</h2>
        <a data-enter className="btn btn-ink" href="#/entra">Entra in partita</a>
        <div className="peek" data-pop><Figure id="maniac" /></div>
      </section>

      {video && <VideoPlayer id={video} onChange={setVideo} onClose={() => setVideo(null)} />}
      {sticky && <div className="sticky"><a className="btn btn-red" href="#/entra">Entra in partita</a></div>}
    </>
  );
}
