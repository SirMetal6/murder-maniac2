import { canBlackout, canReport, canShoot, canVeto, clock, darkness, hasIntel, intelFreeAt, isOpenVote, mayRead, powers, powersOf, quorum, seemsAlive, threshold } from './engine.ts';
import type { Bulletin, Game, Message, Player } from './types.ts';

export type PublicBulletin = {
  id: string;
  kind: Bulletin['kind'];
  at: number;
  title: string;
  text: string;
  /** Chi non c'è più: accende la scena sui telefoni degli altri. */
  victim: { id: string; name: string; words: string | null } | null;
  polluted: boolean;
  weapon: string | null;
  time: number | null;
  place: string | null;
  curfew: boolean;
};

const publish = (g: Game) => (b: Bulletin): PublicBulletin => ({
  id: b.id,
  kind: b.kind,
  at: b.publishAt,
  title: b.title,
  text: b.text,
  victim: g.players.filter((p) => p.id === b.victim).map((p) => ({ id: p.id, name: p.name, words: !p.alive && p.lastWords && !p.lastWords.blocked ? p.lastWords.text || null : null }))[0] ?? null,
  polluted: b.polluted,
  weapon: b.showWeapon && !b.polluted ? b.weapon : null,
  time: b.showTime && !b.polluted ? b.time : null,
  place: b.showPlace && !b.polluted ? b.place : null,
  // Con le prove occultate nemmeno questo deve suggerire l'ora.
  curfew: b.curfew && !b.polluted,
});

export type ChatView = { open: boolean; rev: number; full: boolean; messages: Message[] };
/** Solo ciò che il telefono non ha ancora; tutto, se nel frattempo qualcosa è stato cancellato. */
export const chatSince = (c: ChatView, known: unknown): ChatView => {
  const { rev, seq } = (known ?? {}) as { rev?: unknown; seq?: unknown };
  return rev === c.rev && typeof seq === 'number' ? { ...c, full: false, messages: c.messages.filter((m) => m.seq > seq) } : c;
};

const base = (g: Game, now: number, me?: Player) => ({
  now,
  game: { id: g.matchId, name: g.name, status: g.status, winner: g.winner, pausedAt: g.pausedAt, endsAt: g.endsAt },
  bulletins: g.bulletins.filter((b) => b.publishAt <= clock(g, now)).map(publish(g)).sort((a, b) => b.at - a.at),
  blackout: darkness(g, now),
  chat: { open: g.rules.chat !== false, rev: g.chat?.rev ?? 0, full: true, messages: (g.chat?.messages ?? []).filter((m) => mayRead(m, me)) } as ChatView,
  intel: {
    asked: g.players.filter((p) => p.askedIntel).length,
    needed: quorum(g, now),
    /** Quando si può chiedere un'altra regola; null se si può già. */
    nextAt: intelFreeAt(g, now),
    active: g.intel.filter((x) => x.until === null || x.until > clock(g, now)),
  },
});

/** Tutto ciò che un giocatore può sapere, e niente di più. */
export function playerView(g: Game, id: string, now: number) {
  const me = g.players.find((p) => p.id === id)!;
  const vote = g.tribunal.votes[id];
  const { last } = g.tribunal;
  return {
    kind: 'player' as const,
    ...base(g, now, me),
    players: g.players.map((p) => ({ id: p.id, name: p.name, alive: seemsAlive(g, p, now) })),
    tribunal: {
      open: g.tribunal.open,
      openedAt: g.tribunal.openedAt ?? null,
      endsAt: g.tribunal.endsAt,
      alibis: g.tribunal.alibis ?? [],
      asked: g.players.filter((p) => p.askedTribunal).length,
      needed: threshold(g, now),
      cast: Object.keys(g.tribunal.votes).length,
      openVote: isOpenVote(g, now),
      last: last && { at: last.at, condemned: last.condemned, tally: last.tally, ballots: last.ballots, vetoed: last.vetoed },
    },
    me: {
      id: me.id,
      name: me.name,
      role: me.role,
      alive: me.alive,
      /** Come è finita: decide quale scena mostrare. */
      death: me.alive ? null : (g.bulletins.filter((b) => b.victim === me.id).pop()?.kind ?? null),
      /** Una scena per ogni morte, anche se il Giudice ti salva e poi muori di nuovo. */
      deathId: me.alive ? null : `death-${g.bulletins.filter((b) => b.victim === me.id).pop()?.id ?? 'other'}`,
      seen: me.seen ?? [],
      canVote: me.canVote && (me.alive || hasIntel(g, 'seduta', now)),
      abilityUsed: me.abilityUsed,
      powers: powersOf(g, me),
      concealed: me.role === 'maniac' && g.polluted,
      reserve: me.reserve,
      notes: me.notes,
      marks: me.marks ?? {},
      lastWords: me.lastWords ?? null,
      alibis: [...(me.alibis ?? [])].reverse(),
      canBlackout: canBlackout(g, me),
      canShoot: canShoot(g, me),
      canVeto: canVeto(g, me),
      askedTribunal: me.askedTribunal,
      askedIntel: me.askedIntel,
      vote: vote ? { target: vote.target, weight: vote.weight, stored: vote.stored } : null,
      mates: me.role === 'maniac' ? g.players.filter((p) => p.role === 'maniac' && p !== me).map((p) => ({ id: p.id, name: p.name, alive: seemsAlive(g, p, now), powers: powersOf(g, p) })) : [],
      spy: me.role === 'spia' ? g.spy : [],
      canReport: canReport(g, me, now),
      /** Le proprie segnalazioni; i Maniac vedono anche quelle dei complici. */
      reports: (g.reports ?? []).filter((r) => r.by === me.id || (me.role === 'maniac' && g.players.find((p) => p.id === r.by)?.role === 'maniac')),
    },
  };
}

export function masterView(g: Game, now: number, reachable: string[] = []) {
  const alive = g.players.filter((p) => p.alive);
  const maniacs = alive.filter((p) => p.role === 'maniac').length;
  const suggest = g.status !== 'running' ? null : maniacs === 0 ? ('superstiti' as const) : maniacs >= alive.length - maniacs ? ('maniac' as const) : null;
  return {
    kind: 'master' as const,
    ...base(g, now),
    players: g.players.map((p) => {
      const { codeHash: _code, notes: _notes, marks: _marks, alibis: _alibis, seen: _seen, ...rest } = p;
      return { ...rest, pending: !p.alive && seemsAlive(g, p, now) };
    }),
    allBulletins: [...g.bulletins].sort((a, b) => b.publishAt - a.publishAt),
    rules: g.rules,
    kills: g.kills,
    lastKillAt: g.lastKillAt,
    polluted: g.polluted,
    powers: powers(g),
    tribunal: { ...g.tribunal, asked: g.players.filter((p) => p.askedTribunal).length, needed: threshold(g, now) },
    spy: g.spy,
    reports: g.reports ?? [],
    log: [...g.log].reverse(),
    suggest,
    /** Giocatori con almeno un telefono che riceve le notifiche. */
    reachable,
  };
}

export type PlayerView = ReturnType<typeof playerView>;
export type MasterView = ReturnType<typeof masterView>;
export type View = PlayerView | MasterView;
