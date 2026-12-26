/** Il diario del sito, dal più recente. Ogni aggiornamento pubblicato aggiunge una voce. */
export type Update = { version: string; date: string; title: string; notes: string[] };
export const UPDATES: Update[] = [
  {
    version: '1.1', date: '2026-12-25', title: 'Musica, maestro',
    notes: [
      'Una colonna sonora, e un suono per pulsanti, scene e delitti. Tocca “Entra” e parte tutto insieme.',
      'Ogni ruolo ha il suo motivo, e ogni scena i suoi rumori: delitti, spari, condanne, Blackout, Intelligence.',
      'I personaggi della copertina parlano, si accusano e ogni tanto si uccidono. Toccali.',
      'Il film della partita: sorteggio, delitti, Tribunale, momenti migliori e finale, con i vostri avatar.',
      'Sei regole nuove per l’Intelligence: Silenzio Radio, Cessate il Fuoco, Giustizia Lampo, Autopsia, Intercettazioni e Taglia sui Maniac.',
      'Una presentazione animata nuova, in home: 33 pagine da sfogliare sul telefono o sulla TV. La partita simulata è diventata l’ultimo video.',
      'Il Mastermind può ricominciare la partita con gli stessi giocatori e i ruoli rimescolati.',
      'La carta dei ruoli cambia da sola: toccala per vederne un altro.',
    ],
  },
  {
    version: '1.0', date: '2026-12-25', title: 'Il nuovo Murder Maniac',
    notes: [
      'Grafica tutta nuova: colori pieni, personaggi disegnati e animazioni in ogni schermata.',
      'Si installa sul telefono come un’app, con notifiche, suoni e vibrazione.',
      'Tre schede e basta: Home, Profilo e Giocatori.',
      'Venti ruoli possibili. Il Mastermind sceglie quali usare, d’accordo con i giocatori.',
      'Scene a tutto schermo per la scoperta del ruolo, i delitti, il Tribunale, l’Intelligence e i poteri.',
      'Un Tutorial con il gioco in breve, la presentazione e 29 video animati.',
      'Un avatar da costruire pezzo per pezzo, che ti segue anche in classifica.',
      'Chat generale, chat private e una linea diretta con il Mastermind, sempre aperta.',
      'Reazioni ai bollettini, anche con l’emoji che vuoi tu.',
      'Per i Maniac: canale segreto, Blackout, Occultamento e dieci Spaventi.',
      'A fine partita: premi, film dei delitti, ruoli svelati e podio.',
    ],
  },
];
