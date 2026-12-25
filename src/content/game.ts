import type { RoleId } from '../../supabase/functions/_shared/types.ts';

export type { RoleId };

export type Role = {
  id: RoleId;
  name: string;
  faction: 'superstiti' | 'maniac';
  power: string;
  detail: string;
};

export const ROLES: Role[] = [
  {
    id: 'sceriffo',
    name: 'Lo Sceriffo',
    faction: 'superstiti',
    power: 'Ha un solo colpo in canna',
    detail:
      'Può giustiziare un sospettato davanti a tutti, senza aspettare il Tribunale. Se colpisce un innocente, perde per sempre il diritto di voto.',
  },
  {
    id: 'giudice',
    name: 'Il Giudice',
    faction: 'superstiti',
    power: 'Può annullare una condanna',
    detail:
      'Una volta per partita usa il veto e salva chi è stato condannato dal Tribunale. Se i voti finiscono in parità, decide la sua scelta.',
  },
  {
    id: 'spia',
    name: 'La Spia',
    faction: 'superstiti',
    power: 'Interroga il Mastermind',
    detail:
      'Ogni giorno può fare una domanda, e il Mastermind deve rispondere. Non può chiedere chi è un Maniac e chi no.',
  },
  {
    id: 'celebrita',
    name: 'La Celebrità',
    faction: 'superstiti',
    power: 'La sua morte fa notizia',
    detail: 'Se un Maniac la uccide, la notizia esce subito e rivela anche il luogo del delitto.',
  },
  {
    id: 'sindaco',
    name: 'Il Sindaco',
    faction: 'superstiti',
    power: 'Mette da parte i voti',
    detail:
      'Quando si astiene al Tribunale conserva il suo voto. Può usare i voti messi da parte tutti insieme, nel momento decisivo.',
  },
  {
    id: 'superstite',
    name: 'Superstite semplice',
    faction: 'superstiti',
    power: 'Conta su astuzia e alibi',
    detail: 'Non ha poteri speciali. Raccoglie indizi, controlla gli alibi degli altri e fa valere il suo voto.',
  },
  {
    id: 'maniac',
    name: 'Il Maniac',
    faction: 'maniac',
    power: 'Uccide senza farsi vedere',
    detail:
      'Conosce i complici e parla con loro nel canale segreto. La squadra ha due poteri e se li divide: il Blackout spegne la città per 30 minuti, l’Occultamento nasconde arma, ora e luogo di un delitto.',
  },
];

export const RULES = [
  {
    title: 'Nessun testimone',
    text: 'Se un altro superstite vivo vede l’attacco, l’omicidio fallisce. Il Maniac deve ritirarsi senza lasciare segni.',
  },
  {
    title: 'Il cadavere si scopre dopo',
    text: 'Il Maniac avvisa il Mastermind. Il bollettino esce più tardi, di solito dopo 15-30 minuti, con vittima, arma e ora. Il luogo resta segreto.',
  },
  {
    title: 'Si colpisce quando si può',
    text: 'Tra un delitto e l’altro non c’è attesa. Il Mastermind può però imporre una pausa di 24 ore.',
  },
];

export const WEAPONS = [
  { title: 'Pistola ad acqua', text: 'Un colpo a sorpresa all’aperto, su busto o schiena, da media distanza.' },
  { title: 'Pennarello o rossetto', text: 'Un segno lavabile sul collo o sul polso, sussurrando la condanna.' },
  { title: 'Cocktail velenoso', text: 'Un po’ di zucchero o sale nel bicchiere. L’omicidio riesce al primo sorso.' },
];
