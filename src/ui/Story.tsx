import { useRef, useState, type ReactNode } from 'react';
import { POINTS } from '../../supabase/functions/_shared/ranking.ts';
import { WEAPONS, type RoleId } from '../content/game';
import { Figure } from './Figure';
import { isStill } from './motion';
import { RULE_ART, WEAPON_ART } from './Props';
import { Gavel, IntelArt, PodiumArt, Skyline, Suspect } from './Scenes';

const v = (o: Record<string, string | number>) => Object.fromEntries(Object.entries(o).map(([k, x]) => [`--${k}`, x]));
const Deal = ({ id, i }: { id: RoleId; i: number }) => (
  <div className="deal" style={v({ i, field: `var(--role-${id})` })}><div className="deal-front"><Figure id={id} /></div></div>
);

type Chapter = 'Inizio' | 'Delitti' | 'Indagini' | 'Finale';
const CHAPTERS: Chapter[] = ['Inizio', 'Delitti', 'Indagini', 'Finale'];

/** Tutto il regolamento. I numeri devono restare quelli del motore di gioco. */
export const STORY: { chapter: Chapter; color: string; title: string; text: string; art: ReactNode }[] = [
  {
    chapter: 'Inizio', color: 'var(--role-sceriffo)', title: 'Ricevi un ruolo segreto',
    text: 'Entri con il tuo codice e apri il fascicolo quando nessuno guarda. Il ruolo lo sai solo tu: non mostrarlo a nessuno.',
    art: <div className="s-deal"><Deal id="spia" i={0} /><Deal id="maniac" i={1} /><Deal id="giudice" i={2} /></div>,
  },
  {
    chapter: 'Inizio', color: 'var(--role-sensitiva)', title: 'Tre fazioni',
    text: 'I Superstiti sono tanti e non si conoscono. I Maniac sono pochi, sanno chi sono i complici e uccidono. I Neutrali giocano da soli, con un obiettivo segreto.',
    art: <div className="s-sides"><Figure id="superstite" /><Figure id="maniac" /><Figure id="giullare" /></div>,
  },
  {
    chapter: 'Inizio', color: 'var(--role-sindaco)', title: 'Il Mastermind muove i fili',
    text: 'È l’arbitro: conferma i delitti, apre il Tribunale e può mettere in pausa. Può anche aggiungere regole, come il coprifuoco o il voto pubblico.',
    art: <div className="s-strings"><svg viewBox="0 0 300 150" aria-hidden="true"><path d="M150 34 58 150M150 34V150M150 34 242 150" fill="none" stroke="var(--ink)" strokeWidth="4" /><path d="M52 16Q52 6 62 6H238Q248 6 248 16V26Q248 36 238 36H62Q52 36 52 26Z" fill="var(--ink)" /><path d="M141-20H159V60Q159 68 150 68T141 60Z" fill="var(--red)" /></svg><Figure id="spia" /><Figure id="celebrita" /><Figure id="giudice" /></div>,
  },
  {
    chapter: 'Delitti', color: 'var(--role-superstite)', title: 'Fate la vita di sempre',
    text: 'Si gioca dal vivo, a una festa o in vacanza, anche per giorni. Il Maniac aspetta il momento giusto e colpisce per finta, con una di queste armi.',
    art: <div className="s-stalk"><Figure id="superstite" /><Figure id="maniac" /><b>Alle spalle!</b></div>,
  },
  {
    chapter: 'Delitti', color: 'var(--role-celebrita)', ...WEAPONS[0],
    art: <div className="s-prop">{WEAPON_ART[0]}</div>,
  },
  {
    chapter: 'Delitti', color: 'var(--role-spia)', ...WEAPONS[1],
    art: <div className="s-prop">{WEAPON_ART[1]}</div>,
  },
  {
    chapter: 'Delitti', color: 'var(--role-giudice)', ...WEAPONS[2],
    art: <div className="s-prop">{WEAPON_ART[2]}</div>,
  },
  {
    chapter: 'Delitti', color: 'var(--role-medico)', title: 'Nessun testimone',
    text: 'Se un altro superstite vivo vede l’attacco, l’omicidio fallisce. Il Maniac si ritira senza lasciare segni.',
    art: <div className="s-prop">{RULE_ART[0]}</div>,
  },
  {
    chapter: 'Delitti', color: 'var(--role-sceriffo)', title: 'Si colpisce quando si può',
    text: 'Tra un delitto e l’altro non c’è attesa. Il Mastermind può però imporre una pausa di 24 ore.',
    art: <div className="s-prop">{RULE_ART[2]}</div>,
  },
  {
    chapter: 'Delitti', color: 'var(--role-superstite)', title: 'Il cadavere si scopre dopo',
    text: 'Il Maniac segnala il delitto al Mastermind. La vittima non lo dice a nessuno: la notizia esce più tardi, di solito dopo 15-30 minuti.',
    art: <div className="s-prop">{RULE_ART[1]}</div>,
  },
  {
    chapter: 'Delitti', color: 'var(--role-celebrita)', title: 'Il telefono dà la notizia',
    text: 'Il bollettino dice a tutti chi è morto, con che arma e a che ora. Il luogo resta un mistero.',
    art: <div className="s-phone"><i /><p style={v({ i: 0 })}><b>Hanno ucciso Carla</b></p><p style={v({ i: 1 })}>Arma <b>Rossetto</b></p><p style={v({ i: 2 })}>Ora <b>21:40</b></p><p style={v({ i: 3 })}>Luogo <b>???</b></p></div>,
  },
  {
    chapter: 'Delitti', color: 'var(--role-sensitiva)', title: 'I Maniac giocano sporco',
    text: 'Una volta per partita, il Blackout ferma chat, richieste e bollettini per 30 minuti. E l’Occultamento nasconde arma, ora e luogo di un delitto.',
    art: <Skyline />,
  },
  {
    chapter: 'Indagini', color: 'var(--role-spia)', title: 'Indagate e mentite',
    text: 'Confrontate gli alibi, scrivetevi in chat, segnate i sospetti. Quasi ogni ruolo ha un potere: usalo al momento giusto.',
    art: <div className="s-chat"><p style={v({ i: 0 })}>Dov’eri alle 21:40?</p><p style={v({ i: 1 })}>In cucina, con Bruno.</p><p style={v({ i: 2 })}>Bruno era con me.</p><b className="stamp">Bugia</b></div>,
  },
  {
    chapter: 'Indagini', color: 'var(--role-giudice)', title: 'Il Tribunale decide',
    text: 'Quando lo chiedete in abbastanza, si vota. Chi prende più voti è fuori, colpevole o no. In parità nessuno è condannato, a meno che il Giudice abbia scelto uno dei due.',
    art: <div className="s-court"><Suspect bars /><Gavel /><ul><li style={v({ i: 0, w: '92%' })} /><li style={v({ i: 1, w: '48%' })} /><li style={v({ i: 2, w: '26%' })} /></ul></div>,
  },
  {
    chapter: 'Indagini', color: 'var(--role-sindaco)', title: 'L’Intelligence interviene',
    text: 'Se lo chiede più della metà dei vivi, entra in vigore una regola a sorpresa. Per chiederne un’altra passano 24 ore.',
    art: <div className="s-prop"><IntelArt id="satellite" /></div>,
  },
  {
    chapter: 'Finale', color: 'var(--role-superstite)', title: 'I fantasmi tacciono',
    text: 'Chi viene eliminato non parla, non fa gesti e non dà indizi ai vivi. Può però scommettere, una volta sola, su chi è un Maniac.',
    art: <div className="s-ghost"><Figure id="superstite" dead /></div>,
  },
  {
    chapter: 'Finale', color: 'var(--red)', title: 'Chi vince?',
    text: 'I Superstiti, se eliminano tutti i Maniac. I Maniac, se restano in tanti quanti gli altri, o se il tempo finisce dopo almeno un delitto.',
    art: <div className="s-end"><div><Figure id="sceriffo" /><Figure id="celebrita" /><Figure id="sindaco" /></div><b>VS</b><Figure id="maniac" /></div>,
  },
  {
    chapter: 'Finale', color: 'var(--role-celebrita)', title: 'Ogni partita vale punti',
    text: `${POINTS.win} se vinci, ${POINTS.hit} allo Sceriffo che colpisce un Maniac. Ne vale ${POINTS.vote} ogni voto contro un vero Maniac, ogni delitto, arrivare in vita alla fine e la scommessa vinta da fantasma.`,
    art: <div className="s-prop"><PodiumArt /></div>,
  },
];

/** Il regolamento completo, da scorrere con il dito. Fermo finché nessuno lo muove. */
export function Story() {
  const [at, setAt] = useState(0);
  const track = useRef<HTMLUListElement>(null);
  const last = at === STORY.length - 1;
  const step = () => (track.current!.children[1] as HTMLElement).offsetLeft - (track.current!.children[0] as HTMLElement).offsetLeft;
  const go = (n: number) => track.current!.scrollTo({ left: n * step(), behavior: isStill() ? 'auto' : 'smooth' });
  return (
    <section className="story" data-at={at} aria-labelledby="storia-titolo">
      <div className="wrap" data-quiet>
        <h2 id="storia-titolo">Il regolamento</h2>
        <div className="story-chapters" role="group" aria-label="Capitoli">
          {CHAPTERS.map((c) => <button key={c} type="button" aria-current={STORY[at].chapter === c ? 'step' : undefined} onClick={() => go(STORY.findIndex((s) => s.chapter === c))}>{c}</button>)}
        </div>
        <ul ref={track} className="story-track" tabIndex={0} aria-label={`Il regolamento in ${STORY.length} scene`} onScroll={() => setAt(Math.min(STORY.length - 1, Math.round(track.current!.scrollLeft / step())))}>
          {STORY.map(({ color, title, text, art }, i) => (
            <li key={title} className={`story-box${color === 'var(--red)' ? ' light' : ''}`} style={v({ field: color })}>
              <div className="story-art" aria-hidden="true">{art}</div>
              <div className="story-text"><p className="story-count">{i + 1} di {STORY.length}</p><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ul>
        <div className="story-keys">
          <span className="story-bar" aria-hidden="true"><i style={v({ part: (at + 1) / STORY.length })} /></span>
          <button type="button" className="btn btn-quiet" disabled={at === 0} onClick={() => go(at - 1)}>Indietro</button>
          <button type="button" className="btn btn-red" onClick={() => go(last ? 0 : at + 1)}>{last ? 'Da capo' : 'Avanti'}</button>
        </div>
      </div>
    </section>
  );
}
