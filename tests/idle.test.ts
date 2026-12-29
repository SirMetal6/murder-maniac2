import { expect, test } from 'vitest';
import { avatarOf } from '../supabase/functions/_shared/avatar.ts';
import { programme } from '../src/game/Idle';

const people = (n: number, dead = 0) => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, name: `P${i}`, alive: i >= dead, avatar: avatarOf({ id: `p${i}` }) }));
const run = (players: ReturnType<typeof people>, ghost = false, seed = 5) => Array.from({ length: 80 }, (_, t) => programme(t, seed, players, ghost));

test('si vedono tutte le scene, mai due uguali di fila', () => {
  const all = run(people(8, 2));
  expect(new Set(all.map((s) => s.act))).toEqual(new Set(['lurk', 'ghosts', 'eyes', 'suspects', 'kill', 'chalk', 'parade', 'peek', 'gossip', 'spotlight', 'photo']));
  all.slice(1).forEach((s, i) => expect(s.act).not.toBe(all[i].act));
});

test('con poche persone o senza morti regge lo stesso', () => {
  expect(run(people(2)).every((s) => !['spotlight', 'photo', 'ghosts'].includes(s.act))).toBe(true);
  expect(run(people(0))).toHaveLength(80);
  expect(programme(0, 1, people(4, 1), true).act).toBe('ghosts');
});
