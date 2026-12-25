export type ScareId = 'sguardo' | 'chiamata' | 'vetro' | 'occhio' | 'conto' | 'porta' | 'mano' | 'lapide' | 'scrive' | 'respiro';

/** I dieci spaventi. "push" è il falso avviso che li porta: sembra uno di quelli veri, senza dare notizie false sulla partita. */
export const SCARES: Record<ScareId, { name: string; hint: string; push: [title: string, body: string] }> = {
  sguardo: { name: 'Dietro di te', hint: 'Due occhi si aprono nel buio.', push: ['C’è una novità per te', 'Apri l’app quando nessuno guarda.'] },
  chiamata: { name: 'Numero sconosciuto', hint: 'Una chiamata a cui è meglio non rispondere.', push: ['Messaggio privato', 'Qualcuno ti ha scritto. Apri l’app.'] },
  vetro: { name: 'Vetro rotto', hint: 'Lo schermo si crepa sotto le sue dita.', push: ['Si parla in chat', 'Entra e leggi cosa dicono.'] },
  occhio: { name: 'Ti vedo', hint: 'Un occhio enorme segue ogni suo tocco.', push: ['Il Mastermind', 'C’è un indizio per te. Apri l’app.'] },
  conto: { name: 'Conto alla rovescia', hint: 'Cinque secondi, poi… forse niente.', push: ['Avviso per te', 'Hai ancora una cosa da fare.'] },
  porta: { name: 'Toc toc', hint: 'Qualcuno bussa. La porta si apre appena.', push: ['Nuovo bollettino', 'C’è una notizia dalla città. Apri l’app.'] },
  mano: { name: 'Impronta', hint: 'Una mano rossa scivola sullo schermo.', push: ['C’è una novità per te', 'Apri l’app quando nessuno guarda.'] },
  lapide: { name: 'Lapide', hint: 'Il suo nome, la data di oggi.', push: ['Parlano di te', 'Entra e leggi cosa dicono.'] },
  scrive: { name: 'Sta scrivendo…', hint: 'Il Maniac scrive, cancella, riscrive.', push: ['Messaggio privato', 'Qualcuno ti ha scritto. Apri l’app.'] },
  respiro: { name: 'Respiro', hint: 'Lo schermo respira. Qualcuno è vicino.', push: ['Il Mastermind', 'Guarda l’app appena sei da solo.'] },
};
export const SCARE_IDS = Object.keys(SCARES) as ScareId[];
