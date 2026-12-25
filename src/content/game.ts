import type { Faction, RoleId } from '../../supabase/functions/_shared/types.ts';

export type { Faction, RoleId };

export const FACTIONS: Record<Faction, { name: string; goal: string }> = {
  superstiti: { name: 'Superstiti', goal: 'Vincete insieme quando tutti i Maniac sono eliminati.' },
  maniac: { name: 'Maniac', goal: 'Vincete insieme quando siete tanti quanti gli altri, o se il tempo finisce dopo almeno un delitto.' },
  neutrale: { name: 'Neutrale', goal: 'Giochi da solo: la vittoria degli altri non ti riguarda.' },
};

export type Role = {
  id: RoleId;
  name: string;
  faction: Faction;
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
    id: 'medico',
    name: 'Il Medico',
    faction: 'superstiti',
    power: 'Protegge una persona',
    detail: 'Una volta ogni 24 ore sceglie qualcuno, che per 12 ore sopravvive al primo agguato. Non può proteggere sé stesso.',
  },
  {
    id: 'becchino',
    name: 'Il Becchino',
    faction: 'superstiti',
    power: 'Fa parlare i morti',
    detail: 'Una volta ogni 24 ore sceglie un fantasma e scopre in segreto qual era il suo ruolo.',
  },
  {
    id: 'giornalista',
    name: 'Il Giornalista',
    faction: 'superstiti',
    power: 'Indaga e pubblica',
    detail: 'Ogni 24 ore fa un’inchiesta su un delitto: scopre il luogo, e se il bollettino mentiva. Ogni 24 ore pubblica anche un articolo senza firma, che arriva a tutti.',
  },
  {
    id: 'sensitiva',
    name: 'La Sensitiva',
    faction: 'superstiti',
    power: 'Sente i legami',
    detail: 'Una volta ogni 24 ore sceglie due persone e scopre se stanno nella stessa fazione. Quale sia, non lo sa.',
  },
  {
    id: 'avvocato',
    name: 'L’Avvocato',
    faction: 'superstiti',
    power: 'Difende un cliente',
    detail: 'In ogni seduta del Tribunale sceglie una persona: i voti contro di lei valgono la metà. Tutti sapranno chi è stato difeso, non da chi.',
  },
  {
    id: 'barista',
    name: 'Il Barista',
    faction: 'superstiti',
    power: 'Il prossimo giro lo offre lui',
    detail: 'Una volta ogni 24 ore offre da bere a una persona. Se è un Maniac, per 12 ore il suo primo agguato fallisce. Nessuno sa di aver bevuto.',
  },
  {
    id: 'portinaia',
    name: 'La Portinaia',
    faction: 'superstiti',
    power: 'Vede chi si muove',
    detail: 'Una volta ogni 24 ore tiene d’occhio una persona per 12 ore. Scopre se ha usato un potere o segnalato un delitto, ma non che cosa ha fatto.',
  },
  {
    id: 'notaio',
    name: 'Il Notaio',
    faction: 'superstiti',
    power: 'Lascia un testamento',
    detail: 'Se un Maniac lo uccide, il bollettino pubblica tre nomi, e uno di loro è un Maniac. Se le prove vengono occultate, il testamento sparisce.',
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
  {
    id: 'ventriloquo',
    name: 'Il Ventriloquo',
    faction: 'maniac',
    power: 'Parla con la tua voce',
    detail: 'Uno Special Maniac: uccide e trama con gli altri. Quando vuole, a distanza di 6 ore, scrive nella chat generale un messaggio che sembra di un’altra persona.',
  },
  {
    id: 'sabotatore',
    name: 'Il Sabotatore',
    faction: 'maniac',
    power: 'Spegne i poteri altrui',
    detail: 'Uno Special Maniac: uccide e trama con gli altri. Mette fuori uso per 24 ore il potere di una persona, e può cambiare bersaglio ogni 6 ore. Uno alla volta.',
  },
  {
    id: 'falsario',
    name: 'Il Falsario',
    faction: 'maniac',
    power: 'Riscrive il bollettino',
    detail: 'Uno Special Maniac: uccide e trama con gli altri. Quando segnala un suo delitto può scegliere un’arma e un’ora false: tutti leggeranno quelle.',
  },
  {
    id: 'giullare',
    name: 'Il Giullare',
    faction: 'neutrale',
    power: 'Vuole farsi condannare',
    detail: 'Gioca da solo. Vince se il Tribunale lo condanna e il Giudice non lo salva. Se muore in un altro modo, ha perso.',
  },
  {
    id: 'cacciatore',
    name: 'Il Cacciatore di taglie',
    faction: 'neutrale',
    power: 'Ha un bersaglio segreto',
    detail: 'Gioca da solo. Vince se il Tribunale condanna il suo bersaglio, un innocente, mentre lui è vivo. Se il bersaglio muore in un altro modo, ne riceve uno nuovo.',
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
