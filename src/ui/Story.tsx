import { useEffect, useRef, useState, type ComponentType } from 'react';
import { POINTS } from '../../supabase/functions/_shared/ranking.ts';
import { isStill } from './motion';
import * as art from './StoryArt';

type Chapter = 'Inizio' | 'Delitti' | 'Indagini' | 'Finale';
const CHAPTERS: Record<Chapter, string> = { Inizio: 'var(--role-sceriffo)', Delitti: 'var(--red)', Indagini: 'var(--role-sindaco)', Finale: 'var(--role-spia)' };

/** Una partita raccontata dall'inizio alla fine: "tale" è quello che succede, "rule" la regola che insegna. I numeri devono restare quelli del motore di gioco. */
export const STORY: { chapter: Chapter; Art: ComponentType; title: string; tale: string; rule: string }[] = [
  { chapter: 'Inizio', Art: art.Friends, title: 'Cinque amici, un gioco', tale: 'Ada, Bruno, Carla, Dino ed Elsa passano il weekend insieme.', rule: 'Si gioca dal vivo mentre fate la vita di sempre: a una festa o in vacanza, anche per giorni.' },
  { chapter: 'Inizio', Art: art.Secret, title: 'Ognuno ha un segreto', tale: 'A Bruno tocca il Maniac: è lui l’assassino, e nessun altro lo sa.', rule: 'Entri con il tuo codice e apri il fascicolo quando nessuno guarda. Il ruolo non si mostra mai. Quali ruoli ci sono lo sceglie il Mastermind, d’accordo con i giocatori.' },
  { chapter: 'Inizio', Art: art.Sides, title: 'Da che parte stanno?', tale: 'Ada, Carla e Dino devono scoprire Bruno. Elsa gioca da sola.', rule: 'I Superstiti cercano i Maniac. I Maniac eliminano gli altri e, se sono più di uno, si conoscono. Un Neutrale ha un obiettivo tutto suo.' },
  { chapter: 'Inizio', Art: art.Referee, title: 'Qualcuno fa l’arbitro', tale: 'Il sesto amico è il Mastermind: sa tutto e non sta con nessuno.', rule: 'Conferma i delitti, manda le notizie e apre il Tribunale. Può mettere in pausa e aggiungere regole, come il coprifuoco.' },
  { chapter: 'Delitti', Art: art.Alone, title: 'Bruno aspetta', tale: 'Carla è con Dino: troppo rischioso. Dino esce, e Bruno si avvicina.', rule: 'Nessun testimone: se un altro vivo vede l’attacco, il delitto fallisce e il Maniac si ritira senza lasciare segni.' },
  { chapter: 'Delitti', Art: art.Weapons, title: 'Colpisce per finta', tale: 'Bruno le segna il polso con il rossetto e sussurra la condanna.', rule: 'Le armi sono solo esempi. Contano i tipi: un segno sulla pelle, un colpo da lontano, qualcosa nel bicchiere. L’oggetto lo scegli tu, purché innocuo.' },
  { chapter: 'Delitti', Art: art.Report, title: 'Carla fa finta di niente', tale: 'Lei non dice nulla. Bruno avvisa di nascosto il Mastermind.', rule: 'La notizia esce dopo, di solito in 15-30 minuti. Intanto il Maniac può già colpire ancora, salvo che il Mastermind imponga una pausa di 24 ore.' },
  { chapter: 'Delitti', Art: art.News, title: 'Lo scoprono tutti', tale: 'I telefoni suonano: hanno ucciso Carla.', rule: 'Il bollettino dice chi è morto, con che arma e a che ora. Il luogo resta un mistero.' },
  { chapter: 'Delitti', Art: art.Tricks, title: 'Bruno ha due trucchi', tale: 'Può spegnere la città, o far sparire le prove.', rule: 'Una volta per partita, il Blackout ferma chat, richieste e bollettini per 30 minuti. L’Occultamento nasconde arma, ora e luogo di un delitto.' },
  { chapter: 'Indagini', Art: art.Ghost, title: 'Carla sa, ma tace', tale: 'Ha visto chi l’ha colpita. Ora però è un fantasma.', rule: 'Chi è eliminato non parla, non fa gesti e non dà indizi. Può scommettere una volta sola su chi è un Maniac, ma non vale chi l’ha colpito.' },
  { chapter: 'Indagini', Art: art.Lies, title: 'Qualcuno mente', tale: 'Bruno dice che era con Dino. Dino lo smentisce.', rule: 'Confrontate gli alibi con l’ora del delitto, scrivetevi in chat e segnate i sospetti. Mentire è permesso.' },
  { chapter: 'Indagini', Art: art.Powers, title: 'Ada usa il suo potere', tale: 'È la Portinaia, e teneva d’occhio proprio Bruno.', rule: 'Quasi ogni ruolo ha un potere e si usa dal fascicolo. Decidi tu quando, e se raccontare agli altri che cosa hai scoperto.' },
  { chapter: 'Indagini', Art: art.Help, title: 'Chiedono aiuto', tale: 'Ada, Dino ed Elsa chiamano l’Intelligence: sono tre su quattro.', rule: 'Se lo chiede più della metà dei vivi, entra in vigore una regola a sorpresa. Per averne un’altra passano 24 ore.' },
  { chapter: 'Indagini', Art: art.Court, title: 'Si va in Tribunale', tale: 'Tre voti contro Bruno, uno contro Dino: Bruno è fuori.', rule: 'Si vota quando lo chiedete in abbastanza. Chi ha più voti è eliminato, colpevole o no. In parità non esce nessuno, a meno che decida il Giudice.' },
  { chapter: 'Finale', Art: art.Winners, title: 'Preso!', tale: 'Bruno era l’unico Maniac. Vince anche Carla, che è un fantasma.', rule: 'I Superstiti vincono quando non ci sono più Maniac. I Maniac, se restano in tanti quanti gli altri, o se il tempo finisce dopo almeno un delitto.' },
  { chapter: 'Finale', Art: art.Points, title: 'E ora i punti', tale: 'Ada ne porta a casa cinque.', rule: `Valgono anche il colpo dello Sceriffo su un Maniac (${POINTS.hit}), ogni delitto (${POINTS.kill}) e la scommessa vinta da fantasma (${POINTS.bet}). Alla prossima partita si cambia ruolo.` },
];

/** Il regolamento completo. Si cambia scena solo scorrendo; ogni scena si anima quando arriva, poi resta ferma. */
export function Story() {
  const [at, setAt] = useState(0);
  const [near, setNear] = useState(!('IntersectionObserver' in window));
  // Quante volte si è rivista ogni scena: cambiando numero, il disegno riparte da capo.
  const [takes, setTakes] = useState<Record<number, number>>({});
  const track = useRef<HTMLUListElement>(null);
  const last = at === STORY.length - 1;
  const replay = (i: number) => setTakes((t) => ({ ...t, [i]: (t[i] ?? 0) + 1 }));
  const step = () => (track.current!.children[1] as HTMLElement).offsetLeft - (track.current!.children[0] as HTMLElement).offsetLeft;
  const go = (n: number) => track.current!.scrollTo({ left: n * step(), behavior: isStill() ? 'auto' : 'smooth' });
  // La scena che esce torna all'inizio, pronta per quando la si rivede.
  useEffect(() => () => replay(at), [at]);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { threshold: 0.45 });
    observer.observe(track.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <section className="story" data-at={at} aria-labelledby="storia-titolo">
      <div className="wrap" data-quiet>
        <h2 id="storia-titolo">La presentazione</h2>
        <p className="story-lead">Una partita intera, scena per scena.</p>
        <div className="story-chapters" role="group" aria-label="Capitoli">
          {(Object.keys(CHAPTERS) as Chapter[]).map((c) => <button key={c} type="button" aria-current={STORY[at].chapter === c ? 'step' : undefined} onClick={() => go(STORY.findIndex((s) => s.chapter === c))}>{c}</button>)}
        </div>
        <ul ref={track} className="story-track" tabIndex={0} aria-label={`La presentazione in ${STORY.length} scene`} onScroll={() => setAt(Math.min(STORY.length - 1, Math.round(track.current!.scrollLeft / step())))}>
          {STORY.map(({ chapter, Art, title, tale, rule }, i) => (
            <li key={title} className={`story-box${chapter === 'Delitti' ? ' light' : ''}${near && i === at ? ' is-on' : ''}`} style={{ ['--field' as string]: CHAPTERS[chapter] }}>
              <div className="story-art" aria-hidden="true"><div key={takes[i] ?? 0} className="tale-set"><Art /></div></div>
              <div className="story-text">
                <p className="story-count">{i + 1} di {STORY.length}</p>
                <h3>{title}</h3><p className="story-tale">{tale}</p><p>{rule}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="story-keys">
          <span className="story-bar" aria-hidden="true"><i style={{ ['--part' as string]: (at + 1) / STORY.length }} /></span>
          <button type="button" className="btn btn-quiet" disabled={at === 0} onClick={() => go(at - 1)}>Indietro</button>
          <button type="button" className="round" aria-label="Rivedi la scena" onClick={() => replay(at)}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.500-5.400M7 2.500v4.500h4.500" /></svg></button>
          <button type="button" className="btn btn-red" onClick={() => go(last ? 0 : at + 1)}>{last ? 'Da capo' : 'Avanti'}</button>
        </div>
      </div>
    </section>
  );
}
