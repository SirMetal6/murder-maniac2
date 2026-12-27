import type { Avatar } from './avatar.ts';
import type { ScareId } from './scares.ts';
import type { Change } from './undo.ts';

export type RoleId = 'sceriffo' | 'giudice' | 'spia' | 'celebrita' | 'sindaco' | 'medico' | 'becchino' | 'giornalista' | 'sensitiva' | 'notaio' | 'avvocato' | 'barista' | 'portinaia' | 'superstite' | 'maniac' | 'ventriloquo' | 'sabotatore' | 'falsario' | 'giullare' | 'cacciatore';
export type Faction = 'superstiti' | 'maniac' | 'neutrale';
export type Side = 'superstiti' | 'maniac';
export type IntelId = 'marziale' | 'spettro' | 'seduta' | 'satellite' | 'assedio' | 'palese' | 'silenzio' | 'tregua' | 'lampo' | 'autopsia' | 'intercettazioni' | 'taglia';

export type Mark = 'sospetto' | 'innocente' | 'dubbio';
/** L'ora la mette il server: per questo vale come prova. */
export type Alibi = { id: string; at: number; place: string; with: string[] };
/** to: assente per tutti, 'maniac' per il canale segreto, altrimenti chi riceve il messaggio privato. */
export type Message = { seq: number; at: number; by: string; name: string; text: string; to?: string; /** Chi l'ha scritto davvero, se è opera del Ventriloquo: lo vede solo il Mastermind. */ fake?: string };
/** Poteri della squadra dei Maniac. */
export type Power = 'blackout' | 'conceal';

export type Player = {
  id: string;
  name: string;
  codeHash: string;
  role: RoleId | null;
  alive: boolean;
  canVote: boolean;
  abilityUsed: boolean;
  /** Voti messi da parte dal Sindaco. */
  reserve: number;
  notes: string;
  askedTribunal: boolean;
  askedIntel: boolean;
  /** Voti dati a un vero Maniac: valgono punti in classifica. */
  goodVotes: number;
  // I campi facoltativi mancano nelle partite salvate prima che esistessero.
  marks?: Record<string, Mark>;
  /** Escono con il bollettino della sua morte, se il Mastermind non le blocca. */
  lastWords?: { text: string; blocked: boolean } | null;
  alibis?: Alibi[];
  /** Scene già viste: valgono su ogni telefono. */
  seen?: string[];
  avatar?: Avatar;
  /** Ultimo uso di un potere che torna dopo un po'. */
  usedAt?: number;
  /** Ultimo articolo del Giornalista. */
  wroteAt?: number;
  /** Il bersaglio del Cacciatore di taglie. */
  prey?: string;
  /** Potere fuori uso: opera del Sabotatore. */
  blockedUntil?: number;
  blockedBy?: string;
  /** Cosa hanno scoperto il Becchino, la Sensitiva e il Giornalista. */
  findings?: Finding[];
  /** È stato colpito, ma è sopravvissuto. */
  saved?: { id: string; at: number; by: 'medico' | 'barista' };
  scares?: { id: string; kind: ScareId; at: number }[];
  /** Ultimo spavento mandato. */
  scaredAt?: number;
  /** Da fantasma: il ruolo dei vivi, secondo lui. */
  guesses?: Record<string, RoleId>;
  /** Quando è morto: decide i pareggi tra fantasmi. */
  diedAt?: number;
  /** Voti ricevuti al Tribunale. */
  against?: number;
};

export type Finding = { id: string; at: number; kind: 'role'; who: string; role: RoleId } | { id: string; at: number; kind: 'pair'; who: string; with: string; same: boolean } | { id: string; at: number; kind: 'scene'; who: string; place: string; weapon: string; time: number; /** Il bollettino diceva altro. */ lie: boolean };
/** Quello che il Falsario fa scrivere nel bollettino. */
export type Fake = { weapon: string; time: number };
/** drink: offerto dal Barista. watch: sorvegliato dalla Portinaia. */
export type Effect = { id: string; kind: 'drink' | 'watch'; by: string; target: string; at: number; until: number; /** La persona sorvegliata ha usato un potere. */ moved?: boolean };
/** Una delle tre pronte, oppure un’emoji a scelta. */
export type Reaction = 'shock' | 'liar' | 'eyes' | (string & {});
/** Messaggio del Mastermind, a tutti o a una persona. */
export type Letter = { id: string; at: number; to: string; text: string; photo: string | null };

export type Bulletin = {
  id: string;
  kind: 'crime' | 'shot' | 'verdict' | 'text' | 'intel';
  publishAt: number;
  /** Quando sarebbe uscito senza Blackout. */
  due?: number;
  title: string;
  text: string;
  victim: string | null;
  weapon: string;
  place: string;
  time: number | null;
  /** Arma e ora false, al posto di quelle vere. */
  fake?: Fake | null;
  polluted: boolean;
  curfew: boolean;
  showWeapon: boolean;
  showTime: boolean;
  showPlace?: boolean;
  /** Chi ha colpito: lo vede solo il Mastermind, serve alla classifica. */
  killer: string | null;
  /** Notifica già partita. */
  announced: boolean;
  reactions?: Record<string, Reaction>;
};

/** Notifica da spedire. I testi si leggono anche a telefono bloccato: mai segreti. */
export type Notice = { to: 'players' | 'master' | string; title: string; body: string; photo?: string };

/** Delitto o sparo comunicato da chi l'ha commesso: nessuno muore finché il Mastermind non conferma. */
export type Report = {
  id: string;
  at: number;
  by: string;
  victim: string;
  weapon: string;
  place: string;
  time: number;
  pollute: boolean;
  fake?: Fake;
  /** È il colpo dello Sceriffo. */
  shot?: boolean;
  status: 'waiting' | 'done' | 'refused';
};

/** target null: "Nessun colpevole". stored: il Sindaco si è astenuto. */
export type Ballot = { target: string | null; weight: number; stored: boolean; ghost: boolean };

export type Result = {
  at: number;
  condemned: string | null;
  tally: { target: string | null; votes: number }[];
  /** Presente solo se il voto era palese; mai i voti dei fantasmi. */
  ballots: { voter: string; target: string | null; stored: boolean }[] | null;
  vetoed: boolean;
  /** Diventa vero quando si apre la seduta dopo: il veto non è più possibile. */
  final: boolean;
};

export type Rules = {
  missingIsInnocent: boolean;
  openVote: boolean;
  curfew: boolean;
  curfewFrom: string;
  curfewTo: string;
  threshold: number;
  cooldown: boolean;
  chat?: boolean;
  blackout?: boolean;
  scares?: boolean;
};

export type Game = {
  /** Cambia a ogni partita: lega archivio e animazioni già viste. */
  matchId: string | null;
  startedAt: number | null;
  /** Durata scelta all'inizio, per ricominciare uguale. Manca nelle partite più vecchie. */
  lengthMs?: number | null;
  endedAt: number | null;
  outbox: Notice[];
  name: string;
  status: 'setup' | 'running' | 'ended';
  winner: Side | null;
  pausedAt: number | null;
  endsAt: number | null;
  rules: Rules;
  players: Player[];
  kills: number;
  lastKillAt: number | null;
  polluted: boolean;
  /** Chi tiene ciascun potere: con più Maniac si dividono. */
  powers?: Record<Power, string | null> | null;
  bulletins: Bulletin[];
  /** Manca nelle partite salvate prima che esistessero le segnalazioni. */
  reports?: Report[];
  tribunal: { open: boolean; openedAt?: number; endsAt: number | null; votes: Record<string, Ballot>; last: Result | null; called?: boolean; alibis?: (Alibi & { by: string })[]; /** Chi difendono gli Avvocati. */ defenses?: { by: string; target: string }[] };
  /** rev cambia quando qualcosa sparisce: chi legge deve ricaricare tutto. */
  chat?: { rev: number; seq: number; messages: Message[] };
  /** Potere dei Maniac, uno per partita. */
  blackout?: { at: number; until: number } | null;
  /** Una regola alla volta: la nuova prende il posto della vecchia. */
  intel: { id: IntelId; until: number | null }[];
  /** Ultima attivazione: per 24 ore non se ne chiede un'altra. */
  intelAt?: number | null;
  intelUsed?: IntelId[];
  spy: { id: string; at: number; kind: 'question' | 'hint'; text: string; answer: string | null }[];
  log: { id: string; at: number; text: string }[];
  /** Persone protette dal Medico. */
  shields?: { by: string; target: string; at: number; until: number }[];
  effects?: Effect[];
  /** Neutrali che hanno già vinto: Giullari condannati e Cacciatori con il bersaglio condannato. */
  jesters?: string[];
  letters?: Letter[];
  /** Le ultime mosse che il Mastermind può annullare, la più recente in fondo. */
  undo?: { label: string; at: number; list: Change[] }[];
  /** Ultime azioni ricevute: un doppio invio vale una volta sola. */
  ops: string[];
};

export type Actor = { kind: 'master' } | { kind: 'player'; id: string };
export type Ctx = { now: number; random: () => number; id: () => string };

export type PlayerPatch = Partial<Pick<Player, 'name' | 'role' | 'alive' | 'canVote' | 'abilityUsed' | 'reserve'>>;

export type PlayerAction =
  | { type: 'askTribunal' }
  | { type: 'askIntel' }
  | { type: 'withdrawTribunal' }
  | { type: 'withdrawIntel' }
  | { type: 'seen'; ids: string[] }
  | { type: 'vote'; target: string | null; use: number }
  | { type: 'abstain' }
  | { type: 'askMaster'; text: string }
  | { type: 'reportCrime'; victim: string; weapon: string; place: string; time: number; pollute: boolean; fake?: Fake | null }
  | { type: 'notes'; text: string }
  | { type: 'mark'; id: string; value: Mark | null }
  | { type: 'lastWords'; text: string }
  | { type: 'addAlibi'; place: string; with: string[] }
  | { type: 'removeAlibi'; id: string }
  | { type: 'showAlibi'; id: string }
  | { type: 'blackout' }
  | { type: 'fire'; target: string; place?: string; time?: number }
  | { type: 'useVeto' }
  | { type: 'protect'; target: string }
  | { type: 'exhume'; target: string }
  | { type: 'sense'; target: string; other: string }
  | { type: 'article'; text: string }
  | { type: 'investigate'; id: string }
  | { type: 'defend'; target: string }
  | { type: 'drink'; target: string }
  | { type: 'watch'; target: string }
  | { type: 'mimic'; target: string; text: string }
  | { type: 'sabotage'; target: string }
  | { type: 'scare'; target: string; kind: ScareId }
  | { type: 'bet'; target: string; role: RoleId | null }
  | { type: 'react'; id: string; value: Reaction | null }
  | { type: 'avatar'; avatar: Avatar };

export type MasterAction =
  | { type: 'addPlayers'; players: { id: string; name: string; codeHash: string }[] }
  | { type: 'setCode'; id: string; codeHash: string }
  | { type: 'removePlayer'; id: string }
  | { type: 'editPlayer'; id: string; patch: PlayerPatch }
  | { type: 'assignRoles'; counts: Partial<Record<RoleId, number>> }
  | { type: 'start'; durationMs: number | null }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'setTimer'; durationMs: number | null }
  | { type: 'end'; winner: Side }
  | { type: 'reset'; confirm: string }
  /** Stessi giocatori e stessi ruoli, rimescolati: si riparte subito. */
  | { type: 'restart'; confirm: string }
  | { type: 'setRules'; rules: Partial<Rules> }
  | { type: 'crime'; victim: string; weapon: string; place: string; time: number; delayMin: number; pollute: boolean; killer?: string | null; report?: string | null }
  | { type: 'refuseReport'; id: string }
  | { type: 'notify'; to: string; text: string; photo?: string | null }
  | { type: 'shoot'; target: string; by?: string; place?: string; time?: number; /** Conferma il colpo chiesto dallo Sceriffo, con i suoi dati. */ report?: string }
  | { type: 'publish'; title: string; text: string }
  | { type: 'editBulletin'; id: string; patch: { title?: string; text?: string; place?: string; publishNow?: boolean } }
  | { type: 'removeBulletin'; id: string }
  | { type: 'openTribunal'; minutes: number }
  | { type: 'closeTribunal' }
  | { type: 'clearVotes' }
  | { type: 'veto' }
  | { type: 'endBlackout' }
  | { type: 'addIntel'; id?: IntelId }
  | { type: 'removeIntel'; id: IntelId }
  | { type: 'answerSpy'; id: string; text: string }
  | { type: 'hintSpy'; text: string }
  | { type: 'removeChat'; seq: number }
  | { type: 'blockWords'; id: string; blocked: boolean }
  | { type: 'undo' }
  | { type: 'log'; text: string };

/** L'unica azione che spetta a tutti. */
export type ChatAction = { type: 'chat'; text: string; to?: string };

export type Action = PlayerAction | MasterAction | ChatAction;
