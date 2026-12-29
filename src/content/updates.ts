/** Il diario del sito, dal più recente. */
export type Update = { version: string; date: string; title: string; notes: string[] };
export const UPDATES: Update[] = [
  {
    version: '1.3', date: '2026-12-30', title: 'La città si traveste',
    notes: [
      'Partita in Corso ha scene nuove con i vostri avatar: sfilate, chiacchiere, foto di gruppo e un faro che cerca il colpevole.',
      'Un tocco sulla scena passa alla prossima.',
      'Avatar: più di cento pezzi nuovi e quasi cinquanta costumi completi, da mettere con un tocco. Supereroi, duellanti, rock e spade, arti marziali, mostriciattoli, città al neon e avventurieri.',
      'Cutscene e cambi di pagina rifatti: bande da cinema, raggi di luce, onde d’urto, scintille e ombre.',
      'Le palpebre non compaiono più sugli occhi aperti.',
      'I fantasmi hanno scene loro, e nella schermata Giocatori ogni tanto qualcuno si muove.',
    ],
  },
  {
    version: '1.2', date: '2026-12-29', title: 'Luci e ombre',
    notes: [
      'Sospetti, tutta nuova: una foto per ogni giocatore, il tuo giudizio la colora e in alto vedi quanti ne hai segnati.',
      'Pulsanti, schede e personaggi hanno luci e ombre.',
      'Personaggi e avatar chiudono davvero gli occhi quando li sbattono, ognuno con il suo ritmo.',
      'Avatar più puliti: occhi e occhiali stanno dentro il viso, i cappelli non escono dal riquadro e i capelli non lasciano più righe.',
    ],
  },
  {
    version: '1.1', date: '2026-12-27', title: 'Si alza il sipario',
    notes: [
      'Un’intro animata all’avvio. Un tocco la salta.',
      'Schermate animate quando entri, esci o apri la classifica, e schede che scivolano durante la partita.',
      'Impostazioni in alto nella home: spegni intro, schermate, animazioni, musica, suoni e vibrazione.',
      'Il sito si aggiorna da solo, anche se l’hai salvato sulla schermata Home.',
      'In home resta un solo video, Come si gioca. Gli altri, con la presentazione, stanno nella nuova raccolta Altri video.',
      'Tutti i video sono nuovi: passaggi morbidi, colori che cambiano, cartellini grandi e una barra per andare dove vuoi.',
      'La Partita in Corso si anima da sola: il Maniac si aggira, i vostri morti riaffiorano, occhi nel buio.',
      'Persone, armi, data e ora si scelgono dentro il gioco, con le vostre facce, senza più pulsanti fuori dallo schermo.',
      'Nel Fascicolo puoi rivedere quando vuoi il video del tuo ruolo.',
      'Archivio Partite, in home sotto la classifica: ogni partita conclusa diventa un film da rivedere, con numeri e ruoli. Il Mastermind può darle un titolo, nasconderla o eliminarla.',
      'Il film della partita è un giallo: chi ha colpito si scopre solo alla fine, e ci siete tutti.',
      'A fine partita ci sono le statistiche.',
      'Ogni morte passa dal Mastermind, anche il colpo dello Sceriffo. Con la Legge Marziale tutti possono segnalare un delitto dalla Home.',
      'La gara dei fantasmi: chi è morto indovina i ruoli dei vivi e prende fino a 4 punti.',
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
