import type { IntelId } from './types.ts';

const HOUR = 3_600_000;
/** Le regole che finiscono da sole; le altre durano finché non arriva la prossima. */
export const LASTS: Partial<Record<IntelId, number>> = { spettro: 24 * HOUR, silenzio: 6 * HOUR, tregua: 12 * HOUR };

export const INTEL: Record<IntelId, { name: string; text: string }> = {
  marziale: { name: 'Legge Marziale', text: 'Tutti i giocatori vivi possono uccidere, senza limiti. Il delitto si segnala dalla Home.' },
  spettro: { name: 'Rinascita dello Spettro', text: 'Per 24 ore i Maniac morti collaborano con i vivi e possono compiere un omicidio di squadra.' },
  seduta: { name: 'Seduta Spiritica', text: 'I fantasmi possono votare al Tribunale. Il loro voto resta sempre segreto.' },
  satellite: { name: 'Sorveglianza Satellitare', text: 'I prossimi bollettini rivelano anche il luogo del delitto.' },
  assedio: { name: 'Stato d’Assedio', text: 'Basta una sola richiesta per convocare il Tribunale.' },
  palese: { name: 'Scrutinio Palese', text: 'Tutti i prossimi voti del Tribunale sono pubblici.' },
  silenzio: { name: 'Silenzio Radio', text: 'Per 6 ore niente chat tra giocatori: si parla solo di persona. Restano aperti il canale segreto e la linea con il Mastermind.' },
  tregua: { name: 'Cessate il Fuoco', text: 'Per 12 ore nessuno può uccidere, nemmeno lo Sceriffo.' },
  lampo: { name: 'Giustizia Lampo', text: 'Le prossime sedute del Tribunale durano al massimo 15 minuti.' },
  autopsia: { name: 'Autopsia', text: 'I prossimi bollettini dicono di che fazione era chi è morto. Se le prove sono occultate, niente.' },
  intercettazioni: { name: 'Intercettazioni', text: 'Ogni bollettino di un delitto dice quanti messaggi si sono scritti i Maniac nel loro canale nelle ultime 24 ore.' },
  taglia: { name: 'Taglia sui Maniac', text: 'Chi vota un vero Maniac al Tribunale prende il doppio dei punti.' },
};
