import { expect, test } from 'vitest';
import type { PlayerView } from '../supabase/functions/_shared/views.ts';
import { mood } from '../src/game/Stage';

const make = (more: { game?: object; me?: object; open?: boolean; blackout?: object }) => ({ game: { status: 'running', winner: null, ...more.game }, me: { alive: true, canVote: true, vote: null, ...more.me }, tribunal: { open: !!more.open, openVote: false }, blackout: more.blackout ?? null }) as unknown as PlayerView;

test('in cima c’è la cosa più urgente', () => {
  const id = (v: PlayerView, unopened = false) => mood(v, 100, unopened).id;
  expect(id(make({}))).toBe('calm');
  expect(id(make({}), true)).toBe('role');
  expect(id(make({ game: { status: 'setup' } }))).toBe('setup');
  expect(id(make({ game: { status: 'setup' } }), true)).toBe('role');
  expect(id(make({ open: true }), true)).toBe('court');
  expect(id(make({ open: true, me: { vote: { target: null } } }))).toBe('calm');
  expect(id(make({ blackout: { until: 200 } }), true)).toBe('dark');
  expect(id(make({ me: { alive: false, canVote: false } }))).toBe('ghost');
  expect(id(make({ game: { status: 'ended', winner: 'maniac' } }), true)).toBe('lost');
});

test('la schermata non cambia con il ruolo', () => {
  for (const unopened of [true, false]) expect(new Set(['maniac', 'spia', 'giullare', 'sabotatore'].map((role) => JSON.stringify(mood(make({ me: { role } }), 100, unopened)))).size).toBe(1);
});
