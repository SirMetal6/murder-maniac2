import { isManiac } from './roles.ts';
import type { Fake, Game, Player, RoleId } from './types.ts';

export type FilmScene = { id: string; kind: 'crime' | 'shot' | 'verdict'; at: number; victim: string; role: RoleId | null; by: string | null; weapon: string | null; place: string | null; polluted: boolean; vetoed: boolean; /** Cosa diceva il bollettino, se era opera del Falsario. */ fake: Fake | null };
export type Prize = { id: 'bugiardo' | 'primo' | 'detective'; title: string; names: string[]; text: string };

/** Tutti i delitti in ordine, con i colpevoli: solo a partita finita. */
export function film(g: Game): FilmScene[] {
  return g.bulletins
    .filter((b) => b.victim && (b.kind === 'crime' || b.kind === 'shot' || b.kind === 'verdict'))
    .map((b): FilmScene => {
      const victim = g.players.find((p) => p.id === b.victim);
      return {
        id: b.id, kind: b.kind as FilmScene['kind'], at: b.time ?? b.publishAt, victim: victim?.name ?? 'Un giocatore uscito', role: victim?.role ?? null,
        by: g.players.find((p) => p.id === b.killer)?.name ?? null, weapon: b.weapon || null, place: b.place || null, polluted: b.polluted,
        vetoed: b.kind === 'verdict' && !!victim?.alive, fake: b.fake ?? null,
      };
    })
    .sort((a, b) => a.at - b.at);
}

/** Il fantasma ha puntato sul Maniac giusto. Riconoscere chi ti ha ucciso non vale. */
export const wonBet = (g: Game, p: Player) => !!p.bet && !isManiac(p) && isManiac(g.players.find((x) => x.id === p.bet)) && !g.bulletins.some((b) => b.victim === p.id && b.killer === p.bet);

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
  const score = (p: Player) => p.goodVotes + hitsOf(g, p) * 2 + Number(wonBet(g, p));
  const found = good.length ? top(good, score) : [];
  if (found.length && score(found[0]) > 0) out.push({ id: 'detective', title: 'Detective', names: found.map((p) => p.name), text: 'Ha puntato il dito sui veri Maniac più di chiunque altro.'.replace('Ha', found.length > 1 ? 'Hanno' : 'Ha') });
  return out;
}
