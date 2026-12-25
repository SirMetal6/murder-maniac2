import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { RoleId } from '../content/game';
import { Figure } from './Figure';
import { Gavel, Suspect } from './Scenes';

const v = (o: Record<string, string | number>) => Object.fromEntries(Object.entries(o).map(([k, x]) => [`--${k}`, x]));
const Deal = ({ id, i }: { id: RoleId; i: number }) => (
  <div className="deal" style={v({ i, field: `var(--role-${id})` })}><div className="deal-front"><Figure id={id} /></div><div className="deal-back">?</div></div>
);

const STORY: { color: string; title: string; text: string; art: ReactNode }[] = [
  {
    color: 'var(--role-sceriffo)',
    title: 'Ricevi un ruolo segreto',
    text: 'Entri con il tuo codice e apri il fascicolo quando nessuno guarda. Quasi tutti siete Superstiti. Almeno uno è il Maniac.',
    art: <div className="s-deal"><Deal id="spia" i={0} /><Deal id="maniac" i={1} /><Deal id="giudice" i={2} /></div>,
  },
  {
    color: 'var(--role-superstite)',
    title: 'Fate la vita di sempre',
    text: 'Si gioca dal vivo, a una festa o in vacanza, anche per giorni. Il Maniac aspetta che tu resti senza testimoni e ti colpisce per finta.',
    art: <div className="s-stalk"><Figure id="superstite" /><Figure id="maniac" /><b>Alle spalle!</b></div>,
  },
  {
    color: 'var(--role-celebrita)',
    title: 'Il telefono dà la notizia',
    text: 'Il Mastermind conduce la partita e registra il delitto. Tutti leggono chi è morto, con che arma e a che ora. Il luogo resta un mistero.',
    art: <div className="s-phone"><i /><p style={v({ i: 0 })}><b>Hanno ucciso Carla</b></p><p style={v({ i: 1 })}>Arma <b>Rossetto</b></p><p style={v({ i: 2 })}>Ora <b>21:40</b></p><p style={v({ i: 3 })}>Luogo <b>???</b></p></div>,
  },
  {
    color: 'var(--role-spia)',
    title: 'Indagate e mentite',
    text: 'Confrontate gli alibi, scrivetevi in chat, segnate i sospetti. Ogni ruolo ha un potere: usalo al momento giusto.',
    art: <div className="s-chat"><p style={v({ i: 0 })}>Dov’eri alle 21:40?</p><p style={v({ i: 1 })}>In cucina, con Bruno.</p><p style={v({ i: 2 })}>Bruno era con me.</p><b className="stamp">Bugia</b></div>,
  },
  {
    color: 'var(--role-giudice)',
    title: 'Il Tribunale decide',
    text: 'Quando lo chiedete in abbastanza, si vota. Chi prende più voti è fuori dal gioco, colpevole o no.',
    art: <div className="s-court"><Suspect bars /><Gavel /><ul><li style={v({ i: 0, w: '92%' })} /><li style={v({ i: 1, w: '48%' })} /><li style={v({ i: 2, w: '26%' })} /></ul></div>,
  },
  {
    color: 'var(--red)',
    title: 'Chi vince?',
    text: 'I Superstiti, se eliminano tutti i Maniac. I Maniac, se restano in tanti quanti gli altri, o se il tempo finisce dopo almeno un delitto.',
    art: <div className="s-end"><div><Figure id="sceriffo" /><Figure id="celebrita" /><Figure id="sindaco" /></div><b>VS</b><Figure id="maniac" /></div>,
  },
];
const EACH = 7000;
const still = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** La partita in sei scene. Va avanti da sola finché è sullo schermo e nessuno la tocca. */
export function Story() {
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(true);
  const [near, setNear] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const playing = auto && near && !still();

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const watch = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0.5 });
    watch.observe(box.current!);
    return () => watch.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => (at < STORY.length - 1 ? setAt(at + 1) : setAuto(false)), EACH);
    return () => clearTimeout(timer);
  }, [playing, at]);

  const go = (n: number) => {
    setAuto(false);
    setAt((n + STORY.length) % STORY.length);
  };
  const { color, title, text, art } = STORY[at];
  const last = at === STORY.length - 1;
  return (
    <section className="story" aria-labelledby="storia">
      <div className="wrap">
        <h2 id="storia">Non hai capito? Guarda qui.</h2>
        <div ref={box} data-quiet className={`story-box${last ? ' light' : ''}${near ? '' : ' waiting'}`} style={v({ field: color })} role="group" aria-roledescription="presentazione" aria-label="Come si gioca, in sei scene">
          <div className="story-bar" aria-hidden="true">{STORY.map((s, i) => <i key={s.title} className={i < at ? 'done' : i === at ? (playing ? 'now' : 'done') : undefined} style={v({ each: `${EACH}ms` })} />)}</div>
          <div className="story-art" key={`art${at}`} aria-hidden="true">{art}</div>
          <div className="story-text" key={`text${at}`} aria-live={auto ? 'off' : 'polite'}><p className="story-count">{at + 1} di {STORY.length}</p><h3>{title}</h3><p>{text}</p></div>
          <div className="story-keys">
            <button type="button" className="btn btn-line" disabled={at === 0} onClick={() => go(at - 1)}>Indietro</button>
            {playing && <button type="button" className="btn btn-line" onClick={() => setAuto(false)}>Ferma</button>}
            <button type="button" className="btn btn-ink" onClick={() => go(at + 1)}>{last ? 'Da capo' : 'Avanti'}</button>
          </div>
        </div>
      </div>
    </section>
  );
}
