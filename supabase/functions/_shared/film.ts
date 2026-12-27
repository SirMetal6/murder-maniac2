import { INTEL } from './intel.ts';
import { FACTION, isManiac } from './roles.ts';
import type { Bulletin, Faction, Fake, Game, IntelId, Player, RoleId, Side } from './types.ts';

export type FilmScene = { id: string; kind: 'crime' | 'shot' | 'verdict'; at: number; victim: string; role: RoleId | null; by: string | null; weapon: string | null; place: string | null; polluted: boolean; vetoed: boolean; /** Cosa diceva il bollettino, se era opera del Falsario. */ fake: Fake | null };
export type Prize = { id: 'bugiardo' | 'primo' | 'detective'; title: string; names: string[]; text: string };

/** Il Giudice l'ha salvato, anche se poi è morto in un altro modo. */
const spared = (g: Game, b: Bulletin, p: Player) => g.bulletins.slice(g.bulletins.indexOf(b) + 1).find((x) => x.kind === 'verdict')?.title === `Il Giudice salva ${p.name}`;

/** Tutti i delitti in ordine, con i colpevoli: solo a partita finita. */
export function film(g: Game): FilmScene[] {
  return g.bulletins
    .filter((b) => b.victim && (b.kind === 'crime' || b.kind === 'shot' || b.kind === 'verdict'))
    .map((b): FilmScene => {
      const victim = g.players.find((p) => p.id === b.victim);
      return {
        id: b.id, kind: b.kind as FilmScene['kind'], at: b.time ?? b.publishAt, victim: victim?.name ?? 'Un giocatore uscito', role: victim?.role ?? null,
        by: g.players.find((p) => p.id === b.killer)?.name ?? null, weapon: b.weapon || null, place: b.place || null, polluted: b.polluted,
        vetoed: b.kind === 'verdict' && !!victim && (victim.alive || spared(g, b, victim)), fake: b.fake ?? null,
      };
    })
    .sort((a, b) => a.at - b.at);
}

/** Dal primo al terzo fantasma che indovina più ruoli; poi un punto a chi ne ha preso almeno uno. */
export const GHOST_POINTS = [4, 3, 2];
export type GhostRow = { id: string; name: string; right: number; guessed: number; points: number };
const diedAt = (g: Game, p: Player) => {
  const last = g.bulletins.filter((b) => b.victim === p.id).at(-1);
  return p.diedAt ?? last?.time ?? last?.publishAt ?? 0;
};
/** La gara dei fantasmi: chi azzecca più ruoli sta davanti, e in parità chi è morto per ultimo. */
export const ghostRace = (g: Game): GhostRow[] =>
  g.players.filter((p) => p.role && !p.alive)
    .map((p) => {
      const list = Object.entries(p.guesses ?? {});
      return { p, guessed: list.length, right: list.filter(([id, role]) => g.players.find((x) => x.id === id)?.role === role).length };
    })
    .sort((a, b) => b.right - a.right || diedAt(g, b.p) - diedAt(g, a.p) || a.p.name.localeCompare(b.p.name, 'it'))
    .map(({ p, right, guessed }, i) => ({ id: p.id, name: p.name, right, guessed, points: right ? GHOST_POINTS[i] ?? 1 : 0 }));

const hitsOf = (g: Game, p: Player) => g.bulletins.filter((b) => b.kind === 'shot' && b.killer === p.id && isManiac(g.players.find((x) => x.id === b.victim))).length;

export function prizes(g: Game): Prize[] {
  const out: Prize[] = [];
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  // Vince il primo criterio che separa; se restano pari, il premio è di tutti loro.
  const top = (list: Player[], ...scores: ((p: Player) => number)[]) => scores.reduce((left, f) => {
    const best = Math.max(...left.map(f));
    return left.filter((p) => f(p) === best);
  }, list);
  const kills = (p: Player) => g.bulletins.filter((b) => b.kind === 'crime' && b.killer === p.id).length;
  const liars = g.players.filter(isManiac);
  if (liars.length) {
    const best = top(liars, (p) => Number(p.alive), (p) => -(p.against ?? 0), kills);
    out.push({ id: 'bugiardo', title: 'Miglior bugiardo', names: best.map((p) => p.name), text: `Solo ${count(best[0].against ?? 0, 'voto contro', 'voti contro')}, e ${best[0].alive ? 'in vita fino alla fine' : 'una faccia da innocente'}.`.replace('Solo 0 voti contro', 'Nessun voto contro') });
  }
  const [first] = film(g).filter((s) => !s.vetoed);
  if (first) out.push({ id: 'primo', title: 'Primo a morire', names: [first.victim], text: 'Qualcuno doveva pur cominciare.' });
  const good = g.players.filter((p) => p.role && !isManiac(p));
  const score = (p: Player) => p.goodVotes + hitsOf(g, p) * 2;
  const found = good.length ? top(good, score) : [];
  if (found.length && score(found[0]) > 0) out.push({ id: 'detective', title: 'Detective', names: found.map((p) => p.name), text: 'Ha puntato il dito sui veri Maniac più di chiunque altro.'.replace('Ha', found.length > 1 ? 'Hanno' : 'Ha') });
  return out;
}

/** Il film completo: dal sorteggio al vincitore, in ordine. Solo a partita finita. */
export type StoryScene =
  | { kind: 'draw'; at: number; count: number; sides: Record<Faction, number> }
  | { kind: 'cast'; at: number; names: string[] }
  | (Omit<FilmScene, 'kind'> & { kind: 'crime' | 'shot' | 'verdict'; /** Chi è uscito di scena era un Maniac. */ maniac: boolean })
  | { kind: 'acquit'; at: number }
  | { kind: 'saved'; at: number; victim: string; by: 'medico' | 'barista' }
  | { kind: 'intel'; at: number; id: IntelId }
  | { kind: 'blackout'; at: number; by: string | null }
  | { kind: 'best'; at: number; title: string; text: string; names: string[] }
  | { kind: 'numbers'; at: number; items: [string, number][] }
  | { kind: 'end'; at: number; winner: Side; names: string[] };

export function story(g: Game): StoryScene[] {
  const end = g.endedAt ?? Math.max(0, ...g.bulletins.map((b) => b.publishAt));
  const start = Math.min(g.startedAt ?? end, end);
  const cast = g.players.filter((p) => p.role);
  const names = (list: Player[]) => list.map((p) => p.name);
  const side = (f: Faction) => cast.filter((p) => FACTION[p.role!] === f);
  const deaths = film(g);
  const middle: StoryScene[] = deaths.map((s) => ({ ...s, maniac: !!s.role && FACTION[s.role] === 'maniac' }));
  for (const b of g.bulletins) {
    if (b.kind === 'verdict' && !b.victim && b.title === 'Nessuna condanna') middle.push({ kind: 'acquit', at: b.publishAt });
    const id = b.kind === 'intel' && (Object.keys(INTEL) as IntelId[]).find((k) => INTEL[k].name === b.title);
    if (id) middle.push({ kind: 'intel', at: b.publishAt, id });
  }
  for (const p of g.players) if (p.saved) middle.push({ kind: 'saved', at: p.saved.at, victim: p.name, by: p.saved.by });
  if (g.blackout) middle.push({ kind: 'blackout', at: g.blackout.at, by: g.players.find((p) => p.id === g.powers?.blackout)?.name ?? null });
  middle.sort((a, b) => a.at - b.at);

  // I premi sono già i primi momenti da ricordare; chi è morto per primo si è appena visto.
  const best: StoryScene[] = prizes(g).filter((p) => p.id !== 'primo').map((p) => ({ kind: 'best', at: end, title: p.title, text: p.text.replace(/\.$/, ''), names: p.names }));
  const kills = (p: Player) => g.bulletins.filter((b) => b.kind === 'crime' && b.killer === p.id).length;
  const deadliest = Math.max(0, ...cast.map(kills));
  if (deadliest > 1) best.push({ kind: 'best', at: end, title: 'La mano più pesante', text: `${deadliest} delitti`, names: names(cast.filter((p) => kills(p) === deadliest)) });
  const accused = Math.max(0, ...cast.filter((p) => !isManiac(p)).map((p) => p.against ?? 0));
  if (accused > 1) best.push({ kind: 'best', at: end, title: 'Il capro espiatorio', text: `${accused} voti contro, e non c’entrava niente`, names: names(cast.filter((p) => !isManiac(p) && p.against === accused)) });
  // La calma più lunga fra due morti: sotto le due ore non fa notizia.
  const gaps = deaths.slice(1).map((s, i) => s.at - deaths[i].at);
  const calm = Math.floor(Math.max(0, ...gaps) / 3_600_000);
  if (calm >= 2) best.push({ kind: 'best', at: end, title: 'La grande attesa', text: `${calm} ore senza un morto`, names: [] });

  const items = ([['Delitti', g.kills], ['Condanne', deaths.filter((s) => s.kind === 'verdict' && !s.vetoed).length], ['Messaggi in chat', g.chat?.messages.filter((m) => m.to !== 'master' && m.by !== 'master').length ?? 0], ['Ancora in vita', cast.filter((p) => p.alive).length]] as [string, number][]).filter(([, n]) => n > 0);
  return [
    { kind: 'draw', at: start, count: cast.length, sides: { superstiti: side('superstiti').length, maniac: side('maniac').length, neutrale: side('neutrale').length } },
    { kind: 'cast', at: start, names: names(side('maniac')) },
    ...middle,
    ...best,
    ...(items.length ? [{ kind: 'numbers' as const, at: end, items }] : []),
    { kind: 'end', at: end, winner: g.winner ?? 'superstiti', names: names(cast.filter((p) => (FACTION[p.role!] === 'neutrale' ? !!g.jesters?.includes(p.id) : isManiac(p) === (g.winner === 'maniac')))) },
  ];
}
