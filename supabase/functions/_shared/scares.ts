export type ScareId = 'sguardo' | 'chiamata' | 'vetro' | 'occhio' | 'conto' | 'porta' | 'mano' | 'lapide' | 'scrive' | 'respiro';

/** I dieci spaventi. "push" si legge anche a telefono bloccato: ambiguo, mai un segreto. */
export const SCARES: Record<ScareId, { name: string; hint: string; push: [title: string, body: string] }> = {
  sguardo: { name: 'Dietro di te', hint: 'Due occhi si aprono nel buio.', push: ['Non girarti.', '…'] },
  chiamata: { name: 'Numero sconosciuto', hint: 'Una chiamata a cui è meglio non rispondere.', push: ['Chiamata persa', 'Numero sconosciuto'] },
  vetro: { name: 'Vetro rotto', hint: 'Lo schermo si crepa sotto le sue dita.', push: ['Hai sentito?', 'Si è rotto qualcosa.'] },
  occhio: { name: 'Ti vedo', hint: 'Un occhio enorme segue ogni suo tocco.', push: ['Ti vedo.', 'Continua pure.'] },
  conto: { name: 'Conto alla rovescia', hint: 'Cinque secondi, poi… forse niente.', push: ['Manca poco.', 'Molto poco.'] },
  porta: { name: 'Toc toc', hint: 'Qualcuno bussa. La porta si apre appena.', push: ['Toc toc.', 'Non chiedere chi è.'] },
  mano: { name: 'Impronta', hint: 'Una mano rossa scivola sullo schermo.', push: ['C’ero quasi.', 'La prossima volta sarò più svelto.'] },
  lapide: { name: 'Lapide', hint: 'Il suo nome, la data di oggi.', push: ['Bel nome.', 'Starà bene sul marmo.'] },
  scrive: { name: 'Sta scrivendo…', hint: 'Il Maniac scrive, cancella, riscrive.', push: ['Il Maniac sta scrivendo…', '…'] },
  respiro: { name: 'Respiro', hint: 'Lo schermo respira. Qualcuno è vicino.', push: ['Sei da solo?', 'Sicuro?'] },
};
export const SCARE_IDS = Object.keys(SCARES) as ScareId[];
