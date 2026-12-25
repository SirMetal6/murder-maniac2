import type { Game } from './types.ts';

/** Un cambiamento della partita: basta per tornare indietro senza toccare ciò che altri hanno fatto nel frattempo. */
export type Change = { path: (string | number)[]; from?: unknown; to?: unknown; added?: string; removed?: { at: number; item: unknown } };
type Bag = Record<string, unknown>;

/** Chat, registro e contatori non si riavvolgono. "announced" eviterebbe notifiche doppie. */
const SKIP = new Set(['outbox', 'ops', 'undo', 'log', 'chat', 'announced', 'seen']);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const isBag = (x: unknown): x is Bag => !!x && typeof x === 'object' && !Array.isArray(x);
const isList = (x: unknown): x is { id: string }[] => Array.isArray(x) && x.every((i) => isBag(i) && typeof i.id === 'string');

export function changes(a: unknown, b: unknown, path: (string | number)[] = []): Change[] {
  if (same(a, b)) return [];
  if (isBag(a) && isBag(b)) return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => !SKIP.has(k)).flatMap((k) => changes(a[k], b[k], [...path, k]));
  if (isList(a) && isList(b) && a.length + b.length > 0) {
    return [
      ...a.flatMap((x, at) => {
        const y = b.find((i) => i.id === x.id);
        return y ? changes(x, y, [...path, `#${x.id}`]) : [{ path, removed: { at, item: x } }];
      }),
      ...b.filter((y) => !a.some((x) => x.id === y.id)).map((y) => ({ path, added: y.id })),
    ];
  }
  return [{ path, from: a, to: b }];
}

const step = (o: unknown, k: string | number): unknown => (Array.isArray(o) && typeof k === 'string' && k[0] === '#' ? o.find((x) => x.id === k.slice(1)) : (o as Bag | undefined)?.[k]);

/** Riporta indietro i cambiamenti; falso, senza toccare nulla, se nel frattempo la stessa cosa è cambiata di nuovo. */
export function revert(g: Game, list: Change[]): boolean {
  const at = (path: (string | number)[]) => path.reduce<unknown>(step, g);
  const sets = list.filter((c) => !c.added && !c.removed);
  for (const c of sets) {
    const owner = at(c.path.slice(0, -1));
    // Ciò che ha un proprietario sparito non conta più.
    if (owner && !same(step(owner, c.path.at(-1)!), c.to)) return false;
  }
  for (const c of sets) {
    const owner = at(c.path.slice(0, -1)) as Bag | undefined;
    if (!owner) continue;
    const key = c.path.at(-1)!;
    if (c.from === undefined) delete owner[key];
    else owner[key] = structuredClone(c.from);
  }
  for (const c of list) {
    const items = at(c.path) as { id: string }[];
    if (c.added) {
      const i = items.findIndex((x) => x.id === c.added);
      if (i >= 0) items.splice(i, 1);
    }
    if (c.removed && !items.some((x) => x.id === (c.removed!.item as { id: string }).id)) items.splice(c.removed.at, 0, structuredClone(c.removed.item) as { id: string });
  }
  return true;
}
