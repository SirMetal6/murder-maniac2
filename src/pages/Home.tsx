import { ROLE_SOUND } from '../ui/scores';
import { play } from '../ui/sound';
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { FACTIONS, ROLES } from '../content/game';
import { TUTORIAL } from '../content/videos';
import { Brief } from '../ui/Brief';
import { Figure } from '../ui/Figure';
import { Lineup } from '../ui/Lineup';
import { isStill, usePop } from '../ui/motion';
import { Presentation } from '../ui/Presentation';
import { VideoPlayer, Videos } from '../ui/Videos';
import { Wordmark } from '../ui/Wordmark';
import { UPDATES } from '../content/updates';
import { UpdateCard } from './Updates';
import { EmptyPodium, Podium, useRanking } from './Ranking';

export function Home() {
  const [drawn, setDrawn] = useState(() => Math.floor(Math.random() * ROLES.length));
  const [draws, setDraws] = useState(0);
  const [visible, setVisible] = useState(false);
  const [held, setHeld] = useState(false);
  const [video, setVideo] = useState<string | null>(null);
  // Dal pulsante Tutorial: prima il video, poi si arriva al resto delle spiegazioni.
  const tour = useRef(false);
  const leave = () => {
    setVideo(null);
    if (!tour.current) return;
    tour.current = false;
    requestAnimationFrame(() => document.getElementById('storia')?.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth' }));
  };
  const role = ROLES[drawn];
  const card = useRef<HTMLDivElement>(null);
  // Il posto della carta cresce e non cala più: cambiando ruolo la pagina sotto non balla.
  useLayoutEffect(() => {
    const box = card.current!;
    box.style.minHeight = `${Math.max(parseFloat(box.style.minHeight) || 0, box.offsetHeight)}px`;
  }, [draws]);
  // Ogni tanto cambia da sola, ma solo se la si vede e nessuno la sta usando.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const watch = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.6 });
    watch.observe(card.current!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!visible || held || video) return;
    const timer = setTimeout(() => !isStill() && document.visibilityState === 'visible' && draw(), 6000);
    return () => clearTimeout(timer);
  }, [visible, held, video, draws]);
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
    const next = (drawn + 1 + Math.floor(Math.random() * (ROLES.length - 1))) % ROLES.length;
    setDrawn(next);
    setDraws(draws + 1);
    return ROLES[next].id;
  };
  // Toccando si sente il motivo del ruolo; quando cambia da sola resta zitta.
  const hush = useRef(() => {});
  const tap = () => {
    hush.current();
    hush.current = play(ROLE_SOUND[draw()]);
  };

  return (
    <>
      <section ref={hero} className="hero" onPointerMove={look} onPointerDown={look}>
        <Wordmark />
        <div className="hero-copy">
          <p className="tagline">Uno di voi è l’assassino.</p>
          <div className="actions">
            <a data-enter className="btn btn-ink" href="#/entra">Entra in partita</a>
            <button type="button" className="btn btn-line" onClick={() => { tour.current = true; setVideo(TUTORIAL); }}>Tutorial</button>
          </div>
        </div>
        <Lineup />
      </section>

      <div id="storia"><Brief onPlay={() => setVideo(TUTORIAL)} /><Presentation /><Videos /></div>

      <section className="roles" aria-labelledby="ruoli">
        <div className="wrap roles-box">
          <div className="roles-head"><h2 id="ruoli">Chi sarai?</h2><p>I ruoli possibili sono {ROLES.length}, ma non ci sono sempre tutti: il Mastermind sceglie quali usare, d’accordo con i giocatori.</p><p className="roles-hint">Tocca la carta per vederne un altro.</p></div>
          <div ref={card} className="card-slot" onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)} onPointerLeave={() => setHeld(false)} onFocus={(e) => e.target.matches(':focus-visible') && setHeld(true)} onBlur={() => setHeld(false)}><button type="button" className="card-tap" aria-label="Mostra un altro ruolo" onClick={tap} /><article key={draws} data-quiet className={`card card-${role.id}${role.faction === 'maniac' ? ' light' : ''}${draws ? ' is-drawn' : ''}`} style={{ ['--field' as string]: `var(--role-${role.id})` }}>
            <p className="card-side">{FACTIONS[role.faction].name}</p><h3>{role.name}</h3><p>{role.detail}</p><button type="button" className="mini" onClick={() => { hush.current(); setVideo(role.id); }}>Guarda il video</button><Figure id={role.id} />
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

      {video && <VideoPlayer id={video} onChange={setVideo} onClose={leave} />}
      {sticky && <div className="sticky"><a className="btn btn-red" href="#/entra">Entra in partita</a></div>}
    </>
  );
}
