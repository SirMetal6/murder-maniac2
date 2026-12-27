import { isValidElement, type ReactNode } from 'react';
import { POINTS } from '../../supabase/functions/_shared/ranking.ts';
import { PowerArt } from '../ui/PowerArt';
import { Gavel, IntelArt } from '../ui/Scenes';
import { Alone, Court, Friends, Ghost, Guess, Help, Lies, News, Points, Powers, Race, Referee, Report, Secret, Sides, Tricks, Weapons, Winners } from '../ui/StoryArt';
import { Ambush, Clock, Crowd, Hero, Phone, Pick, Prop, Talk, Two, Votes, Win } from '../ui/VideoArt';
import { Figure } from '../ui/Figure';
import { ROLES, type RoleId } from './game';

/** Un cartellino che salta fuori accanto alla scena: una parola e una frase corta. */
export type Pop = [title: string, text: string];
export type Step = { text: string; art: ReactNode; field?: string; light?: boolean; pop?: Pop; time?: number };
export type Video = { id: string; title: string; field: string; light?: boolean; thumb: ReactNode; steps: Step[] };

/** Il tempo di guardare la scena e leggere la frase con calma. */
export const lasts = (s: Pick<Step, 'text' | 'pop' | 'time'>) => s.time ?? Math.max(4600, 2000 + `${s.text} ${s.pop?.[1] ?? ''}`.split(' ').length * 300);
export const seconds = (v: Video) => Math.round(v.steps.reduce((n, s) => n + lasts(s), 0) / 5000) * 5;
/** Ogni scena cambia colore, come nel Tutorial: gli agguati in rosso, le altre a turno. La prima e l'ultima restano del colore del video. */
const TONES = ['sceriffo', 'celebrita', 'spia', 'superstite', 'sindaco', 'medico', 'giudice', 'portinaia'].map((x) => `var(--role-${x})`);
const paint = (v: Video, turn: number): Video => ({ ...v, steps: v.steps.map((x, i) => {
  if (x.field || !i || i === v.steps.length - 1) return x;
  if (isValidElement(x.art) && x.art.type === Ambush) return { ...x, field: v.field === 'var(--red)' ? 'var(--role-ventriloquo)' : 'var(--red)', light: true };
  const tones = TONES.filter((t) => t !== v.field);
  return { ...x, field: tones[(turn * 3 + i) % tones.length] };
}) });
const s = (text: string, art: ReactNode, pop?: Pop, field?: string, light?: boolean): Step => ({ text, art, pop, field: field && `var(--${field})`, light });
export const TUTORIAL = 'gioco';

// I numeri devono restare quelli del motore di gioco.
export const GAME_VIDEOS: Video[] = ([
  { id: TUTORIAL, title: 'Come si gioca', field: 'var(--red)', light: true, thumb: <Figure id="maniac" />, steps: [
    s('Benvenuti a Murder Maniac. Uno di voi è l’assassino.', <Hero id="maniac" tag="Chi sarà?" />),
    s('Si gioca dal vivo, mentre fate la vita di sempre: in casa, a una festa, in vacanza.', <Friends />, ['Quanto dura', 'Una sera, o anche giorni'], 'role-sceriffo'),
    s('Il telefono dà a ognuno un ruolo segreto.', <Crowd marks={['?', '?', '?', '?', '?']} tag="Chi è il Maniac?" />, ['Regola', 'Il ruolo non si mostra mai'], 'role-superstite'),
    s('I Superstiti cercano i Maniac. I Maniac eliminano gli altri. I Neutrali giocano per sé.', <Sides />, undefined, 'role-spia'),
    s('Il Mastermind fa da arbitro: sa tutto, e non sta con nessuno.', <Referee />, undefined, 'role-celebrita'),
    s('Il Maniac aspetta di restare solo con la vittima.', <Ambush say="Siamo soli?" />, ['Occhio', 'Se un altro lo vede, fallisce'], 'red', true),
    s('Poi colpisce per finta, con un oggetto innocuo.', <Ambush say="Sei fuori." weapon={1} />, ['L’arma', 'Per esempio un rossetto'], 'role-ventriloquo', true),
    s('Poco dopo, la notizia arriva su tutti i telefoni.', <Phone title="Hanno ucciso qualcuno" rows={[['Arma', 'Rossetto'], ['Ora', '21:40'], ['Luogo', '???']]} />, ['Mistero', 'Il luogo di solito manca'], 'role-medico'),
    s('Si confrontano gli alibi. Qualcuno sta mentendo.', <Talk lines={[['Ada', 'Dov’eri?'], ['Dino', 'In cucina!']]} stamp="Bugia?" />, ['Permesso', 'Mentire fa parte del gioco'], 'role-sceriffo'),
    s('Quasi ogni ruolo ha un potere, da usare al momento giusto.', <Powers />, undefined, 'role-portinaia'),
    s('Siete bloccati? L’Intelligence manda una regola a sorpresa.', <Help />, ['Serve', 'Più della metà dei vivi'], 'role-sindaco'),
    s('In Tribunale si vota. Chi ha più voti è fuori, colpevole o no.', <Votes a="4 voti" b="1 voto" cage />, undefined, 'role-giudice'),
    s('Chi è eliminato diventa un fantasma: guarda tutto e non dice niente.', <Ghost />, ['Però', 'Indovina i ruoli e fa punti'], 'role-avvocato'),
    s('I Superstiti vincono se eliminano tutti i Maniac. I Maniac, se restano in tanti quanti gli altri.', <Win id="sceriffo" tag="Chi vincerà?" />, undefined, 'role-spia'),
    s('Ora tocca a voi. E non fidarti di nessuno.', <Hero id="maniac" tag="Buona fortuna" />, undefined, 'red', true),
  ] },
  { id: 'delitto', title: 'Un delitto, passo per passo', field: 'var(--red)', light: true, thumb: <Figure id="maniac" />, steps: [
    s('Primo: aspetta. Devi restare solo con la vittima.', <Ambush say="Siamo soli?" />, ['Consiglio', 'Una scusa per restare soli']),
    s('Se un altro vivo ti vede, il delitto fallisce. Ti ritiri senza lasciare segni.', <Ambush say="Ti ho visto!" stamp="Fallito" />, ['Testimoni', 'Contano solo i vivi']),
    s('Secondo: colpisci per finta, con qualcosa di innocuo, e sussurra la condanna.', <Ambush say="Sei fuori." weapon={1} />, ['Sottovoce', 'Deve capirlo solo la vittima']),
    s('La vittima fa finta di niente: non parla e non dà indizi.', <Talk lines={[['Carla', 'È stato…']]} stamp="Shh!" />),
    s('Terzo: segnala il delitto dal tuo fascicolo. Lo legge solo il Mastermind.', <Report />, ['Servono', 'Arma, ora e luogo']),
    s('Dopo la conferma esce il bollettino, di solito in 15-30 minuti.', <Phone title="Hanno ucciso qualcuno" rows={[['Arma', 'Rossetto'], ['Ora', '21:40'], ['Luogo', '???']]} />, ['Perché aspettare?', 'Così non si sa quando è successo']),
  ] },
  { id: 'armi', title: 'Le armi, solo esempi', field: 'var(--role-superstite)', thumb: <PowerArt id="barista" />, steps: [
    s('Non c’è un elenco di armi obbligatorie: ci sono tre tipi, e l’oggetto lo scegli tu.', <Weapons />, ['Contatto', 'Da vicino']),
    s('Contatto: un segno lavabile sulla pelle. Per esempio con un rossetto o un pennarello.', <Ambush say="Un segno, e sei fuori." weapon={1} />),
    s('Distanza: un colpo leggero da lontano, all’aperto. Per esempio con una pistola ad acqua.', <Ambush say="Preso!" weapon={0} />, ['Attenzione', 'Mai in faccia, mai in casa']),
    s('Veleno: qualcosa di innocuo nel bicchiere, come un po’ di sale. Vale dal primo sorso.', <Prop id="barista" tag="Attenti ad allergie e diete" />, ['Prima', 'Chiedi delle allergie']),
    s('Hai un’altra idea? Quando segnali il delitto scegli “Altro” e scrivi la tua arma.', <Phone title="Segnala un delitto" rows={[['Arma', 'Altro'], ['Quale?', 'Cuscino']]} />, ['Libertà', 'L’arma la inventi tu']),
    s('Una regola sola: niente che possa fare male o rovinare qualcosa.', <Prop id="medico" tag="Prima di tutto, sicuri" />, ['Nel dubbio', 'Chiedi al Mastermind']),
  ] },
  { id: 'indagini', title: 'Come si indaga', field: 'var(--role-spia)', thumb: <PowerArt id="spia" />, steps: [
    s('Il bollettino dice chi è morto, con che arma e a che ora. Il luogo di solito manca.', <Phone title="Bollettino" rows={[['Arma', 'Rossetto'], ['Ora', '21:40'], ['Luogo', '???']]} />, ['Primo indizio', 'L’ora del delitto']),
    s('Parti dall’ora: chi era con chi?', <Clock big="21:40" tag="Chi era solo?" />, ['Da solo?', 'Allora non ha un alibi']),
    s('Scrivi i tuoi alibi nel diario mentre succedono: dove sei e con chi.', <Phone title="I tuoi alibi" rows={[['21:30', 'Cucina'], ['22:00', 'Giardino']]} />, ['Subito', 'Dopo un’ora non ricordi più']),
    s('Fai domande a voce o in chat. Mentire è permesso.', <Talk lines={[['Ada', 'Eri in cucina?'], ['Dino', 'Sì, con lei.'], ['Elsa', 'Io non c’ero!']]} />, ['Trucco', 'Fai la stessa domanda a due persone']),
    s('Segna quanto sospetti di ognuno: lo vedi solo tu.', <Crowd marks={['?', '!', '', '?', '']} tag="I tuoi sospetti" />, ['Segreto', 'Nessun altro li legge']),
  ] },
  { id: 'tribunale', title: 'Il Tribunale', field: 'var(--role-giudice)', thumb: <Gavel />, steps: [
    s('Se sospetti di qualcuno, chiedi il Tribunale dalla Home.', <Crowd marks={['Sì', '', 'Sì', '', 'Sì']} tag="Servono abbastanza richieste" />, ['Quando?', 'Appena hai un sospetto']),
    s('Quando è aperto, ogni vivo ha un voto. Puoi anche astenerti.', <Pick tag="Un voto contro" />, ['Astenersi', 'È una scelta anche quella']),
    s('Il voto è segreto, a meno che una regola speciale lo renda pubblico.', <Prop id="sindaco" tag="Voto segreto" />),
    s('Chi ha più voti è eliminato, colpevole o no.', <Votes a="5 voti" b="2 voti" cage tag="Condannato" />, ['Attenti', 'Potreste sbagliare persona']),
    s('In parità non esce nessuno, a meno che decida il voto del Giudice.', <Votes a="3 voti" b="3 voti" tag="Parità" />, ['Senza Giudice', 'Tutti salvi']),
  ] },
  { id: 'intelligence', title: 'L’Intelligence', field: 'var(--role-sindaco)', thumb: <IntelArt id="satellite" />, steps: [
    s('Siete bloccati? Potete chiedere aiuto all’Intelligence.', <Crowd marks={['Sì', 'Sì', '', 'Sì', '']} tag="Serve più della metà dei vivi" />, ['Dove', 'In Home, sotto Attività']),
    s('Arriva una regola a sorpresa, che cambia la partita per tutti.', <Help />, ['Sorpresa', 'La sceglie la sorte']),
    s('Può rendere pubblici i voti, svelare i luoghi, o far votare i fantasmi.', <Phone title="Nuova regola" rows={[['Voti', 'Pubblici'], ['Luoghi', 'Svelati'], ['Fantasmi', 'Votano']]} />, ['Esempi', 'Le regole sono dodici']),
    s('Per chiamarla di nuovo dovete aspettare.', <Clock big="24 ore" tag="Una regola alla volta" />, ['Durata', 'Almeno un giorno']),
  ] },
  { id: 'fantasma', title: 'Quando sei un fantasma', field: 'var(--role-celebrita)', thumb: <PowerArt id="becchino" />, steps: [
    s('Ti hanno eliminato? Resti in casa, ma da fantasma.', <Ghost />),
    s('Non parli della partita, non fai gesti e non dai indizi.', <Talk lines={[['Carla', 'Io so chi…']]} stamp="Silenzio" />),
    s('Ma giochi ancora: in Home provi a indovinare il ruolo di ogni vivo.', <Guess />, ['Occhio', 'Su chi è morto non si scommette']),
    s(`Vince il fantasma che ne azzecca di più: ${POINTS.ghosts[0]} punti. Al secondo ${POINTS.ghosts[1]}, al terzo ${POINTS.ghosts[2]}, agli altri 1.`, <Race />, ['Parità', 'Vince chi è morto per ultimo']),
    s('La tua squadra può ancora vincere, e tu con lei.', <Win id="superstite" tag="Si vince insieme" />),
  ] },
  { id: 'trucchi', title: 'I trucchi dei Maniac', field: 'var(--role-ventriloquo)', light: true, thumb: <PowerArt id="blackout" />, steps: [
    s('I Maniac si conoscono e parlano in un canale segreto.', <Talk lines={[['Tu', 'Stasera tocca a me.'], ['Dino', 'Ti copro io.']]} />, ['Solo loro', 'Gli altri non lo vedono']),
    s('Blackout: per 30 minuti niente chat, richieste e bollettini. Una volta per partita.', <Tricks />, ['Buio', 'Nessuno può scrivere']),
    s('Occultamento: arma, ora e luogo di un delitto restano sconosciuti. Una volta per partita.', <Phone title="Hanno ucciso qualcuno" rows={[['Arma', '???'], ['Ora', '???'], ['Luogo', '???']]} />, ['Attenzione', 'Vale per un solo delitto']),
    s('Spaventi: finte notifiche che fanno saltare sulla sedia. Non cambiano la partita.', <Prop id="ventriloquo" tag="Un avviso normale…" stamp="Bu!" />, ['Tranquilli', 'È solo uno scherzo']),
  ] },
  { id: 'punti', title: 'Punti e classifica', field: 'var(--role-cacciatore)', thumb: <PowerArt id="celebrita" />, steps: [
    s('Alla fine si scoprono tutti i ruoli e si contano i punti.', <Points />, ['Finale', 'Giù le maschere']),
    s(`Se la tua fazione vince prendi ${POINTS.win} punti. Arrivare vivi ne vale ${POINTS.alive}.`, <Win id="celebrita" tag={`+${POINTS.win} per chi vince`} />, ['Insieme', 'Conta anche chi è morto']),
    s(`Ogni voto contro un vero Maniac vale ${POINTS.vote} punto. I fantasmi ne prendono fino a ${POINTS.ghosts[0]} con la loro gara.`, <Votes a={`+${POINTS.vote}`} b="0" tag="Voto azzeccato" />, ['Conta', 'Votare la persona giusta']),
    s(`Per i Maniac, ogni delitto vale ${POINTS.kill} punto. Allo Sceriffo un colpo giusto ne vale ${POINTS.hit}.`, <Two a={['Maniac', `+${POINTS.kill}`]} b={['Sceriffo', `+${POINTS.hit}`]} />, ['Rischio', 'Se sbagli, niente punti']),
    s('I punti restano in classifica. Alla prossima partita si cambia ruolo.', <Crowd marks={['?', '?', '?', '?', '?']} tag="Si ricomincia" />),
  ] },
] as Video[]).map(paint);

const day = (text = 'Dopo 24 ore puoi rifarlo.') => s(text, <Clock big="24 ore" tag="Poi si ricarica" />);
const town = (id: RoleId) => s('Vinci insieme ai Superstiti, quando tutti i Maniac sono eliminati.', <Win id={id} tag="Vince la città" />);
const gang = (id: RoleId) => s('Vincete quando siete tanti quanti gli altri, o se il tempo finisce dopo almeno un delitto.', <Win id={id} tag="Vincono i Maniac" />);
const kills = s('Come ogni Maniac uccidi di nascosto e parli con i complici nel canale segreto.', <Ambush say="Sei fuori." weapon={1} />);

/** I passi di ogni ruolo, tra la presentazione e la vittoria. */
const POWERS: Record<RoleId, Step[]> = {
  sceriffo: [
    s('Hai un colpo solo, per tutta la partita.', <Prop id="sceriffo" tag="Un colpo in canna" />, ['Una volta', 'Poi l’arma è scarica']),
    s('Quando sei sicuro, apri il fascicolo e scegli chi colpire. Il Mastermind conferma, e il colpo parte.', <Pick id="sceriffo" tag="Fuoco!" />, ['Prima', 'Sii sicuro del nome']),
    s('Chi colpisci è eliminato. Se era innocente, perdi per sempre il diritto di voto.', <Two a={['Maniac', 'Bel colpo']} b={['Innocente', 'Non voti più']} />, ['Prezzo', 'Tutti sapranno chi sei']),
  ],
  giudice: [
    s('Il Tribunale ha condannato qualcuno? Tu puoi fermare tutto.', <Votes a="5 voti" b="1 voto" cage tag="Condannato" />, ['Il tuo momento', 'Dopo il verdetto']),
    s('Apri il fascicolo e usa il veto: la condanna è annullata. Una volta per partita.', <Prop id="giudice" tag="Veto" stamp="Salvo" />, ['Una volta', 'Scegli bene chi salvare']),
    s('Se i voti sono pari, decide la persona che hai votato tu.', <Votes a="3 voti" b="3 voti" tag="Decidi tu" />, ['Quindi', 'Non astenerti mai']),
  ],
  spia: [
    s('Ogni giorno puoi fare una domanda al Mastermind, dal fascicolo.', <Talk lines={[['Tu', 'Dino era in cucina?'], ['Mastermind', 'No.']]} />, ['Quando', 'Una volta al giorno']),
    s('Lui deve rispondere. Chiedi degli alibi, dei luoghi, delle ore.', <Prop id="spia" tag="Una domanda al giorno" />, ['Consiglio', 'Domande da sì o no']),
    s('Una cosa non puoi chiederla: chi è un Maniac e chi no.', <Talk lines={[['Tu', 'Dino è un Maniac?']]} stamp="Vietato" />, ['Limite', 'Mai chiedere i ruoli']),
  ],
  celebrita: [
    s('Non hai niente da premere: il tuo potere è la fama.', <Prop id="celebrita" tag="Funziona da solo" />, ['Facile', 'Devi solo farti vedere']),
    s('Se un Maniac ti uccide, la notizia esce subito.', <Clock big="Subito" tag="Nessuna attesa" />, ['Veloce', 'Tutti lo sanno prima']),
    s('E il bollettino dice anche dove è successo.', <Phone title="Hanno ucciso la Celebrità" rows={[['Ora', '21:40'], ['Luogo', 'Cantina']]} />, ['Indizio', 'Il luogo restringe i sospetti']),
  ],
  sindaco: [
    s('In Tribunale puoi astenerti: il tuo voto non si perde, va da parte.', <Prop id="sindaco" tag="+1 voto da parte" />, ['Pazienza', 'Oggi no, domani due']),
    s('Fallo più volte e i voti si sommano. Non dire a nessuno quanti ne hai.', <Phone title="Voti da parte" rows={[['Prima seduta', '1'], ['Seconda', '2'], ['Terza', '3']]} />, ['Segreto', 'Lo sai solo tu']),
    s('Nel momento decisivo li usi insieme, contro la stessa persona.', <Votes a="4 voti" b="2 voti" cage tag="Decidi la seduta" />, ['Sorpresa', 'Nessuno se lo aspetta']),
  ],
  medico: [
    s('Apri il fascicolo e scegli una persona. Non puoi scegliere te stesso.', <Pick id="medico" tag="Protezione" />, ['Regola', 'Mai su te stesso']),
    s('Per 12 ore sopravvive al primo agguato.', <Clock big="12 ore" tag="Al sicuro" />, ['Vale', 'Un solo agguato']),
    s('Se succede, tutti sanno che un agguato è fallito. Non sanno contro chi.', <Phone title="Agguato fallito" rows={[['Vittima', '???'], ['Salvata da', '???']]} />, ['Mistero', 'Nessuno saprà che eri tu']),
    day(),
  ],
  becchino: [
    s('Qualcuno è morto? Apri il fascicolo e scegli quel fantasma.', <Pick id="becchino" tag="Chi eri?" dead />, ['Serve', 'Un fantasma']),
    s('Scopri in segreto qual era il suo ruolo.', <Phone title="Solo per te" rows={[['Era', 'La Spia']]} />, ['Indizio', 'Capisci chi resta in gioco']),
    day(),
  ],
  giornalista: [
    s('Scegli un delitto già uscito e fai un’inchiesta.', <Prop id="giornalista" tag="Inchiesta" />, ['Serve', 'Un delitto già annunciato']),
    s('Scopri il luogo, e se il bollettino mentiva. Non funziona se le prove sono state occultate.', <Phone title="Solo per te" rows={[['Luogo', 'Cantina'], ['Bollettino', 'Falso']]} />, ['Scoop', 'Puoi smascherare il Falsario']),
    s('Puoi anche pubblicare un articolo: arriva a tutti, senza firma.', <Phone title="Edizione straordinaria" rows={[['Firma', '???']]} />, ['Anonimo', 'Nessuno sa che sei tu']),
    day('Un’inchiesta e un articolo ogni 24 ore.'),
  ],
  sensitiva: [
    s('Apri il fascicolo e scegli due persone.', <Pick id="sensitiva" tag="C’è un legame?" two />, ['Consiglio', 'Parti da chi conosci']),
    s('Scopri se stanno nella stessa fazione. Quale sia, non lo sai.', <Two a={['Uno', 'Insieme?']} b={['Due', 'Sì o no']} />, ['Ragiona', 'Due sì fanno una catena']),
    s('I Neutrali giocano da soli: con loro la risposta è sempre no.', <Prop id="giullare" tag="Sempre no" />, ['Occhio', 'Un no può ingannare']),
    day(),
  ],
  avvocato: [
    s('Quando il Tribunale è aperto, scegli un cliente dal fascicolo.', <Pick id="avvocato" tag="Il tuo cliente" />, ['Quando', 'Prima che si chiuda il voto']),
    s('I voti contro il cliente valgono la metà.', <Votes a="4 → 2" b="3 voti" tag="Salvato" />, ['Forza', 'Può ribaltare la seduta']),
    s('Nel verdetto tutti leggono chi è stato difeso. Non da chi.', <Phone title="Verdetto" rows={[['Difeso', 'Dino'], ['Avvocato', '???']]} />, ['Mistero', 'Tutti si chiederanno perché']),
    s('Puoi farlo in ogni seduta, un cliente alla volta.', <Prop id="avvocato" tag="Ogni seduta" />, ['Rischio', 'E se difendi un Maniac?']),
  ],
  barista: [
    s('Offri da bere a una persona di cui sospetti.', <Pick id="barista" tag="Offro io" />, ['Sospetti?', 'Offri a quella persona']),
    s('Se è un Maniac, per 12 ore il suo primo agguato fallisce.', <Ambush say="Hic!" stamp="Fallito" />, ['Colpo a vuoto', 'La vittima si salva']),
    s('Nessuno sa di aver bevuto, e tu non sai se hai indovinato.', <Two a={['Maniac?', '???']} b={['Innocente?', '???']} />, ['Discrezione', 'Il bicchiere non lascia tracce']),
    day(),
  ],
  portinaia: [
    s('Scegli una persona da tenere d’occhio.', <Pick id="portinaia" tag="Ti vedo" />, ['Scegli', 'Chi si comporta in modo strano']),
    s('La guardia dura 12 ore.', <Clock big="12 ore" tag="Di guardia" />),
    s('Scopri se ha usato un potere o segnalato un delitto. Non sai che cosa.', <Phone title="Solo per te" rows={[['Si è mossa?', 'Sì'], ['Che ha fatto?', '???']]} />, ['Indizio', 'Anche un innocente ha poteri']),
    day(),
  ],
  notaio: [
    s('Hai un testamento pronto. Finché vivi, resta chiuso.', <Prop id="notaio" tag="Testamento" />, ['Aspetta', 'Lavora quando non ci sei più']),
    s('Se un Maniac ti uccide, il bollettino pubblica tre nomi. Uno di loro è un Maniac.', <Crowd marks={['?', '', '?', '?', '']} tag="Uno su tre" />, ['Eredità', 'Un indizio per tutti']),
    s('Se le prove vengono occultate, il testamento sparisce.', <Prop id="conceal" tag="Occultamento" stamp="Sparito" />, ['Nemico', 'Un Maniac attento']),
  ],
  superstite: [
    s('Non hai poteri. Hai occhi, orecchie e un voto.', <Prop id="superstite" tag="Osserva" />, ['La tua forza', 'Nessuno sospetta di te']),
    s('Resta in compagnia: chi è solo è un bersaglio, e non ha un alibi.', <Crowd marks={['', '', '', '', '']} tag="Mai da soli" />, ['Regola d’oro', 'Sempre in due o tre']),
    s('Confronta gli alibi con l’ora dei delitti e vota.', <Votes a="4 voti" b="1 voto" cage tag="Il tuo voto conta" />, ['Ricorda', 'Il voto lo decide la maggioranza']),
  ],
  maniac: [
    s('Apri il fascicolo: scopri i complici e il canale segreto per parlare con loro.', <Talk lines={[['Tu', 'Chi colpiamo?'], ['Dino', 'La Spia.']]} />, ['Prima cosa', 'Mettetevi d’accordo']),
    s('Colpisci quando siete soli, con un oggetto innocuo. Poi segnala il delitto dal fascicolo.', <Ambush say="Sei fuori." weapon={1} />, ['Testimoni', 'Se ti vedono, non vale']),
    s('La squadra ha due poteri e se li divide: Blackout e Occultamento.', <Tricks />, ['Una volta', 'Un uso ciascuno, per partita']),
    s('Preparati un alibi, e vota come se fossi innocente.', <Talk lines={[['Ada', 'Dov’eri?'], ['Tu', 'A letto!']]} />, ['Trucco', 'Accusa qualcuno per primo']),
  ],
  ventriloquo: [kills,
    s('In più, puoi scrivere nella chat generale con il nome di un altro.', <Pick id="ventriloquo" tag="La tua voce" />, ['Dove', 'Solo in chat generale']),
    s('Tutti credono che sia stata quella persona. Solo il Mastermind sa la verità.', <Talk lines={[['Ada', 'Sono stata io.'], ['Dino', 'Come?!']]} stamp="Falso" />, ['Caos', 'Tutti litigano, tu ridi']),
    s('Poi aspetti prima di rifarlo.', <Clock big="6 ore" tag="Poi si ricarica" />),
  ],
  sabotatore: [kills,
    s('In più, puoi spegnere il potere di una persona.', <Pick id="sabotatore" tag="Fuori uso" />, ['Bersagli', 'Chi ha un potere scomodo']),
    s('Resta fuori uso per 24 ore. Lo scopre, ma non sa chi è stato.', <Clock big="24 ore" tag="Senza potere" />, ['Anonimo', 'Nessuno fa il tuo nome']),
    s('Ogni 6 ore puoi cambiare bersaglio: il precedente torna libero.', <Clock big="6 ore" tag="Uno alla volta" />),
  ],
  falsario: [kills,
    s('In più, quando segnali un tuo delitto puoi inventare arma e ora.', <Prop id="falsario" tag="Bollettino falso" />, ['Prima', 'Decidi la bugia, poi segnala']),
    s('Tutti leggeranno la tua versione.', <Phone title="Hanno ucciso qualcuno" rows={[['Arma', 'Cocktail'], ['Ora', '19:00']]} />, ['Falso', 'Era un rossetto, alle 21:40']),
    s('Scegli un’ora in cui eri in mezzo a tanta gente. Ma il Giornalista può scoprirlo.', <Talk lines={[['Ada', 'Alle sette dov’eri?'], ['Tu', 'Qui con voi!']]} />, ['Nemico', 'L’inchiesta del Giornalista']),
  ],
  giullare: [
    s('Giochi da solo, e vuoi una cosa strana: farti condannare.', <Prop id="giullare" tag="Votatemi!" />, ['Al contrario', 'Più voti prendi, meglio è']),
    s('Fai il sospetto: alibi confusi, risposte strane. Ma non esagerare.', <Talk lines={[['Ada', 'Dov’eri?'], ['Tu', 'Forse… in cantina?']]} />, ['Misura', 'Troppo strano, e capiscono']),
    s('Se muori in un altro modo, o se il Giudice ti salva, non vale.', <Two a={['Tribunale', 'Hai vinto']} b={['Altro', 'Non vale']} />, ['Attento', 'Il veto ti rovina la festa']),
  ],
  cacciatore: [
    s('Giochi da solo. Nel fascicolo trovi un bersaglio segreto, che è innocente.', <Pick id="cacciatore" tag="Il tuo bersaglio" />, ['Segreto', 'Il bersaglio non lo sa']),
    s('Convinci gli altri che è colpevole. Deve condannarlo il Tribunale.', <Votes a="5 voti" b="1 voto" cage tag="Bersaglio preso" />, ['Strategia', 'Semina dubbi, non accuse']),
    s('Se muore in un altro modo, ricevi un bersaglio nuovo.', <Prop id="cacciatore" tag="Si cambia nome" />, ['Pazienza', 'Si ricomincia da capo']),
  ],
};
const ALONE: Partial<Record<RoleId, Step>> = {
  giullare: s('Vinci se il Tribunale ti condanna. Gli altri continuano, senza saperlo.', <Win id="giullare" tag="Vinci da solo" />),
  cacciatore: s('Vinci se lo condannano mentre tu sei ancora vivo.', <Win id="cacciatore" tag="Vinci da solo" />),
};
const SIDE = { superstiti: 'Superstiti', maniac: 'Maniac', neutrale: 'Neutrale' };

export const ROLE_VIDEOS: Video[] = ROLES.map((r, n) => paint({
  id: r.id, title: r.name, field: `var(--role-${r.id})`, light: r.faction === 'maniac', thumb: <Figure id={r.id} />,
  steps: [s(`${r.name}. ${r.power}.`, <Hero id={r.id} tag={SIDE[r.faction]} />), ...POWERS[r.id], ALONE[r.id] ?? (r.faction === 'maniac' ? gang(r.id) : town(r.id))],
}, n));
/** L'ultimo: una partita simulata, dall'inizio alla fine, sempre con le stesse persone. */
export const MATCH_VIDEO: Video = paint({
  id: 'partita', title: 'Una partita intera', field: 'var(--role-sceriffo)', thumb: <Figure id="maniac" />, steps: [
    s('Ada, Bruno, Carla, Dino ed Elsa passano il weekend insieme. E giocano.', <Friends />),
    s('A Bruno tocca il Maniac: è lui l’assassino, e nessun altro lo sa.', <Secret />, ['Regola', 'Il ruolo non si mostra mai']),
    s('Ada, Carla e Dino sono Superstiti e devono scoprirlo. Elsa è Neutrale, gioca da sola.', <Sides />),
    s('Il sesto amico è il Mastermind: sa tutto, fa da arbitro e non sta con nessuno.', <Referee />),
    s('Carla è con Dino: troppo rischioso. Poi Dino esce, e Bruno si avvicina.', <Alone />, ['Regola', 'Nessun testimone'], 'red', true),
    s('Deve scegliere come colpire. Prende un rossetto e le segna il polso.', <Weapons />, ['L’arma', 'Basta che sia innocua'], 'role-medico'),
    s('Carla fa finta di niente. Bruno avvisa di nascosto il Mastermind.', <Report />),
    s('Mezz’ora dopo i telefoni suonano: hanno ucciso Carla. Dove, non si sa.', <News />, ['Mistero', 'Il luogo non si sa'], 'role-superstite'),
    s('Bruno ha altri due trucchi: spegnere la città e far sparire le prove.', <Tricks />),
    s('Carla sa chi è stato, ma ora è un fantasma e non può dirlo.', <Ghost />),
    s('Partono le domande. Bruno dice che era con Dino, e Dino lo smentisce.', <Lies />, ['Permesso', 'Mentire fa parte del gioco'], 'role-celebrita'),
    s('Ada è la Portinaia: teneva d’occhio Bruno, e scopre che ha segnalato un delitto.', <Powers />),
    s('Chiedono aiuto all’Intelligence: da ora il voto è pubblico.', <Help />),
    s('Si va in Tribunale. Tre voti contro Bruno, uno contro Dino: Bruno è fuori.', <Court />, ['Sentenza', 'Colpevole o no, si esce'], 'role-giudice'),
    s('Era l’unico Maniac: vincono i Superstiti. Vince anche Carla, da fantasma.', <Winners />, ['Squadra', 'I fantasmi vincono coi loro'], 'role-spia'),
    s('Ada porta a casa cinque punti. Alla prossima partita si cambia ruolo.', <Points />),
  ],
}, 1);
export const VIDEOS = [...GAME_VIDEOS, ...ROLE_VIDEOS, MATCH_VIDEO];
