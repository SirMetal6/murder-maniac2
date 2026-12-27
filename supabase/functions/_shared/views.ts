import { avatarOf } from './avatar.ts';
import { film, ghostRace, prizes, stats, story } from './film.ts';
import { cards } from './ranking.ts';
import { isManiac, ROLE_IDS } from './roles.ts';
import { articleAt, canBlackout, canReport, canShoot, canVeto, clock, darkness, hasIntel, intelFreeAt, isBlocked, isOpenVote, mayRead, pendingShot, powers, powersOf, quorum, readyAt, scareAt, seemsAlive, threshold } from './engine.ts';
import type { Bulletin, Game, Message, Player, Reaction, RoleId } from './types.ts';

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
  reactions: Record<Reaction, number>;
  /** La propria. */
  mine: Reaction | null;
};

const publish = (g: Game, me?: Player) => (b: Bulletin): PublicBulletin => ({
  id: b.id,
  kind: b.kind,
  at: b.publishAt,
  title: b.title,
  text: b.text,
  victim: g.players.filter((p) => p.id === b.victim).map((p) => ({ id: p.id, name: p.name, words: !p.alive && p.lastWords && !p.lastWords.blocked ? p.lastWords.text || null : null }))[0] ?? null,
  polluted: b.polluted,
  weapon: b.showWeapon && !b.polluted ? b.fake?.weapon ?? b.weapon : null,
  time: b.showTime && !b.polluted ? b.fake?.time ?? b.time : null,
  place: b.showPlace && !b.polluted ? b.place : null,
  // Con le prove occultate nemmeno questo deve suggerire l'ora.
  curfew: b.curfew && !b.polluted,
  reactions: { shock: 0, liar: 0, eyes: 0, ...Object.values(b.reactions ?? {}).reduce<Partial<Record<Reaction, number>>>((n, r) => ({ ...n, [r]: (n[r] ?? 0) + 1 }), {}) },
  mine: (me && b.reactions?.[me.id]) ?? null,
});

export type ChatView = { open: boolean; rev: number; full: boolean; messages: Message[] };
/** Solo ciò che il telefono non ha ancora; tutto, se nel frattempo qualcosa è stato cancellato. */
export const chatSince = (c: ChatView, known: unknown): ChatView => {
  const { rev, seq } = (known ?? {}) as { rev?: unknown; seq?: unknown };
  return rev === c.rev && typeof seq === 'number' ? { ...c, full: false, messages: c.messages.filter((m) => m.seq > seq) } : c;
};

const winners = (g: Game, role: RoleId) => g.players.filter((p) => p.role === role && g.jesters?.includes(p.id)).map((p) => p.name);
const base = (g: Game, now: number, me?: Player) => ({
  now,
  game: { id: g.matchId, name: g.name, status: g.status, winner: g.winner, pausedAt: g.pausedAt, endsAt: g.endsAt },
  bulletins: g.bulletins.filter((b) => b.publishAt <= clock(g, now)).map(publish(g, me)).sort((a, b) => b.at - a.at),
  blackout: darkness(g, now),
  chat: { open: g.rules.chat !== false, rev: g.chat?.rev ?? 0, full: true, messages: (g.chat?.messages ?? []).filter((m) => mayRead(m, me)).map((m) => {
    // Che un messaggio sia del Ventriloquo lo sa solo il Mastermind.
    const { fake: _fake, ...rest } = m;
    return me ? rest : m;
  }) } as ChatView,
  /** Quali ruoli ci sono e quanti: lo sanno tutti. */
  roles: ROLE_IDS.map((id) => ({ id, count: g.players.filter((p) => p.role === id).length })).filter((r) => r.count > 0),
  letters: (g.letters ?? []).filter((x) => !me || x.to === 'players' || x.to === me.id).reverse(),
  /** Il film, i premi e i ruoli escono solo a partita finita. */
  finale: g.status !== 'ended' ? null : { film: film(g), story: story(g), prizes: prizes(g), ghosts: ghostRace(g), stats: stats(g), cards: cards(g), cast: g.players.filter((p) => p.role).map((p) => ({ id: p.id, name: p.name, role: p.role as RoleId, alive: p.alive })), jesters: winners(g, 'giullare'), hunters: winners(g, 'cacciatore') },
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
    players: g.players.map((p) => ({ id: p.id, name: p.name, alive: seemsAlive(g, p, now), avatar: avatarOf(p) })),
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
      concealed: isManiac(me) && g.polluted,
      reserve: me.reserve,
      notes: me.notes,
      marks: me.marks ?? {},
      lastWords: me.lastWords ?? null,
      alibis: [...(me.alibis ?? [])].reverse(),
      canBlackout: canBlackout(g, me),
      canShoot: canShoot(g, me, now) && !pendingShot(g, me.id),
      canVeto: canVeto(g, me, now),
      askedTribunal: me.askedTribunal,
      askedIntel: me.askedIntel,
      vote: vote ? { target: vote.target, weight: vote.weight, stored: vote.stored } : null,
      mates: isManiac(me) ? g.players.filter((p) => isManiac(p) && p !== me).map((p) => ({ id: p.id, name: p.name, role: p.role as RoleId, alive: seemsAlive(g, p, now), powers: powersOf(g, p) })) : [],
      spy: me.role === 'spia' ? g.spy : [],
      canReport: canReport(g, me, now),
      /** Le proprie segnalazioni; i Maniac vedono anche quelle dei complici. */
      reports: (g.reports ?? []).filter((r) => r.by === me.id || (isManiac(me) && isManiac(g.players.find((p) => p.id === r.by)))),
      maniac: isManiac(me),
      avatar: avatarOf(me),
      /** Quando torna il potere; null se è pronto. */
      readyAt: readyAt(g, me, now),
      articleAt: articleAt(g, me, now),
      /** Chi ha appena bevuto dal Barista: lo sa solo lui. */
      drink: (g.effects ?? []).filter((x) => x.kind === 'drink' && x.by === me.id && x.until > clock(g, now)).map(({ target, until }) => ({ target, until }))[0] ?? null,
      watches: (g.effects ?? []).filter((x) => x.kind === 'watch' && x.by === me.id).map(({ id, target, at, until, moved }) => ({ id, target, at, until, moved: !!moved })).reverse(),
      defending: g.tribunal.defenses?.find((x) => x.by === me.id)?.target ?? null,
      prey: me.role === 'cacciatore' ? me.prey ?? null : null,
      canForge: me.role === 'falsario' && !isBlocked(g, me, now),
      blockedUntil: isBlocked(g, me, now) ? me.blockedUntil! : null,
      shield: (g.shields ?? []).filter((x) => x.by === me.id && x.until > clock(g, now)).map(({ target, until }) => ({ target, until }))[0] ?? null,
      findings: [...(me.findings ?? [])].reverse(),
      saved: me.saved ?? null,
      /** Spaventi ricevuti di recente: quelli vecchi non fanno più paura a nessuno. */
      scares: (me.scares ?? []).filter((x) => x.at > now - 12 * 3_600_000),
      canScare: isManiac(me) && me.alive && g.status === 'running' && g.rules.scares !== false,
      scareAt: scareAt(g, me, now),
      guesses: me.guesses ?? {},
      canGuess: !me.alive && g.status === 'running',
      jester: !!g.jesters?.includes(me.id),
    },
  };
}

export function masterView(g: Game, now: number, reachable: string[] = []) {
  const alive = g.players.filter((p) => p.alive);
  const maniacs = alive.filter(isManiac).length;
  const suggest = g.status !== 'running' ? null : maniacs === 0 ? ('superstiti' as const) : maniacs >= alive.length - maniacs ? ('maniac' as const) : null;
  return {
    kind: 'master' as const,
    ...base(g, now),
    players: g.players.map((p) => {
      const { codeHash: _code, notes: _notes, marks: _marks, alibis: _alibis, seen: _seen, findings: _findings, scares: _scares, guesses: _guesses, ...rest } = p;
      const shield = (g.shields ?? []).find((x) => x.target === p.id && x.until > clock(g, now));
      const drink = (g.effects ?? []).find((x) => x.kind === 'drink' && x.target === p.id && x.until > clock(g, now));
      return { ...rest, avatar: avatarOf(p), drink: drink ? { at: drink.at, until: drink.until } : null, shield: shield ? { at: shield.at, until: shield.until } : null, pending: !p.alive && seemsAlive(g, p, now) };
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
    /** L'ultima mossa che si può annullare. */
    undo: g.undo?.length ? { label: g.undo.at(-1)!.label, at: g.undo.at(-1)!.at } : null,
    /** Giocatori con almeno un telefono che riceve le notifiche. */
    reachable,
  };
}

export type PlayerView = ReturnType<typeof playerView>;
export type MasterView = ReturnType<typeof masterView>;
export type View = PlayerView | MasterView;
