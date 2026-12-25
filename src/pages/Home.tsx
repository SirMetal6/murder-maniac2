import { useRef, type PointerEvent } from 'react';
import { getToken } from '../game/client';
import { Lineup } from '../ui/Lineup';
import { Wordmark } from '../ui/Wordmark';

/** Una schermata sola: si entra, oppure si va a leggere. */
export function Home() {
  const hero = useRef<HTMLElement>(null);
  // I personaggi seguono con gli occhi il dito o il mouse.
  const look = (e: PointerEvent) => {
    const box = hero.current!.getBoundingClientRect();
    hero.current!.style.setProperty('--lx', String(((e.clientX - box.left) / box.width) * 2 - 1));
    hero.current!.style.setProperty('--ly', String(((e.clientY - box.top) / box.height) * 2 - 1));
  };
  const playing = !!getToken();
  return (
    <section ref={hero} className="hero" onPointerMove={look} onPointerDown={look}>
      <Wordmark />
      <div className="hero-copy">
        <p className="tagline">Uno di voi è l’assassino.</p>
        <a className="btn btn-ink" href={playing ? '#/gioco' : '#/entra'}>{playing ? 'Torna in partita' : 'Entra in partita'}</a>
        <nav className="doors" aria-label="Da leggere">
          <a href="#/come-si-gioca">Come si gioca</a><a href="#/ruoli">I ruoli</a><a href="#/classifica">Classifica</a><a href="#/novita">Novità</a>
        </nav>
      </div>
      <Lineup />
    </section>
  );
}
