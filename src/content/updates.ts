/** Il diario del sito, dal più recente. */
export type Update = { version: string; date: string; title: string; notes: string[] };
export const UPDATES: Update[] = [
  {
    version: '1.1', date: '2026-12-27', title: 'Si alza il sipario',
    notes: [
      'Un’intro animata all’avvio. Un tocco la salta.',
      'Schermate animate quando entri, esci o apri la classifica, e schede che scivolano durante la partita.',
      'Impostazioni in alto nella home: spegni intro, schermate, animazioni, musica, suoni e vibrazione.',
      'Il sito si aggiorna da solo, anche se l’hai salvato sulla schermata Home.',
      'Il Tutorial parte dal video. Tutti i video sono nuovi: scene in movimento, cartellini e una barra per andare dove vuoi.',
      'La Partita in Corso si anima da sola: il Maniac si aggira, i vostri morti riaffiorano, occhi nel buio.',
      'Data e ora si scelgono dentro il sito, senza più pulsanti fuori dallo schermo.',
    ],
  },
  {
    version: '1.0', date: '2026-12-26', title: 'Il nuovo Murder Maniac',
    notes: [
      'Grafica tutta nuova: colori pieni, personaggi disegnati e animazioni in ogni schermata.',
      'Una colonna sonora, un motivo per ogni ruolo e un suono per ogni scena. Si spegne con un tocco.',
      'I personaggi della copertina parlano, si accusano e ogni tanto si uccidono. Toccali.',
      'Si installa sul telefono come un’app, con notifiche e vibrazione.',
      'Tre schede e basta: Home, Profilo e Giocatori.',
      'Venti ruoli possibili. Il Mastermind sceglie quali usare, d’accordo con i giocatori.',
      'Scene a tutto schermo per la scoperta del ruolo, i delitti, il Tribunale, l’Intelligence e i poteri.',
      'Dodici regole a sorpresa dell’Intelligence, dal Silenzio Radio alla Taglia sui Maniac.',
      'Un Tutorial con il gioco in breve, una presentazione animata da sfogliare anche sulla TV e tanti video, compresa una partita intera.',
      'Un avatar da costruire pezzo per pezzo, che ti segue anche in classifica.',
      'Chat generale, chat private e una linea diretta con il Mastermind, sempre aperta.',
      'Reazioni ai bollettini, anche con l’emoji che vuoi tu.',
      'Per i Maniac: canale segreto, Blackout, Occultamento e dieci Spaventi.',
      'A fine partita: il film di com’è andata con i vostri avatar, i premi, i ruoli svelati e il podio.',
      'Il Mastermind può ricominciare la partita con gli stessi giocatori e i ruoli rimescolati.',
    ],
  },
];
