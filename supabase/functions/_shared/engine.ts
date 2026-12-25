import { INTEL } from './intel.ts';
import type { Action, Actor, Ballot, Bulletin, ChatAction, Ctx, Game, IntelId, MasterAction, Message, Notice, Player, PlayerAction, Power, RoleId, Rules } from './types.ts';

export const MIN = 60_000;
export const HOUR = 60 * MIN;
export const DAY = 24 * HOUR;

/** Errore da mostrare così com'è a chi gioca. */
export class GameError extends Error {}
const stop = (message: string): never => {
  throw new GameError(message);
};

const ROLE_IDS: RoleId[] = ['sceriffo', 'giudice', 'spia', 'celebrita', 'sindaco', 'superstite', 'maniac'];
const PLAYER_ACTIONS = ['askTribunal', 'askIntel', 'withdrawTribunal', 'withdrawIntel', 'seen', 'vote', 'abstain', 'askMaster', 'reportCrime', 'notes', 'mark', 'lastWords', 'addAlibi', 'removeAlibi', 'showAlibi', 'blackout', 'fire', 'useVeto'];
const MARKS = ['sospetto', 'innocente', 'dubbio'];
export const BLACKOUT = 30 * MIN;
const CHAT_KEPT = 200;

export const newGame = (): Game => ({
  matchId: null,
  startedAt: null,
  endedAt: null,
  outbox: [],
  name: 'Murder Maniac',
  status: 'setup',
  winner: null,
  pausedAt: null,
  endsAt: null,
  rules: { missingIsInnocent: false, openVote: false, curfew: false, curfewFrom: '00:00', curfewTo: '08:00', threshold: 2, cooldown: false, chat: true, blackout: true },
  players: [],
  kills: 0,
  lastKillAt: null,
  polluted: false,
  powers: null,
  bulletins: [],
  reports: [],
  tribunal: { open: false, endsAt: null, votes: {}, last: null },
  chat: { rev: 0, seq: 0, messages: [] },
  blackout: null,
  intel: [],
  intelAt: null,
  intelUsed: [],
  spy: [],
  log: [],
  ops: [],
});

/** Composizione bilanciata per qualsiasi numero di giocatori. */
export function suggestRoles(n: number): Record<RoleId, number> {
  const counts: Record<RoleId, number> = { sceriffo: 0, giudice: 0, spia: 0, celebrita: 0, sindaco: 0, superstite: 0, maniac: 0 };
  counts.maniac = n < 8 ? 1 : n < 12 ? 2 : n < 18 ? 3 : Math.floor(n / 5);
  let left = n - counts.maniac;
  for (const role of ['sceriffo', 'spia', 'giudice', 'sindaco', 'celebrita'] as const) {
    if (left > (n < 8 ? 2 : 1)) {
      counts[role] = 1;
      left--;
    }
  }
  counts.superstite = left;
  return counts;
}

export const nameKey = (name: string) => name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('it');

const romeParts = (at: number) =>
  Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(at)
      .map((x) => [x.type, x.value]),
  );
export const romeDay = (at: number) => {
  const { year, month, day } = romeParts(at);
  return `${year}-${month}-${day}`;
};
export function inCurfew(rules: Rules, at: number) {
  if (!rules.curfew) return false;
  const { hour, minute } = romeParts(at);
  const t = `${hour}:${minute}`;
  return rules.curfewFrom <= rules.curfewTo ? t >= rules.curfewFrom && t < rules.curfewTo : t >= rules.curfewFrom || t < rules.curfewTo;
}

export const hasIntel = (g: Game, id: IntelId, now: number) => g.intel.some((x) => x.id === id && (x.until === null || x.until > now));
export const isOpenVote = (g: Game, now: number) => g.rules.openVote || hasIntel(g, 'palese', now);
export const threshold = (g: Game, now: number) => (hasIntel(g, 'assedio', now) ? 1 : g.rules.threshold);

/** L'ora che conta per la partita: in pausa resta ferma. */
export const clock = (g: Game, now: number) => g.pausedAt ?? now;

/** Un delitto non ancora annunciato non si deve notare: per gli altri la vittima è viva. */
export const seemsAlive = (g: Game, p: Player, now: number) =>
  p.alive || g.bulletins.some((b) => b.victim === p.id && b.kind === 'crime' && b.publishAt > clock(g, now));

export const quorum = (g: Game, now: number) => Math.floor(g.players.filter((p) => seemsAlive(g, p, now)).length / 2) + 1;

/** Il Blackout in corso, se c'è. */
export const darkness = (g: Game, now: number) => (g.blackout && g.status === 'running' && g.blackout.until > clock(g, now) ? g.blackout : null);

/** Chi tiene i poteri. Un Maniac solo li ha entrambi; in due o più ne hanno uno a testa, e gli altri nessuno. */
export function powers(g: Game): Record<Power, string | null> {
  const team = g.players.filter((p) => p.role === 'maniac').map((p) => p.id);
  const kept = (id?: string | null) => (id && team.includes(id) ? id : null);
  if (team.length < 2) return { blackout: team[0] ?? null, conceal: team[0] ?? null };
  const [first, second] = [kept(g.powers?.blackout), kept(g.powers?.conceal)];
  const blackout = first ?? team.find((id) => id !== second)!;
  return { blackout, conceal: second && second !== blackout ? second : team.find((id) => id !== blackout)! };
}
export const powersOf = (g: Game, p: Player) => (Object.entries(powers(g)) as [Power, string | null][]).filter(([, id]) => id === p.id).map(([power]) => power);
function dealPowers(g: Game, ctx: Ctx) {
  const team = g.players.filter((p) => p.role === 'maniac').map((p) => p.id);
  const i = Math.floor(ctx.random() * team.length);
  const step = team.length > 1 ? 1 + Math.floor(ctx.random() * (team.length - 1)) : 0;
  g.powers = { blackout: team[i], conceal: team[(i + step) % team.length] };
}

export const canBlackout = (g: Game, p: Player) => powers(g).blackout === p.id && p.alive && !g.blackout && g.rules.blackout !== false && g.status === 'running';

export const canShoot = (g: Game, p: Player) => p.role === 'sceriffo' && p.alive && !p.abilityUsed && g.status === 'running';
/** Il Giudice può salvare anche sé stesso, se è lui il condannato. */
export const canVeto = (g: Game, p: Player) => {
  const { last } = g.tribunal;
  return g.status === 'running' && !!last?.condemned && !last.vetoed && !last.final && p.role === 'giudice' && !p.abilityUsed && (p.alive || p.id === last.condemned);
};

/** Quando si potrà chiedere un'altra regola; null se si può già. Le partite vecchie lo ricavano dal bollettino. */
export function intelFreeAt(g: Game, now: number) {
  const at = g.intelAt ?? g.bulletins.filter((b) => b.kind === 'intel').at(-1)?.publishAt ?? null;
  return at !== null && at + DAY > clock(g, now) ? at + DAY : null;
}

/** Chi può aver commesso un delitto adesso, secondo ruolo e regole dell'Intelligence. */
export const canReport = (g: Game, p: Player, now: number) =>
  p.alive ? p.role === 'maniac' || hasIntel(g, 'marziale', now) : p.role === 'maniac' && hasIntel(g, 'spettro', now);

const note = (g: Game, ctx: Ctx, text: string, at = ctx.now) => {
  g.log.push({ id: ctx.id(), at, text });
  if (g.log.length > 500) g.log.shift();
};

const bulletin = (g: Game, ctx: Ctx, b: Partial<Bulletin> & Pick<Bulletin, 'kind' | 'title'>) => {
  g.bulletins.push({ id: ctx.id(), publishAt: ctx.now, text: '', victim: null, weapon: '', place: '', time: null, polluted: false, curfew: false, showWeapon: false, showTime: false, killer: null, announced: false, ...b });
};

const tell = (g: Game, to: Notice['to'], title: string, body: string) => {
  g.outbox.push({ to, title, body: body.length > 160 ? `${body.slice(0, 157)}…` : body });
};
/** Uguale per vittime e Spia: chi sbircia lo schermo non capisce di cosa si tratta. */
const tellSecret = (g: Game, id: string) => tell(g, id, 'C’è una novità per te', 'Apri l’app quando nessuno guarda.');

const fresh = (g: Game, now: number) => g.bulletins.filter((b) => !b.announced && b.publishAt <= clock(g, now));
function announce(g: Game, now: number) {
  for (const b of fresh(g, now).sort((x, y) => x.publishAt - y.publishAt)) {
    b.announced = true;
    tell(g, 'players', b.title, b.kind === 'crime' ? 'La città ha un abitante in meno. Apri l’app.' : b.text);
  }
}

function closeTribunal(g: Game, ctx: Ctx, at: number) {
  const entries = Object.entries(g.tribunal.votes);
  const counted: Ballot[] = entries.map(([, b]) => b).filter((b) => !b.stored);
  if (g.rules.missingIsInnocent) {
    for (const p of g.players) if (p.alive && p.canVote && !g.tribunal.votes[p.id]) counted.push({ target: null, weight: 1, stored: false, ghost: false });
  }
  const sums = new Map<string | null, number>();
  for (const b of counted) sums.set(b.target, (sums.get(b.target) ?? 0) + b.weight);
  const tally = [...sums].map(([target, votes]) => ({ target, votes })).sort((a, b) => b.votes - a.votes);

  const top = tally.filter((x) => x.votes === tally[0].votes).map((x) => x.target);
  let chosen: string | null = top.length === 1 ? top[0] : null;
  if (top.length > 1) {
    const judge = g.players.find((p) => p.role === 'giudice' && g.tribunal.votes[p.id] && !g.tribunal.votes[p.id].ghost);
    const pick = judge && g.tribunal.votes[judge.id].target;
    if (pick !== undefined && top.includes(pick)) chosen = pick;
  }

  for (const [id, b] of entries) {
    const voter = g.players.find((p) => p.id === id);
    if (voter && voter.role !== 'maniac' && !b.ghost && g.players.find((p) => p.id === b.target)?.role === 'maniac') voter.goodVotes++;
  }

  const target = g.players.find((p) => p.id === chosen);
  const pending = g.bulletins.find((b) => b.victim === chosen && b.kind === 'crime' && b.publishAt > at);
  const condemned = target?.alive ? target.id : null;
  if (target && !target.alive && pending) pending.publishAt = at;
  if (condemned) target!.alive = false;

  g.tribunal = {
    open: false,
    endsAt: null,
    votes: {},
    last: {
      at,
      condemned,
      tally,
      ballots: isOpenVote(g, at) ? entries.filter(([, b]) => !b.ghost).map(([voter, b]) => ({ voter, target: b.target, stored: b.stored })) : null,
      vetoed: false,
      final: false,
    },
  };
  bulletin(g, ctx, {
    kind: 'verdict',
    publishAt: at,
    victim: condemned,
    title: condemned ? `Il Tribunale condanna ${target!.name}` : 'Nessuna condanna',
    text: condemned ? 'Il Tribunale ha deciso.' : target ? `Il Tribunale aveva scelto ${target.name}, ma era già tardi.` : 'Il Tribunale si chiude senza una condanna.',
  });
  note(g, ctx, condemned ? `Il Tribunale condanna ${target!.name}.` : 'Il Tribunale si chiude senza condanna.', at);
}

function finish(g: Game, ctx: Ctx, winner: 'superstiti' | 'maniac', at: number) {
  g.status = 'ended';
  g.winner = winner;
  g.endedAt = at;
  g.pausedAt = null;
  g.tribunal = { ...g.tribunal, open: false, endsAt: null, votes: {} };
  for (const b of g.bulletins) {
    b.publishAt = Math.min(b.publishAt, at);
    b.announced = true;
  }
  tell(g, 'players', winner === 'maniac' ? 'Vincono i Maniac' : 'Vincono i Superstiti', 'La partita è finita. Guarda la classifica.');
  note(g, ctx, winner === 'maniac' ? 'Partita finita: vincono i Maniac.' : 'Partita finita: vincono i Superstiti.', at);
}

/** Applica le scadenze passate. Rifarlo non cambia nulla. */
export function settle(game: Game, now: number, ctx?: Ctx): Game {
  if (game.pausedAt !== null) return game;
  const running = game.status === 'running';
  const court = running && game.tribunal.open && game.tribunal.endsAt !== null && game.tribunal.endsAt <= Math.min(now, game.endsAt ?? now);
  const over = running && game.endsAt !== null && game.endsAt <= now;
  const crowded = running && game.intel.length > 1;
  if (!court && !over && !crowded && !fresh(game, now).length) return game;
  const g = structuredClone(game);
  let n = 0;
  const c = ctx ?? { now, random: Math.random, id: () => `s${now}-${n++}` };
  if (crowded) {
    // Partite nate quando le regole si sommavano.
    g.intelUsed = g.intel.map((x) => x.id);
    g.intel = g.intel.slice(-1);
    note(g, c, `Intelligence, una regola alla volta: resta ${INTEL[g.intel[0].id].name}.`);
  }
  if (court) closeTribunal(g, c, g.tribunal.endsAt!);
  announce(g, now);
  if (over) finish(g, c, g.kills > 0 ? 'maniac' : 'superstiti', g.endsAt!);
  return g;
}

const clean = (value: unknown, max: number, what: string) => {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text) stop(`Manca ${what}.`);
  if (text.length > max) stop(`${what[0].toUpperCase()}${what.slice(1)}: al massimo ${max} caratteri.`);
  return text;
};
const whole = (value: unknown, min: number, max: number, what: string) => {
  if (!Number.isInteger(value) || (value as number) < min || (value as number) > max) stop(`Valore non valido: ${what}.`);
  return value as number;
};
const duration = (value: unknown) => (value === null ? null : whole(value, MIN, 365 * DAY, 'durata'));
const find = (g: Game, id: unknown): Player => g.players.find((p) => p.id === id) ?? stop('Giocatore non trovato.');

const threadKey = (m: { by: string; to?: string }) => (!m.to ? 'all' : m.to === 'maniac' ? 'maniac' : [m.by, m.to].sort().join());

/** Quali messaggi può leggere un giocatore, o il Mastermind se manca. */
export const mayRead = (m: Message, me?: Player) => !m.to || (m.to === 'maniac' ? !me || me.role === 'maniac' : !!me && (m.by === me.id || m.to === me.id));

/** Dopo un cambio di ruolo i telefoni ricaricano solo ciò che possono ancora leggere. */
const reloadChats = (g: Game) => {
  if (g.chat) g.chat.rev++;
};

function chat(g: Game, actor: Actor, a: ChatAction, ctx: Ctx) {
  const me = actor.kind === 'player' ? find(g, actor.id) : null;
  const to = a.to ?? undefined;
  const secret = to === 'maniac';
  const friend = to && !secret ? find(g, to) : null;
  if (friend && !me) stop('Per scrivere a una persona sola usa la notifica.');
  if (friend && friend === me) stop('Non puoi scrivere a te stesso.');
  if (secret && me && me.role !== 'maniac') stop('Accesso negato.');
  if (me) {
    if (g.rules.chat === false) stop('Il Mastermind ha chiuso la chat.');
    if (g.status === 'running') {
      if (!me.alive) stop('I fantasmi tacciono.');
      if (g.pausedAt !== null) stop('La partita è in pausa.');
      if (friend && !seemsAlive(g, friend, ctx.now)) stop(`${friend.name} è un fantasma.`);
      if (!secret && darkness(g, ctx.now)) stop('C’è un blackout: la chat non funziona.');
    }
  }
  const text = clean(a.text, 500, 'il messaggio');
  const c = (g.chat ??= { rev: 0, seq: 0, messages: [] });
  const by = me?.id ?? 'master';
  if (me && c.messages.filter((m) => m.by === by && m.at > ctx.now - 10_000).length >= 5) stop('Piano: aspetta qualche secondo.');
  // Un avviso quando la conversazione riparte, non uno per messaggio.
  const message: Message = { seq: ++c.seq, at: ctx.now, by, name: me?.name ?? 'Mastermind', text, ...(to ? { to } : {}) };
  const key = threadKey(message);
  const thread = c.messages.filter((m) => threadKey(m) === key);
  if ((thread.at(-1)?.at ?? 0) < ctx.now - (to ? 10 : 30) * MIN) {
    if (friend) tell(g, friend.id, 'Messaggio privato', 'Qualcuno ti ha scritto. Apri l’app.');
    else if (secret) for (const p of g.players) { if (p.role === 'maniac' && p.id !== by) tellSecret(g, p.id); }
    else for (const id of ['master', ...g.players.map((p) => p.id)]) if (id !== by) tell(g, id, 'Si parla in chat', 'Entra e leggi cosa dicono.');
  }
  c.messages.push(message);
  const old = new Set([...thread, message].slice(0, -(friend ? 80 : CHAT_KEPT)));
  c.messages = c.messages.filter((m) => !old.has(m)).slice(-1500);
}

export function apply(game: Game, actor: Actor, action: Action, ctx: Ctx): Game {
  const g = structuredClone(settle(game, ctx.now, ctx));
  const forPlayers = PLAYER_ACTIONS.includes(action?.type);
  if (action?.type === 'chat') chat(g, actor, action, ctx);
  else if (actor.kind === 'master') {
    if (forPlayers) stop('Questa azione spetta ai giocatori.');
    asMaster(g, action as MasterAction, ctx);
  } else {
    if (!forPlayers) stop('Solo il Mastermind può farlo.');
    asPlayer(g, find(g, actor.id), action as PlayerAction, ctx);
  }
  announce(g, ctx.now);
  return g;
}

function asPlayer(g: Game, me: Player, a: PlayerAction, ctx: Ctx) {
  if (a.type === 'notes') {
    if (typeof a.text !== 'string' || a.text.length > 10_000) stop('Appunti troppo lunghi: al massimo 10.000 caratteri.');
    me.notes = a.text;
    return;
  }
  if (a.type === 'seen') {
    if (!Array.isArray(a.ids) || a.ids.length > 50 || a.ids.some((id) => typeof id !== 'string' || id.length > 80)) stop('Scena non valida.');
    me.seen = [...new Set([...(me.seen ?? []), ...a.ids])].slice(-300);
    return;
  }
  if (a.type === 'mark') {
    const { id } = find(g, a.id);
    if (a.value !== null && !MARKS.includes(a.value)) stop('Segno non valido.');
    me.marks ??= {};
    if (a.value === null) delete me.marks[id];
    else me.marks[id] = a.value;
    return;
  }
  if (a.type === 'lastWords') {
    if (!me.alive) stop('Troppo tardi: i fantasmi tacciono.');
    const text = typeof a.text === 'string' ? a.text.trim() : '';
    if (text.length > 140) stop('Ultime parole: al massimo 140 caratteri.');
    // Se il Mastermind le ha bloccate, riscriverle non basta a farle uscire.
    me.lastWords = { text, blocked: me.lastWords?.blocked ?? false };
    return;
  }
  if (a.type === 'removeAlibi') {
    me.alibis = (me.alibis ?? []).filter((x) => x.id !== a.id);
    return;
  }
  if (g.status === 'setup') stop('La partita non è ancora iniziata.');
  if (g.status === 'ended') stop('La partita è finita.');
  if (g.pausedAt !== null) stop('La partita è in pausa.');

  if (a.type === 'vote' || a.type === 'abstain') {
    if (!g.tribunal.open) stop('Il Tribunale è chiuso.');
    const ghost = !me.alive;
    if (ghost && !hasIntel(g, 'seduta', ctx.now)) stop('I fantasmi non votano.');
    if (!me.canVote) stop('Hai perso il diritto di voto.');
    if (g.tribunal.votes[me.id]) stop('Hai già votato.');
    if (a.type === 'abstain') {
      if (me.role !== 'sindaco' || ghost) stop('Solo il Sindaco può mettere da parte il voto.');
      me.reserve++;
      g.tribunal.votes[me.id] = { target: null, weight: 0, stored: true, ghost };
      return;
    }
    const use = whole(a.use ?? 0, 0, 1000, 'voti di riserva');
    if (use > 0 && (me.role !== 'sindaco' || ghost || use > me.reserve)) stop('Non hai abbastanza voti da parte.');
    if (a.target !== null) {
      const target = find(g, a.target);
      if (target.id === me.id) stop('Non puoi votare te stesso.');
      if (!seemsAlive(g, target, ctx.now)) stop('Questa persona è già un fantasma.');
    }
    me.reserve -= use;
    g.tribunal.votes[me.id] = { target: a.target, weight: 1 + use, stored: false, ghost };
    return;
  }

  if (a.type === 'fire') {
    if (!canShoot(g, me)) stop('Non hai un colpo da sparare.');
    shoot(g, me, a, ctx);
    tell(g, 'master', 'Uno sparo in città', 'Lo Sceriffo ha premuto il grilletto.');
    return;
  }
  if (a.type === 'useVeto') {
    if (!canVeto(g, me)) stop('Non c’è una condanna che puoi annullare.');
    veto(g, me, ctx);
    tell(g, 'master', 'Condanna annullata', 'Il Giudice ha usato il veto.');
    return;
  }

  if (a.type === 'reportCrime') {
    if (!canReport(g, me, ctx.now)) stop('Non puoi segnalare un delitto.');
    const victim = find(g, a.victim);
    if (victim === me) stop('La vittima non puoi essere tu.');
    if (!seemsAlive(g, victim, ctx.now)) stop(`${victim.name} è già un fantasma.`);
    const list = (g.reports ??= []);
    if (list.some((r) => r.status === 'waiting' && (r.by === me.id || (r.victim === victim.id && me.role === 'maniac' && g.players.find((p) => p.id === r.by)?.role === 'maniac')))) stop('C’è già una segnalazione in attesa.');
    if (a.pollute && me.role !== 'maniac') stop('Solo i Maniac possono occultare le prove.');
    if (a.pollute && g.polluted) stop('L’Occultamento è già stato usato.');
    if (a.pollute && powers(g).conceal !== me.id) stop('L’Occultamento spetta a un complice.');
    list.push({ id: ctx.id(), at: ctx.now, by: me.id, victim: victim.id, weapon: clean(a.weapon, 80, 'l’arma'), place: clean(a.place, 120, 'il luogo'), time: whole(a.time, 0, ctx.now + 5 * MIN, 'ora del delitto'), pollute: !!a.pollute, status: 'waiting' });
    tell(g, 'master', 'Nuova segnalazione', 'Apri l’app quando nessuno guarda.');
    return;
  }

  if (!me.alive) stop('I fantasmi tacciono.');
  if (a.type === 'withdrawTribunal') {
    if (!me.askedTribunal) stop('Non hai una richiesta da ritirare.');
    me.askedTribunal = false;
    return;
  }
  if (a.type === 'withdrawIntel') {
    if (!me.askedIntel) stop('Non hai una richiesta da ritirare.');
    me.askedIntel = false;
    return;
  }
  if (a.type === 'addAlibi') {
    const list = (me.alibis ??= []);
    if (list.length >= 100) stop('Il diario è pieno: cancella qualche voce.');
    const people = Array.isArray(a.with) ? [...new Set(a.with)].map((id) => find(g, id).id).filter((id) => id !== me.id) : [];
    list.push({ id: ctx.id(), at: ctx.now, place: clean(a.place, 80, 'il luogo'), with: people });
    return;
  }
  if (a.type === 'showAlibi') {
    if (!g.tribunal.open) stop('Gli alibi si mostrano a Tribunale aperto.');
    const shown = (g.tribunal.alibis ??= []);
    if (shown.some((x) => x.by === me.id)) stop('Hai già mostrato un alibi in questa seduta.');
    const alibi = me.alibis?.find((x) => x.id === a.id) ?? stop('Alibi non trovato.');
    shown.push({ ...alibi, by: me.id });
    return;
  }
  if (a.type === 'blackout') {
    if (me.role !== 'maniac') stop('Solo i Maniac possono farlo.');
    if (g.rules.blackout === false) stop('In questa partita il Blackout è vietato.');
    if (g.blackout) stop('Il Blackout è già stato usato.');
    if (powers(g).blackout !== me.id) stop('Il Blackout spetta a un complice.');
    const until = ctx.now + BLACKOUT;
    g.blackout = { at: ctx.now, until };
    for (const b of g.bulletins) {
      if (b.kind !== 'crime' || b.publishAt <= ctx.now) continue;
      b.due ??= b.publishAt;
      b.publishAt = Math.max(b.publishAt, until);
    }
    tell(g, 'players', 'Blackout', 'La città è al buio. Restate vicini.');
    tell(g, 'master', 'Blackout', 'La città resta al buio per 30 minuti.');
    note(g, ctx, `${me.name} accende il Blackout.`);
    return;
  }
  if ((a.type === 'askTribunal' || a.type === 'askIntel') && darkness(g, ctx.now)) stop('C’è un blackout: le richieste non partono.');
  if (a.type === 'askTribunal') {
    if (g.tribunal.open) stop('Il Tribunale è già aperto.');
    if (me.askedTribunal) stop('Hai già chiesto la convocazione.');
    me.askedTribunal = true;
    // Ritirare e rifare la richiesta non avvisa di nuovo.
    if (!g.tribunal.called && g.players.filter((p) => p.askedTribunal).length >= threshold(g, ctx.now)) {
      g.tribunal.called = true;
      tell(g, 'master', 'Vogliono il Tribunale', 'Le richieste bastano: puoi aprire la seduta.');
    }
  } else if (a.type === 'askIntel') {
    if (me.askedIntel) stop('Hai già chiesto l’intervento.');
    if (intelFreeAt(g, ctx.now)) stop('L’Intelligence è già intervenuta: tra una regola e l’altra passano 24 ore.');
    me.askedIntel = true;
    if (g.players.filter((p) => p.askedIntel).length >= quorum(g, ctx.now)) {
      addIntel(g, ctx);
    }
  } else if (a.type === 'askMaster') {
    if (me.role !== 'spia') stop('Solo la Spia può fare domande.');
    const text = clean(a.text, 500, 'la domanda');
    if (g.spy.some((x) => x.kind === 'question' && romeDay(x.at) === romeDay(ctx.now))) stop('Hai già fatto la domanda di oggi. Riprova domani.');
    g.spy.push({ id: ctx.id(), at: ctx.now, kind: 'question', text, answer: null });
    tell(g, 'master', 'La Spia ti ha scritto', 'C’è una domanda che aspetta risposta.');
  }
}

function addIntel(g: Game, ctx: Ctx, wanted?: IntelId) {
  const active = g.intel.filter((x) => x.until === null || x.until > ctx.now);
  if (active.length && intelFreeAt(g, ctx.now)) stop(`${INTEL[active[0].id].name} resta attiva per 24 ore. Per cambiarla prima, toglila.`);
  const others = (Object.keys(INTEL) as IntelId[]).filter((id) => !g.intel.some((x) => x.id === id));
  const used = g.intelUsed ?? g.intel.map((x) => x.id);
  // Prima escono tutte, poi si ricomincia.
  const unseen = others.filter((id) => !used.includes(id));
  const draw = unseen.length ? unseen : others;
  const id = wanted ?? draw[Math.floor(ctx.random() * draw.length)];
  if (!others.includes(id)) stop('Questa regola è già attiva o non esiste.');
  g.intel = [{ id, until: id === 'spettro' ? ctx.now + DAY : null }];
  g.intelAt = ctx.now;
  g.intelUsed = unseen.length ? [...used, id] : [id];
  for (const p of g.players) p.askedIntel = false;
  bulletin(g, ctx, { kind: 'intel', title: INTEL[id].name, text: INTEL[id].text });
  note(g, ctx, `Intelligence: ${INTEL[id].name}.`);
}

function shoot(g: Game, sheriff: Player, a: { target: string; place?: string; time?: number }, ctx: Ctx) {
  const target = find(g, a.target);
  // Le app non ancora aggiornate mandano solo il nome.
  const place = a.place === undefined ? '' : clean(a.place, 120, 'il luogo');
  const time = a.time === undefined ? ctx.now : whole(a.time, 0, ctx.now + 5 * MIN, 'ora dello sparo');
  if (target === sheriff) stop('Lo Sceriffo non può colpire sé stesso.');
  if (!target.alive) {
    const hidden = g.bulletins.find((b) => b.victim === target.id && b.kind === 'crime' && b.publishAt > ctx.now) ?? stop(`${target.name} è già un fantasma.`);
    // Era morto in segreto: si scopre ora, e il colpo resta in canna.
    hidden.publishAt = ctx.now;
    note(g, ctx, `${sheriff.name} mira a ${target.name}, ma qualcuno è arrivato prima. Il colpo resta in canna.`);
    return;
  }
  sheriff.abilityUsed = true;
  target.alive = false;
  if (target.role !== 'maniac') sheriff.canVote = false;
  bulletin(g, ctx, { kind: 'shot', title: `Lo Sceriffo ha colpito ${target.name}`, text: `Sotto la stella c’era ${sheriff.name}.`, victim: target.id, killer: sheriff.id, place, time, showPlace: !!place, showTime: true });
  note(g, ctx, `${sheriff.name} spara a ${target.name}${place && `, ${place}`}${target.role === 'maniac' ? '.' : ' e perde il diritto di voto.'}`);
}

function veto(g: Game, judge: Player, ctx: Ctx) {
  const last = g.tribunal.last!;
  const saved = find(g, last.condemned);
  judge.abilityUsed = true;
  saved.alive = true;
  last.vetoed = true;
  bulletin(g, ctx, { kind: 'verdict', title: `Il Giudice salva ${saved.name}`, text: 'La condanna è annullata.' });
  note(g, ctx, `Veto del Giudice: ${saved.name} torna in vita.`);
}

function asMaster(g: Game, a: MasterAction, ctx: Ctx) {
  const running = () => {
    if (g.status !== 'running') stop('La partita non è in corso.');
    if (g.pausedAt !== null) stop('La partita è in pausa.');
  };
  const checkName = (name: unknown, except?: string) => {
    const text = clean(name, 24, 'il nome').replace(/\s+/g, ' ');
    if (nameKey(text) === 'mastermind') stop('Questo nome è riservato.');
    if (g.players.some((p) => p.id !== except && nameKey(p.name) === nameKey(text))) stop(`C’è già un giocatore di nome ${text}.`);
    return text;
  };

  switch (a.type) {
    case 'addPlayers':
      if (!a.players?.length) stop('Scrivi almeno un nome.');
      for (const p of a.players) {
        if (g.players.length >= 40) stop('Al massimo 40 giocatori.');
        g.players.push({ id: p.id, name: checkName(p.name), codeHash: p.codeHash, role: null, alive: true, canVote: true, abilityUsed: false, reserve: 0, notes: '', askedTribunal: false, askedIntel: false, goodVotes: 0 });
      }
      return;
    case 'setCode':
      find(g, a.id).codeHash = a.codeHash;
      return;
    case 'removePlayer': {
      const gone = find(g, a.id);
      g.players = g.players.filter((p) => p !== gone);
      delete g.tribunal.votes[gone.id];
      g.reports = (g.reports ?? []).filter((r) => r.by !== gone.id && r.victim !== gone.id);
      if (g.chat?.messages.some((m) => m.to && (m.to === gone.id || (m.by === gone.id && m.to !== 'maniac')))) {
        g.chat.messages = g.chat.messages.filter((m) => !m.to || m.to === 'maniac' || (m.to !== gone.id && m.by !== gone.id));
        reloadChats(g);
      }
      note(g, ctx, `${gone.name} lascia la partita.`);
      return;
    }
    case 'editPlayer': {
      const p = find(g, a.id);
      const patch = a.patch ?? {};
      if (patch.name !== undefined) p.name = checkName(patch.name, p.id);
      if (patch.role !== undefined) {
        if (patch.role !== null && !ROLE_IDS.includes(patch.role)) stop('Ruolo non valido.');
        if (p.role !== patch.role) {
          reloadChats(g);
          // Un ruolo nuovo ha il suo potere intero.
          p.abilityUsed = false;
        }
        p.role = patch.role;
        g.matchId ??= ctx.id();
      }
      if (patch.reserve !== undefined) p.reserve = whole(patch.reserve, 0, 1000, 'voti di riserva');
      if (patch.canVote !== undefined) p.canVote = !!patch.canVote;
      if (patch.abilityUsed !== undefined) p.abilityUsed = !!patch.abilityUsed;
      if (patch.alive !== undefined && !!patch.alive !== p.alive) {
        p.alive = !!patch.alive;
        if (p.alive) {
          const waiting = g.bulletins.filter((b) => b.victim === p.id && b.kind === 'crime' && b.publishAt > clock(g, ctx.now));
          g.bulletins = g.bulletins.filter((b) => !waiting.includes(b));
          g.kills = Math.max(0, g.kills - waiting.length);
        }
        note(g, ctx, p.alive ? `${p.name} torna in vita.` : `${p.name} è fuori gioco.`);
      }
      return;
    }
    case 'assignRoles': {
      if (g.status !== 'setup') stop('I ruoli si assegnano prima di iniziare.');
      const deck = ROLE_IDS.flatMap((role) => Array<RoleId>(whole(a.counts?.[role] ?? 0, 0, 40, 'ruoli')).fill(role));
      if (deck.length !== g.players.length) stop(`Hai scelto ${deck.length} ruoli per ${g.players.length} giocatori.`);
      if (!a.counts.maniac) stop('Serve almeno un Maniac.');
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(ctx.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
      g.players.forEach((p, i) => (p.role = deck[i]));
      g.matchId = ctx.id();
      dealPowers(g, ctx);
      if (g.chat) g.chat.messages = g.chat.messages.filter((m) => m.to !== 'maniac');
      reloadChats(g);
      note(g, ctx, 'Ruoli assegnati.');
      return;
    }
    case 'start': {
      if (g.status !== 'setup') stop('La partita è già iniziata.');
      if (g.players.length < 3) stop('Servono almeno 3 giocatori.');
      if (g.players.some((p) => !p.role)) stop('Prima assegna un ruolo a tutti.');
      if (!g.players.some((p) => p.role === 'maniac')) stop('Serve almeno un Maniac.');
      const ms = duration(a.durationMs);
      if (!g.powers) dealPowers(g, ctx);
      g.status = 'running';
      g.endsAt = ms === null ? null : ctx.now + ms;
      g.startedAt = ctx.now;
      g.matchId ??= ctx.id();
      tell(g, 'players', 'Si comincia.', 'Il tuo fascicolo ti aspetta. Aprilo quando nessuno guarda.');
      note(g, ctx, 'La partita comincia.');
      return;
    }
    case 'pause':
      running();
      g.pausedAt = ctx.now;
      tell(g, 'players', 'Fermi tutti.', 'La partita è in pausa.');
      note(g, ctx, 'Partita in pausa.');
      return;
    case 'resume': {
      if (g.pausedAt === null) return stop('La partita non è in pausa.');
      const from = g.pausedAt;
      const late = ctx.now - from;
      g.pausedAt = null;
      if (g.endsAt !== null) g.endsAt += late;
      if (g.tribunal.endsAt !== null) g.tribunal.endsAt += late;
      if (g.lastKillAt !== null) g.lastKillAt += late;
      if (g.intelAt) g.intelAt += late;
      for (const b of g.bulletins) {
        if (b.publishAt > from) b.publishAt += late;
        if (b.due && b.due > from) b.due += late;
      }
      if (g.blackout && g.blackout.until > from) g.blackout.until += late;
      for (const x of g.intel) if (x.until !== null && x.until > from) x.until += late;
      tell(g, 'players', 'Si riprende.', 'La partita è di nuovo in corso.');
      note(g, ctx, 'La partita riprende.');
      return;
    }
    case 'setTimer': {
      if (g.status === 'setup') stop('La partita non è ancora iniziata.');
      const ms = duration(a.durationMs);
      if (g.status === 'ended') {
        g.status = 'running';
        g.winner = null;
        g.endedAt = null;
        g.matchId ??= ctx.id();
      }
      g.endsAt = ms === null ? null : clock(g, ctx.now) + ms;
      note(g, ctx, 'Durata della partita cambiata.');
      return;
    }
    case 'end':
      if (g.status !== 'running') stop('La partita non è in corso.');
      if (a.winner !== 'maniac' && a.winner !== 'superstiti') stop('Scegli chi vince.');
      finish(g, ctx, a.winner, clock(g, ctx.now));
      return;
    case 'reset': {
      if (typeof a.confirm !== 'string' || nameKey(a.confirm) !== nameKey(g.name)) stop('Il nome della partita non corrisponde.');
      const players = g.players.map((p) => ({ ...p, role: null, alive: true, canVote: true, abilityUsed: false, reserve: 0, notes: '', askedTribunal: false, askedIntel: false, goodVotes: 0, marks: {}, lastWords: null, alibis: [], seen: [] }));
      Object.assign(g, newGame(), { chat: { rev: (g.chat?.rev ?? 0) + 1, seq: g.chat?.seq ?? 0, messages: [] }, players, rules: g.rules, ops: g.ops });
      note(g, ctx, 'Partita azzerata.');
      return;
    }
    case 'setRules': {
      const r = a.rules ?? {};
      for (const key of ['missingIsInnocent', 'openVote', 'curfew', 'cooldown', 'chat', 'blackout'] as const) if (r[key] !== undefined) g.rules[key] = !!r[key];
      for (const key of ['curfewFrom', 'curfewTo'] as const) {
        if (r[key] === undefined) continue;
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(r[key]))) stop('Orario non valido.');
        g.rules[key] = r[key]!;
      }
      if (r.threshold !== undefined) g.rules.threshold = whole(r.threshold, 1, 40, 'soglia');
      return;
    }
    case 'crime': {
      running();
      const victim = find(g, a.victim);
      if (!victim.alive) stop(`${victim.name} è già un fantasma.`);
      const weapon = clean(a.weapon, 80, 'l’arma');
      const place = clean(a.place, 120, 'il luogo');
      const time = whole(a.time, 0, ctx.now + 5 * MIN, 'ora del delitto');
      const delay = whole(a.delayMin, 0, 24 * 60, 'ritardo');
      if (a.pollute && g.polluted) stop('L’Occultamento è già stato usato.');
      if (g.rules.cooldown && !hasIntel(g, 'marziale', ctx.now) && g.lastKillAt !== null && ctx.now < g.lastKillAt + DAY) stop('Devono passare 24 ore dal delitto precedente.');
      const killer = a.killer ? find(g, a.killer) : null;
      if (killer === victim) stop('La vittima non può essere chi ha colpito.');
      const report = a.report ? (g.reports ?? []).find((r) => r.id === a.report && r.status === 'waiting') ?? stop('Segnalazione non trovata.') : null;
      if (report) report.status = 'done';
      const star = victim.role === 'celebrita';
      victim.alive = false;
      g.kills++;
      g.lastKillAt = ctx.now;
      if (a.pollute) g.polluted = true;
      bulletin(g, ctx, {
        kind: 'crime',
        publishAt: star ? ctx.now : Math.max(ctx.now + delay * MIN, darkness(g, ctx.now)?.until ?? 0),
        due: star ? ctx.now : ctx.now + delay * MIN,
        title: `Hanno ucciso ${victim.name}`,
        victim: victim.id,
        killer: killer?.id ?? null,
        weapon,
        place,
        time,
        polluted: !!a.pollute,
        curfew: inCurfew(g.rules, time),
        // Il luogo resta segreto, a meno che un potere non lo riveli.
        showWeapon: true,
        showTime: true,
        showPlace: star || hasIntel(g, 'satellite', ctx.now),
      });
      tellSecret(g, victim.id);
      note(g, ctx, `Delitto: ${victim.name}, ${place}, ${weapon}${killer ? `, per mano di ${killer.name}` : ''}.`);
      return;
    }
    case 'refuseReport': {
      const report = (g.reports ?? []).find((r) => r.id === a.id && r.status === 'waiting') ?? stop('Segnalazione non trovata.');
      report.status = 'refused';
      tellSecret(g, report.by);
      return;
    }
    case 'shoot': {
      running();
      const sheriff = g.players.find((p) => canShoot(g, p) && (!a.by || p.id === a.by)) ?? stop('Nessuno Sceriffo vivo con il colpo in canna.');
      shoot(g, sheriff, a, ctx);
      return;
    }
    case 'publish':
      bulletin(g, ctx, { kind: 'text', title: clean(a.title, 80, 'il titolo'), text: clean(a.text, 2000, 'il testo') });
      return;
    case 'editBulletin': {
      const b = g.bulletins.find((x) => x.id === a.id) ?? stop('Bollettino non trovato.');
      const patch = a.patch ?? {};
      if (patch.title !== undefined) b.title = clean(patch.title, 80, 'il titolo');
      if (patch.text !== undefined) b.text = String(patch.text).trim().slice(0, 2000);
      if (patch.place !== undefined) b.place = clean(patch.place, 120, 'il luogo');
      if (patch.publishNow) b.publishAt = Math.min(b.publishAt, clock(g, ctx.now));
      return;
    }
    case 'removeBulletin':
      if (!g.bulletins.some((b) => b.id === a.id)) stop('Bollettino non trovato.');
      g.bulletins = g.bulletins.filter((b) => b.id !== a.id);
      return;
    case 'openTribunal':
      running();
      if (g.tribunal.open) stop('Il Tribunale è già aperto.');
      if (g.tribunal.last) g.tribunal.last.final = true;
      g.tribunal = { ...g.tribunal, open: true, openedAt: ctx.now, endsAt: ctx.now + whole(a.minutes, 1, 7 * 24 * 60, 'durata') * MIN, votes: {}, alibis: [], called: false };
      for (const p of g.players) p.askedTribunal = false;
      tell(g, 'players', 'Il Tribunale è aperto', 'Entra e vota: chi è il Maniac?');
      note(g, ctx, 'Il Tribunale si apre.');
      return;
    case 'closeTribunal':
      running();
      if (!g.tribunal.open) stop('Il Tribunale è già chiuso.');
      closeTribunal(g, ctx, ctx.now);
      return;
    case 'clearVotes':
      if (!g.tribunal.open) stop('Il Tribunale è chiuso.');
      for (const [id, b] of Object.entries(g.tribunal.votes)) {
        const voter = g.players.find((p) => p.id === id);
        if (voter) voter.reserve = Math.max(0, voter.reserve + (b.stored ? -1 : b.weight - 1));
      }
      g.tribunal.votes = {};
      note(g, ctx, 'Voti azzerati: si vota di nuovo.');
      return;
    case 'veto': {
      running();
      const last = g.tribunal.last;
      if (!last?.condemned || last.vetoed || last.final) return stop('Non c’è una condanna da annullare.');
      veto(g, g.players.find((p) => canVeto(g, p)) ?? stop('Il Giudice non può più usare il veto.'), ctx);
      return;
    }
    case 'endBlackout': {
      const dark = darkness(g, ctx.now) ?? stop('Non c’è un Blackout in corso.');
      const { until } = dark;
      const at = clock(g, ctx.now);
      dark.until = at;
      // I delitti fermi per il buio riprendono il loro orario.
      for (const b of g.bulletins) if (b.kind === 'crime' && b.publishAt === until) b.publishAt = Math.max(at, b.due ?? at);
      tell(g, 'players', 'Torna la luce', 'Il Blackout è finito prima del previsto.');
      note(g, ctx, 'Blackout interrotto dal Mastermind.');
      return;
    }
    case 'addIntel':
      running();
      addIntel(g, ctx, a.id);
      return;
    case 'removeIntel':
      g.intel = g.intel.filter((x) => x.id !== a.id);
      return;
    case 'answerSpy': {
      const q = g.spy.find((x) => x.id === a.id && x.kind === 'question') ?? stop('Domanda non trovata.');
      q.answer = clean(a.text, 1000, 'la risposta');
      for (const p of g.players) if (p.role === 'spia') tellSecret(g, p.id);
      return;
    }
    case 'hintSpy':
      if (!g.players.some((p) => p.role === 'spia')) stop('In questa partita non c’è la Spia.');
      g.spy.push({ id: ctx.id(), at: ctx.now, kind: 'hint', text: clean(a.text, 1000, 'l’indizio'), answer: null });
      for (const p of g.players) if (p.role === 'spia') tellSecret(g, p.id);
      return;
    case 'notify': {
      const text = clean(a.text, 160, 'il messaggio');
      const who = a.to === 'players' ? null : find(g, a.to);
      tell(g, who?.id ?? 'players', 'Il Mastermind', text);
      note(g, ctx, `Notifica a ${who?.name ?? 'tutti'}: ${text}`);
      return;
    }
    case 'removeChat': {
      const c = g.chat;
      if (!c?.messages.some((m) => m.seq === a.seq && mayRead(m))) return stop('Messaggio non trovato.');
      c.messages = c.messages.filter((m) => m.seq !== a.seq);
      c.rev++;
      return;
    }
    case 'blockWords': {
      const p = find(g, a.id);
      if (!p.lastWords) return stop('Non ha scritto ultime parole.');
      p.lastWords.blocked = !!a.blocked;
      return;
    }
    case 'log':
      note(g, ctx, clean(a.text, 500, 'la nota'));
      return;
    default:
      stop('Azione sconosciuta.');
  }
}
