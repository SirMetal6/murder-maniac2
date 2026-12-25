import type { IntelId } from './types.ts';

export const INTEL: Record<IntelId, { name: string; text: string }> = {
  marziale: { name: 'Legge Marziale', text: 'Tutti i giocatori vivi possono uccidere, senza limiti.' },
  spettro: { name: 'Rinascita dello Spettro', text: 'Per 24 ore i Maniac morti collaborano con i vivi e possono compiere un omicidio di squadra.' },
  seduta: { name: 'Seduta Spiritica', text: 'I fantasmi possono votare al Tribunale. Il loro voto resta sempre segreto.' },
  satellite: { name: 'Sorveglianza Satellitare', text: 'I prossimi bollettini rivelano anche il luogo del delitto.' },
  assedio: { name: 'Stato d’Assedio', text: 'Basta una sola richiesta per convocare il Tribunale.' },
  palese: { name: 'Scrutinio Palese', text: 'Tutti i prossimi voti del Tribunale sono pubblici.' },
};
