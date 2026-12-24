import { expect, test } from 'vitest';
import { apply, HOUR, MIN, newGame, settle } from '../supabase/functions/_shared/engine.ts';
import { ranking, record, type Match } from '../supabase/functions/_shared/ranking.ts';
import type { Action, Game, RoleId } from '../supabase/functions/_shared/types.ts';
import { playerView } from '../supabase/functions/_shared/views.ts';

const T0 = Date.UTC(2026, 11, 24, 12);
const roles: Record<string, RoleId> = { ada: 'sceriffo', bruno: 'superstite', carla: 'spia', dino: 'maniac', elsa: 'maniac' };
let now = T0, n = 0, g: Game;
const ctx = () => ({ now, random: () => 0.5, id: () => `x${n++}` });
const master = (a: Action) => (g = apply(g, { kind: 'master' }, a, ctx()));
const by = (id: string, a: Action) => (g = apply(g, { kind: 'player', id }, a, ctx()));
const inbox = () => g.outbox.splice(0);
const start = () => {
  now = T0;
  g = newGame();
  master({ type: 'addPlayers', players: Object.keys(roles).map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1), codeHash: '-' })) });
  for (const [id, role] of Object.entries(roles)) master({ type: 'editPlayer', id, patch: { role } });
  master({ type: 'start', durationMs: 48 * HOUR });
};
const crime = (victim: string, killer: string | null, delayMin = 30) => master({ type: 'crime', victim, weapon: 'Cucchiaio', place: 'Cantina', time: now, delayMin, pollute: false, killer });

test('il delitto avvisa subito solo la vittima, gli altri quando esce il bollettino, una volta', () => {
  start();
  expect(inbox()).toEqual([expect.objectContaining({ to: 'players', title: 'Si comincia.' })]);
  crime('bruno', 'dino');
  const first = inbox();
  expect(first.map((x) => x.to)).toEqual(['bruno']);
  expect(JSON.stringify(first)).not.toMatch(/ucciso|Cantina|Bruno/);
  now += 30 * MIN;
  g = settle(g, now);
  expect(inbox()).toEqual([{ to: 'players', title: 'Hanno ucciso Bruno', body: 'La città ha un abitante in meno. Apri l’app.' }]);
  expect(settle(g, now)).toBe(g);
});

test('le notifiche non svelano ruoli, luoghi nascosti o la Spia', () => {
  start();
  by('carla', { type: 'askMaster', text: 'Chi era in giardino?' });
  expect(inbox().slice(1).map((x) => x.to)).toEqual(['master']);
  master({ type: 'hintSpy', text: 'Guarda Dino' });
  crime('bruno', 'dino');
  const [spy, victim] = inbox();
  expect({ ...spy, to: '' }).toEqual({ ...victim, to: '' });
  start();
  inbox();
  master({ type: 'crime', victim: 'bruno', weapon: 'x', place: 'Cantina', time: now, delayMin: 0, pollute: true });
  expect(JSON.stringify(inbox())).not.toContain('Cantina');
});

test('in pausa niente notifiche dei bollettini; alla fine ne parte una sola', () => {
  start();
  crime('bruno', 'dino');
  master({ type: 'pause' });
  inbox();
  now += 5 * HOUR;
  expect(settle(g, now)).toBe(g);
  master({ type: 'resume' });
  expect(inbox().map((x) => x.title)).toEqual(['Si riprende.']);
  master({ type: 'end', winner: 'maniac' });
  expect(inbox().map((x) => x.title)).toEqual(['Vincono i Maniac']);
});

test('il Mastermind scrive a tutti o a una persona', () => {
  start();
  inbox();
  master({ type: 'notify', to: 'players', text: 'Tutti in salotto' });
  master({ type: 'notify', to: 'ada', text: 'Vieni da me' });
  expect(inbox().map((x) => [x.to, x.body])).toEqual([['players', 'Tutti in salotto'], ['ada', 'Vieni da me']]);
  expect(() => master({ type: 'notify', to: 'boh', text: 'x' })).toThrow();
});

test('il riassunto assegna i punti e nessun giocatore vede chi ha colpito', () => {
  start();
  crime('bruno', 'dino', 0);
  expect(playerView(g, 'bruno', now).me.death).toBe('crime');
  expect(JSON.stringify(playerView(g, 'ada', now))).not.toContain('killer');
  master({ type: 'openTribunal', minutes: 60 });
  by('ada', { type: 'vote', target: 'dino', use: 0 });
  by('carla', { type: 'vote', target: 'dino', use: 0 });
  by('elsa', { type: 'vote', target: 'dino', use: 0 });
  master({ type: 'closeTribunal' });
  master({ type: 'shoot', target: 'elsa' });
  master({ type: 'end', winner: 'superstiti' });
  const points = Object.fromEntries(record(g).players.map((p) => [p.name, p.points]));
  // Ada: vittoria 3, in vita 1, voto 1, colpo 2. I Maniac non prendono punti tradendosi.
  expect(points).toEqual({ Ada: 7, Carla: 5, Bruno: 3, Dino: 1, Elsa: 0 });
  expect(() => crime('ada', 'ada')).toThrow();
});

const match = (id: string, end: number, cards: [string, RoleId, number, boolean, boolean, number?][]): Match => ({
  id, start: 0, end, winner: 'superstiti', crimes: 0,
  players: cards.map(([name, role, points, won, alive, kills = 0]) => ({ name, role, points, won, alive, kills, votes: 0, hits: 0 })),
});

test('la classifica somma le partite, unisce i nomi e gestisce i pareggi', () => {
  const r = ranking([
    match('a', 1, [['ada', 'spia', 4, true, true], ['Bruno', 'maniac', 2, false, false, 2], ['Carla', 'spia', 4, true, true]]),
    match('b', 2, [['Ada ', 'maniac', 5, true, true, 1], ['Bruno', 'maniac', 0, false, false], ['Dino', 'spia', 4, true, true]]),
  ]);
  expect(r.rows.map((x) => [x.position, x.name.trim(), x.points, x.matches, x.wins])).toEqual([[1, 'Ada', 9, 2, 2], [2, 'Carla', 4, 1, 1], [2, 'Dino', 4, 1, 1], [4, 'Bruno', 2, 2, 0]]);
  expect(r.rows[3].role).toBe('maniac');
  expect(r.matches.map((m) => m.id)).toEqual(['b', 'a']);
  expect(Object.fromEntries(r.awards.map((a) => [a.title, a.name.trim()]))).toEqual({ 'Mano fredda': 'Bruno', 'Pelle dura': 'Ada', 'Calamita per guai': 'Bruno', 'Doppia faccia': 'Ada' });
  expect(ranking([])).toEqual({ rows: [], awards: [], matches: [] });
});
