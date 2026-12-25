import { useRef, useState, type ReactNode } from 'react';
import type { RoleId } from '../content/game';
import { Figure } from './Figure';
import { isStill } from './motion';
import { Gavel, Suspect } from './Scenes';

const v = (o: Record<string, string | number>) => Object.fromEntries(Object.entries(o).map(([k, x]) => [`--${k}`, x]));
const Deal = ({ id, i }: { id: RoleId; i: number }) => (
  <div className="deal" style={v({ i, field: `var(--role-${id})` })}><div className="deal-front"><Figure id={id} /></div></div>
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

/** La partita in sei scene, da scorrere con il dito. Ferma finché nessuno la muove. */
export function Story() {
  const [at, setAt] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const last = at === STORY.length - 1;
  const step = () => (track.current!.children[1] as HTMLElement).offsetLeft - (track.current!.children[0] as HTMLElement).offsetLeft;
  const go = (n: number) => track.current!.scrollTo({ left: n * step(), behavior: isStill() ? 'auto' : 'smooth' });
  return (
    <section className="story" aria-labelledby="storia-titolo">
      <div className="wrap" data-quiet>
        <h2 id="storia-titolo">Non hai capito? Guarda qui.</h2>
        <ul ref={track} className="story-track" tabIndex={0} aria-label="Come si gioca, in sei scene" onScroll={() => setAt(Math.min(STORY.length - 1, Math.round(track.current!.scrollLeft / step())))}>
          {STORY.map(({ color, title, text, art }, i) => (
            <li key={title} className={`story-box${i === STORY.length - 1 ? ' light' : ''}`} style={v({ field: color })}>
              <div className="story-art" aria-hidden="true">{art}</div>
              <div className="story-text"><p className="story-count">{i + 1} di {STORY.length}</p><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ul>
        <div className="story-keys">
          <button type="button" className="btn btn-quiet" disabled={at === 0} onClick={() => go(at - 1)}>Indietro</button>
          <span className="story-dots" aria-hidden="true">{STORY.map((s, i) => <i key={s.title} className={i === at ? 'now' : undefined} />)}</span>
          <button type="button" className="btn btn-red" onClick={() => go(last ? 0 : at + 1)}>{last ? 'Da capo' : 'Avanti'}</button>
        </div>
      </div>
    </section>
  );
}
