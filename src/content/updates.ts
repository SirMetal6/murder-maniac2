/** Il diario del sito, dal più recente. Ogni aggiornamento pubblicato aggiunge una voce. */
export type Update = { version: string; date: string; title: string; notes: string[] };
export const UPDATES: Update[] = [
  {
    version: '2.4', date: '2026-12-25', title: 'Tutorial',
    notes: [
      'Nasce il Tutorial: il gioco in breve, la presentazione e 29 video animati.',
      'Nove video spiegano le dinamiche: delitti, indagini, Tribunale, Intelligence, fantasmi, trucchi e punti.',
      'Ogni ruolo ha il suo video, passo per passo.',
      'Le armi sono solo esempi: puoi sempre scrivere la tua, anche nel bollettino falso.',
      'Home più compatta, e in partita la barra in basso sta più vicina al bordo.',
    ],
  },
  {
    version: '2.3', date: '2026-12-25', title: 'Il regolamento',
    notes: [
      'La presentazione è diventata il regolamento completo: una partita raccontata in 16 scene animate, dal primo giorno ai punti.',
      'Ada, Bruno, Carla, Dino ed Elsa mostrano ogni regola mentre succede: le armi, gli alibi, il Tribunale, chi vince.',
      'Avatar più tuoi: 24 sfondi, 16 tinte per cappello, capelli e vestiti, e il viso del colore che vuoi.',
      'In classifica, sul podio e nelle partite giocate ci sono i vostri avatar.',
      'Nella home restano la presentazione e, subito sotto, i ruoli possibili.',
    ],
  },
  {
    version: '2.2', date: '2026-12-25', title: 'Tocca a te',
    notes: [
      'Tre schede al posto di cinque: Home, Profilo e Giocatori.',
      'La Home mette in cima la cosa da fare: scoprire il ruolo, votare, leggere un messaggio.',
      'Il Profilo mostra il tuo personaggio in grande, con sotto il fascicolo, i sospetti, gli alibi e gli appunti.',
      'In Giocatori tocchi una persona e fai tutto da lì: scrivere, votare contro, segnare quanto la sospetti.',
      'Il tasto Indietro del telefono chiude la pagina, invece di uscire dal gioco.',
      'Attenti agli avvisi: gli Spaventi ora arrivano travestiti da notifiche normali.',
      'Sul manifesto del sito ci sono volti diversi ogni volta, scelti fra tutti i ruoli.',
    ],
  },
  {
    version: '2.1', date: '2026-12-25', title: 'Il condominio si riempie',
    notes: [
      'Sei ruoli nuovi: Avvocato, Barista, Portinaia e Notaio per i Superstiti, il Falsario tra gli Special Maniac, il Cacciatore di taglie che gioca da solo.',
      'Il Giornalista ora fa inchieste: scopre il luogo di un delitto e i bollettini falsi. E pubblica un articolo ogni 24 ore.',
      'Gli Special Maniac usano il loro potere più volte, a distanza di 6 ore.',
      'Il Miracolato lascia il gioco.',
      'Ogni potere ha la sua scena: sabotaggio, testamento, obiezione, spioncino e tutte le altre.',
      'La scoperta del ruolo non anticipa più la fazione.',
      'La presentazione sta ferma: la scorri tu con il dito.',
      'Il Mastermind può chiedere una proposta con altri ruoli.',
    ],
  },
  {
    version: '2.0', date: '2026-12-25', title: 'Volti nuovi, brividi nuovi',
    notes: [
      'Otto ruoli nuovi: Medico, Becchino, Giornalista, Sensitiva e Miracolato per i Superstiti, due Special Maniac, e il Giullare che gioca da solo.',
      'Nel fascicolo c’è la tua fazione. In Partita vedi tutti i ruoli in gioco, quanti sono e cosa fanno.',
      'I Maniac hanno dieci Spaventi da mandare a chi stanno braccando.',
      'Ogni giocatore ha un avatar da costruire: cappello, capelli, occhi, bocca, vestiti e sfondo.',
      'Il Mastermind manda foto indizio, annulla l’ultima mossa e scarica una copia della partita.',
      'Fantasmi che scommettono, reazioni ai bollettini, suoni e vibrazione.',
      'A fine partita: premi, film dei delitti e ruoli svelati.',
      'Le novità arrivano subito, senza aspettare.',
    ],
  },
  { version: '1.4', date: '2026-12-25', title: 'Lo sparo, per bene', notes: ['Lo sparo dello Sceriffo ha luogo, data e ora.', 'Presentazione animata del gioco nella home.', 'Il fascicolo resta aperto finché non cambi schermata.'] },
  { version: '1.3', date: '2026-12-25', title: 'Mastermind a colori', notes: ['Si entra con un link o un QR.', 'Sparo e veto si usano dal proprio telefono.', 'L’Intelligence interviene al massimo ogni 24 ore.', 'Il Mastermind può terminare il Blackout.'] },
  { version: '1.2', date: '2026-12-25', title: 'Poteri divisi, chat divise', notes: ['Chat generale, private e canale segreto dei Maniac.', 'Blackout e Occultamento si dividono tra i Maniac.', 'Le richieste si possono ritirare.'] },
  { version: '1.1', date: '2026-12-24', title: 'Alibi e bugie', notes: ['Taccuino dei sospetti, diario degli alibi e ultime parole.', 'I Maniac segnalano i delitti dall’app.', 'Scene a schermo intero per delitti, Tribunale e Intelligence.'] },
  { version: '1.0', date: '2026-12-24', title: 'Si ricomincia da capo', notes: ['Sito nuovo, da installare come un’app.', 'Notifiche sul telefono e classifica.'] },
];
