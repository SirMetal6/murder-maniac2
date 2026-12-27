import { avatarOf, type Avatar } from './avatar.ts';
import { nameKey } from './engine.ts';
import { GHOST_POINTS, ghostRace, stats, story, type Stat, type StoryScene } from './film.ts';
import { FACTION, isManiac, knownRole } from './roles.ts';
import type { Faction, Game, Player, RoleId, Side } from './types.ts';

export const POINTS = { win: 3, alive: 1, kill: 1, vote: 1, hit: 2, ghosts: GHOST_POINTS };

export type Card = { name: string; role: RoleId; alive: boolean; won: boolean; kills: number; votes: number; hits: number; /** Ruoli indovinati da fantasma. */ guessed?: number; points: number; /** Manca nelle partite più vecchie. */ avatar?: Avatar };
export type Match = { id: string; start: number; end: number; winner: Side; crimes: number; players: Card[]; /** Il film. Manca nelle partite più vecchie e negli elenchi, dove peserebbe. */ story?: StoryScene[]; stats?: Stat[]; /** Scelti dal Mastermind nell'archivio. */ title?: string; hidden?: boolean; /** Negli elenchi: il film c'è. */ filmed?: boolean };
export type FilmCard = { id: string; end: number; winner: Side; crimes: number; players: number; title: string; hidden: boolean; /** Partita vecchia: del film resta solo il riassunto. */ short: boolean };
export type Film = { id: string; end: number; winner: Side; title: string; hidden: boolean; story: StoryScene[]; stats: Stat[]; people: Card[] };

/** Il riassunto di una partita conclusa. */
export const record = (g: Game): Match => ({ id: g.matchId!, start: g.startedAt!, end: g.endedAt!, winner: g.winner!, crimes: g.kills, players: cards(g), story: story(g), stats: stats(g) });

/** Chi ha giocato, con i punti: il primo è chi ne ha di più. */
export function cards(g: Game): Card[] {
  const race = ghostRace(g);
  const players = g.players.filter((p) => p.role).map((p) => {
    const won = FACTION[p.role!] === 'neutrale' ? !!g.jesters?.includes(p.id) : isManiac(p) === (g.winner === 'maniac');
    const ghost = race.find((x) => x.id === p.id);
    const kills = g.bulletins.filter((b) => b.kind === 'crime' && b.killer === p.id).length;
    const hits = g.bulletins.filter((b) => b.kind === 'shot' && b.killer === p.id && isManiac(g.players.find((x) => x.id === b.victim))).length;
    const points = (won ? POINTS.win : 0) + (p.alive ? POINTS.alive : 0) + kills * POINTS.kill + p.goodVotes * POINTS.vote + hits * POINTS.hit + (ghost?.points ?? 0);
    return { name: p.name, role: p.role!, alive: p.alive, won, kills, votes: p.goodVotes, hits, ...(ghost?.right ? { guessed: ghost.right } : {}), points, avatar: avatarOf(p) };
  });
  return players.sort((a, b) => b.points - a.points || a.name.localeCompare(b.name, 'it'));
}

/** Tutti i film, dal più recente. */
export const archive = (matches: Match[]): FilmCard[] =>
  matches.map((m) => ({ id: m.id, end: m.end, winner: m.winner, crimes: m.crimes, players: m.players.length, title: m.title ?? '', hidden: !!m.hidden, short: !m.filmed })).sort((a, b) => b.end - a.end);

/** Il film di una partita. Di quelle finite prima dell'archivio si racconta solo ciò che si sa. */
export function filmOf(m: Match): Film {
  const cast = m.players.map((c) => ({ ...c, side: FACTION[knownRole(c.role)] }));
  const side = (f: Faction) => cast.filter((c) => c.side === f).map((c) => c.name);
  const items = ([['Delitti', m.crimes], ['Ancora in vita', cast.filter((c) => c.alive).length]] as [string, number][]).filter(([, n]) => n > 0);
  const brief = (): StoryScene[] => [
    { kind: 'draw', at: m.start, count: cast.length, sides: { superstiti: side('superstiti').length, maniac: side('maniac').length, neutrale: side('neutrale').length } },
    { kind: 'cast', at: m.start, names: side('maniac') },
    ...(items.length ? [{ kind: 'numbers' as const, at: m.end, items }] : []),
    { kind: 'end', at: m.end, winner: m.winner, names: cast.filter((c) => c.won).map((c) => c.name) },
  ];
  const known: Stat[] = [{ label: 'Ancora in vita', value: `${cast.filter((c) => c.alive).length} su ${cast.length}` }, { label: 'Delitti', value: String(m.crimes) }];
  return { id: m.id, end: m.end, winner: m.winner, title: m.title ?? '', hidden: !!m.hidden, story: m.story ?? brief(), stats: m.stats ?? known, people: m.players.map((c) => ({ ...c, role: knownRole(c.role) })) };
}

export type Row = { position: number; name: string; points: number; matches: number; wins: number; survived: number; kills: number; votes: number; role: RoleId; avatar: Avatar };
export type Award = { title: string; text: string; name: string };
export type Ranking = { rows: Row[]; awards: Award[]; matches: Match[] };

/** Somma le partite. Chi gioca con lo stesso nome è la stessa persona; a pari punti contano le vittorie. L'avatar è quello di adesso per chi è in partita, altrimenti l'ultimo usato. */
export function ranking(matches: Match[], players: Pick<Player, 'id' | 'name' | 'avatar'>[] = []): Ranking {
  const looks = new Map(players.map((p) => [nameKey(p.name), avatarOf(p)]));
  const recent = matches.map((m) => ({ ...m, players: m.players.map((c) => ({ ...c, role: knownRole(c.role) })) })).sort((a, b) => b.end - a.end);
  const all = new Map<string, Omit<Row, 'position' | 'role' | 'avatar'> & { roles: Map<RoleId, number>; sides: Set<Faction> }>();
  for (const m of recent) {
    for (const c of m.players) {
      const key = nameKey(c.name);
      const r = all.get(key) ?? { name: c.name, points: 0, matches: 0, wins: 0, survived: 0, kills: 0, votes: 0, roles: new Map(), sides: new Set<Faction>() };
      if (c.avatar && !looks.has(key)) looks.set(key, c.avatar);
      r.points += c.points;
      r.matches++;
      r.wins += Number(c.won);
      r.survived += Number(c.alive);
      r.kills += c.kills;
      r.votes += c.votes;
      r.roles.set(c.role, (r.roles.get(c.role) ?? 0) + 1);
      if (c.won) r.sides.add(FACTION[c.role]);
      all.set(key, r);
    }
  }
  const list = [...all.values()].sort((a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name, 'it'));
  const rows: Row[] = [];
  list.forEach(({ roles, sides: _, ...r }, i) => {
    const before = rows[i - 1];
    const position = before && before.points === r.points && before.wins === r.wins ? before.position : i + 1;
    rows.push({ ...r, position, role: [...roles].sort((a, b) => b[1] - a[1])[0][0], avatar: looks.get(nameKey(r.name)) ?? avatarOf({ id: nameKey(r.name) }) });
  });

  // Un titolo va a una persona sola: con un pareggio in testa resta vacante.
  const best = (value: (r: (typeof list)[number]) => number) => {
    const top = Math.max(0, ...list.map(value));
    const who = list.filter((r) => value(r) === top);
    return top > 0 && who.length === 1 ? { name: who[0].name, n: top } : null;
  };
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const awards: Award[] = [];
  const add = (title: string, found: { name: string; n: number } | null, text: (n: number) => string) => found && awards.push({ title, name: found.name, text: text(found.n) });
  add('Mano fredda', best((r) => r.kills), (n) => count(n, 'delitto', 'delitti'));
  add('Fiuto infallibile', best((r) => r.votes), (n) => count(n, 'voto contro un Maniac', 'voti contro i Maniac'));
  add('Pelle dura', best((r) => r.survived), (n) => `In vita alla fine ${count(n, 'volta', 'volte')}`);
  add('Calamita per guai', best((r) => r.matches - r.survived), (n) => `Fantasma ${count(n, 'volta', 'volte')}`);
  add('Doppia faccia', best((r) => (r.sides.size >= 2 ? r.wins : 0)), (n) => `${count(n, 'vittoria', 'vittorie')} su più fronti`);
  return { rows, awards, matches: recent.filter((m) => !m.hidden).slice(0, 30) };
}
