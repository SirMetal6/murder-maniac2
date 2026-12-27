import type { ReactNode } from 'react';
import { INTEL } from '../../supabase/functions/_shared/intel.ts';
import { POINTS } from '../../supabase/functions/_shared/ranking.ts';
import type { IntelId } from '../../supabase/functions/_shared/types.ts';
import { Figure } from '../ui/Figure';
import { SCENE_SOUND } from '../ui/scores';
import { IntelArt } from '../ui/Scenes';
import { EFFECTS, type Draw } from '../ui/sound';
import { Alone, Court, Friends, Ghost, Help, Lies, News, Points, Race, Referee, Report, Secret, Sides, Tricks, Weapons, Winners } from '../ui/StoryArt';
import { Ambush, Crowd, Phone, Prop, Votes, Win } from '../ui/VideoArt';
import { Wordmark } from '../ui/Wordmark';
import { ROLES, type RoleId } from './game';

export type Slide = {
  chapter: string; title: string; field: string; light?: boolean; sound?: Draw;
  /** Un'idea per riga: entrano una alla volta. */
  points?: string[];
  /** Disegno sul palco di 300 per 300. */
  art?: ReactNode;
  /** Al posto del disegno, a tutta larghezza. */
  wide?: ReactNode;
};

const Cards = ({ ids }: { ids: RoleId[] }) => (
  <ul className={`deck-cards is-${ids.length}`}>{ids.map((id, i) => {
    const r = ROLES.find((x) => x.id === id)!;
    return <li key={id} className={r.faction === 'maniac' ? 'light' : undefined} style={{ ['--field' as string]: `var(--role-${id})`, ['--n' as string]: i * 3 }}><Figure id={id} /><div><h3>{r.name}</h3><p>{r.detail}</p></div></li>;
  })}</ul>
);
const Rules = ({ from }: { from: number }) => (
  <ul className="deck-cards is-rules">{(Object.keys(INTEL) as IntelId[]).slice(from, from + 6).map((id, i) => <li key={id} style={{ ['--n' as string]: i * 2 }}><IntelArt id={id} /><div><h3>{INTEL[id].name}</h3><p>{INTEL[id].text}</p></div></li>)}</ul>
);
/** Al buio si vedono solo i sorrisi. */
const Eyes = () => <span className="deck-row is-eyes" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ ['--n' as string]: i * 4 }}><Figure id="maniac" /></span>)}</span>;
export const Row = ({ ids }: { ids: RoleId[] }) => <span className="deck-row" aria-hidden="true">{ids.map((id, i) => <span key={id} style={{ ['--n' as string]: i }}><Figure id={id} /></span>)}</span>;

/** La presentazione completa del gioco, per tutti: è il regolamento. I numeri devono restare quelli del motore di gioco. */
export const DECK: Slide[] = [
  { chapter: 'Inizio', title: 'Murder Maniac', field: 'var(--red)', light: true, sound: SCENE_SOUND.stab, wide: <><div aria-hidden="true"><Wordmark /></div><p className="deck-big">Uno di voi è l’assassino.</p><Row ids={['spia', 'sceriffo', 'giullare', 'maniac', 'medico', 'celebrita', 'giudice']} /></> },

  { chapter: 'L’idea', title: 'Un giallo dal vivo', field: 'var(--role-sceriffo)', sound: EFFECTS.knock, art: <Friends />, points: ['Si gioca di persona, mentre fate la vita di sempre: a casa, a una festa, in vacanza.', 'Non ci si ferma mai: il delitto può arrivare a cena o in corridoio.', 'Dura quanto volete, da una serata a più giorni.', 'Il telefono serve per ruoli, notizie, chat e voti.'] },
  { chapter: 'L’idea', title: 'Il tuo ruolo è segreto', field: 'var(--role-celebrita)', art: <Secret />, points: ['Ognuno riceve un ruolo a sorte, sul proprio telefono.', 'Aprilo da solo, quando nessuno guarda.', 'A voce puoi dire quello che vuoi, anche una bugia. Lo schermo non si mostra mai.'] },
  { chapter: 'L’idea', title: 'Tre fazioni', field: 'var(--role-superstite)', art: <Sides />, points: ['I Superstiti sono la maggioranza. Vincono quando tutti i Maniac sono eliminati.', 'I Maniac si conoscono tra loro. Vincono quando sono tanti quanti gli altri.', 'I Neutrali giocano da soli, con un obiettivo tutto loro.'] },
  { chapter: 'L’idea', title: 'Il Mastermind', field: 'var(--role-sindaco)', art: <Referee />, points: ['È l’arbitro: sa tutto e non sta con nessuno.', 'Sceglie i ruoli insieme a voi, controlla i delitti e apre il Tribunale.', 'Un dubbio sulle regole? Scrivigli in privato, dalla chat.'] },

  { chapter: 'Il delitto', title: 'Prima regola: da soli', field: 'var(--red)', light: true, sound: EFFECTS.thunder, art: <Alone />, points: ['Un Maniac può colpire solo se è solo con la vittima.', 'Se un altro giocatore vivo vede, il delitto fallisce.', 'Chi si muove in gruppo rischia meno. Chi resta indietro, molto di più.'] },
  { chapter: 'Il delitto', title: 'Le armi sono finte', field: 'var(--role-superstite)', art: <Weapons />, points: ['Contatto: un segno lavabile sulla pelle.', 'Distanza: un colpo leggero da lontano, all’aperto.', 'Veleno: qualcosa di innocuo nel bicchiere. Attenti ad allergie e diete.', 'Sono esempi: va bene ogni oggetto che non fa male e non rovina niente.'] },
  { chapter: 'Il delitto', title: 'Il colpo', field: 'var(--role-maniac)', light: true, art: <Ambush say="Sei fuori." weapon={1} />, points: ['Il Maniac colpisce per finta e lo dice sottovoce.', 'La vittima fa finta di niente, finché non esce la notizia.', 'Poi il Maniac segnala tutto dal suo fascicolo: arma, ora e luogo.'] },
  { chapter: 'Il delitto', title: 'Il Mastermind controlla', field: 'var(--role-giudice)', art: <Report />, points: ['Legge la segnalazione e decide se il delitto è valido. Può imporre 24 ore di pausa tra i delitti.', 'Il bollettino esce dopo un po’, di solito tra 15 e 30 minuti.', 'Così nessuno sa di preciso quando è successo.'] },
  { chapter: 'Il delitto', title: 'Il bollettino', field: 'var(--role-spia)', art: <News />, points: ['Arriva a tutti nello stesso momento.', 'Dice chi è morto, con che arma e a che ora.', 'Il luogo di solito resta nascosto: scoprirlo tocca a voi.'] },
  { chapter: 'Il delitto', title: 'Chi muore resta', field: 'var(--role-celebrita)', sound: SCENE_SOUND.bell, art: <Ghost />, points: ['Diventi un fantasma: segui la partita, ma non parli e non dai indizi.', 'Non sei fuori dai giochi: entri nella gara dei fantasmi.', 'Se la tua fazione vince, vinci anche tu.'] },
  { chapter: 'Il delitto', title: 'La gara dei fantasmi', field: 'var(--role-sensitiva)', art: <Race />, points: ['Chi è morto prova a indovinare il ruolo di ogni vivo, dalla Home.', 'Su chi è già morto non si scommette più. Le risposte date prima restano.', `Chi ne azzecca di più prende ${POINTS.ghosts[0]} punti, il secondo ${POINTS.ghosts[1]}, il terzo ${POINTS.ghosts[2]}. Gli altri 1, con almeno un ruolo giusto.`, 'In parità sta davanti chi è morto per ultimo.'] },
  { chapter: 'Il delitto', title: 'I trucchi dei Maniac', field: 'var(--role-ventriloquo)', light: true, sound: SCENE_SOUND.blackout, art: <Tricks />, points: ['Blackout: 30 minuti senza chat e senza richieste. Una volta per partita.', 'Occultamento: arma, ora e luogo di un delitto spariscono. Una volta per partita.', 'Spaventi: finti avvisi sul telefono. Fanno paura e basta.'] },

  { chapter: 'L’indagine', title: 'Caccia alla bugia', field: 'var(--role-spia)', sound: SCENE_SOUND.photo, art: <Lies />, points: ['Parti dall’ora del delitto: chi era con chi?', 'Fai domande, confronta le risposte, cerca chi si contraddice.', 'Mentire è permesso. Farsi scoprire è un problema tuo.'] },
  { chapter: 'L’indagine', title: 'Il tuo fascicolo', field: 'var(--role-superstite)', art: <Phone title="I tuoi alibi" rows={[['21:30', 'Cucina'], ['22:00', 'Giardino'], ['22:40', 'Terrazza']]} />, points: ['Segna dove sei e con chi, mentre succede.', 'Dai un sospetto a ogni persona: lo vedi solo tu.', 'Chat di gruppo e private per accordarti, o per confondere gli altri.', 'Il tuo potere, se ce l’hai, si usa da qui.'] },
  { chapter: 'L’indagine', title: 'L’Intelligence', field: '#4fd1a0', sound: EFFECTS.signal, art: <Help />, points: ['Siete bloccati? Chiedete aiuto: serve più della metà dei vivi.', 'Arriva una regola a sorpresa, che vale per tutti.', 'Ce n’è una alla volta. Per chiamarla di nuovo si aspettano 24 ore.'] },
  { chapter: 'L’indagine', title: 'Dodici regole a sorpresa', field: '#4fd1a0', wide: <Rules from={0} /> },
  { chapter: 'L’indagine', title: 'Le altre sei', field: '#4fd1a0', wide: <Rules from={6} /> },

  { chapter: 'Il Tribunale', title: 'Si va in Tribunale', field: 'var(--role-giudice)', sound: EFFECTS.gavel, art: <Crowd marks={['Sì', '', 'Sì', '', 'Sì']} tag="Abbastanza richieste" />, points: ['Hai un sospetto? Chiedi il Tribunale dalla Home.', 'Quando le richieste bastano, il Mastermind apre la seduta.', 'Trovatevi, discutete, difendetevi: qui si decide tutto.'] },
  { chapter: 'Il Tribunale', title: 'Il voto', field: 'var(--role-avvocato)', art: <Court />, points: ['Ogni vivo ha un voto. Puoi anche astenerti.', 'Il voto è segreto, se una regola speciale non dice il contrario.', 'Chi ha più voti è eliminato, colpevole o no.'] },
  { chapter: 'Il Tribunale', title: 'Non è detta l’ultima', field: 'var(--role-notaio)', art: <Votes a="3 voti" b="3 voti" tag="Parità" />, points: ['In parità non esce nessuno, a meno che decida il voto del Giudice.', 'Il Giudice può annullare una condanna, una volta per partita.', 'L’Avvocato può dimezzare i voti contro una persona.'] },

  { chapter: 'I ruoli', title: 'Superstiti: legge e fama', field: 'var(--night)', light: true, sound: EFFECTS.fanfare, wide: <Cards ids={['sceriffo', 'giudice', 'spia', 'celebrita']} /> },
  { chapter: 'I ruoli', title: 'Superstiti: chi si dà da fare', field: 'var(--night)', light: true, wide: <Cards ids={['sindaco', 'medico', 'becchino', 'giornalista']} /> },
  { chapter: 'I ruoli', title: 'Superstiti: occhi e orecchie', field: 'var(--night)', light: true, wide: <Cards ids={['sensitiva', 'avvocato', 'barista', 'portinaia']} /> },
  { chapter: 'I ruoli', title: 'Superstiti: fino all’ultimo', field: 'var(--night)', light: true, wide: <Cards ids={['notaio', 'superstite']} /> },
  { chapter: 'I ruoli', title: 'I Maniac', field: 'var(--night)', light: true, sound: EFFECTS.thunder, wide: <Cards ids={['maniac', 'ventriloquo', 'sabotatore', 'falsario']} /> },
  { chapter: 'I ruoli', title: 'I Neutrali', field: 'var(--night)', light: true, wide: <Cards ids={['giullare', 'cacciatore']} /> },
  { chapter: 'I ruoli', title: 'Non ci sono sempre tutti', field: 'var(--role-cacciatore)', art: <Crowd marks={['?', '?', '?', '?', '?']} tag="Chi c’è stavolta?" />, points: ['I ruoli possibili sono 20. Il Mastermind sceglie quali usare, d’accordo con voi.', 'Quelli in partita si vedono dal telefono. Chi li ha, no.', 'Più siete, più ruoli speciali entrano in gioco.'] },

  { chapter: 'Il finale', title: 'Come si vince', field: 'var(--role-spia)', sound: EFFECTS.fanfare, art: <Winners />, points: ['Superstiti: eliminate tutti i Maniac.', 'Maniac: restate in tanti quanti gli altri.', 'Tempo scaduto? Con almeno un delitto vincono i Maniac, altrimenti i Superstiti.', 'Si vince insieme alla propria fazione, anche da fantasmi.'] },
  { chapter: 'Il finale', title: 'I punti', field: 'var(--role-cacciatore)', art: <Points />, points: [`Vincere vale ${POINTS.win} punti. Arrivare vivi, ${POINTS.alive}.`, `Un voto contro un vero Maniac vale ${POINTS.vote}. La gara dei fantasmi ne dà da 1 a ${POINTS.ghosts[0]}.`, `Ogni delitto vale ${POINTS.kill} ai Maniac. Il colpo giusto vale ${POINTS.hit} allo Sceriffo.`, 'La classifica resta da una partita all’altra.'] },
  { chapter: 'Il finale', title: 'E poi, il film', field: 'var(--role-celebrita)', art: <Win id="celebrita" tag="I momenti migliori" />, points: ['A fine partita si svelano tutti i ruoli.', 'Un film ricostruisce delitti, processi e bugie, con i vostri avatar.', 'Ci sono anche i premi.'] },

  { chapter: 'Si gioca', title: 'Le regole d’oro', field: 'var(--role-medico)', art: <Prop id="medico" tag="Prima di tutto, sicuri" />, points: ['Niente che possa fare male o rovinare qualcosa.', 'Chi dice “stop” sul serio ferma tutto, subito.', 'Non si guarda il telefono degli altri.', 'I fantasmi tacciono, anche con gli occhi.'] },
  { chapter: 'Si gioca', title: 'Pronti?', field: 'var(--role-sceriffo)', art: <Phone title="Entra in partita" rows={[['Link o QR', 'Un tocco'], ['Oppure', 'Il codice'], ['Notifiche', 'Accese']]} />, points: ['Il Mastermind ti dà un link, un QR o un codice. È solo tuo.', 'Metti il gioco sulla schermata Home del telefono.', 'Accendi le notifiche: i bollettini arrivano da lì.', 'Scopri il tuo ruolo in segreto.'] },
  { chapter: 'Si gioca', title: 'Buona fortuna.', field: 'var(--ink)', light: true, sound: SCENE_SOUND.crime, wide: <><p className="deck-big">Vi servirà.</p><Eyes /></> },
];
