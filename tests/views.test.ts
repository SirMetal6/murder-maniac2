import { beforeEach, expect, test } from 'vitest';
import { apply, newGame } from '../supabase/functions/_shared/engine.ts';
import type { Action, Game } from '../supabase/functions/_shared/types.ts';
import { masterView, playerView } from '../supabase/functions/_shared/views.ts';

const now = Date.UTC(2026, 11, 24, 12);
let g: Game, n = 0;
const act = (who: string, action: Action, at = now) => {
  g = apply(g, who === 'master' ? { kind: 'master' } : { kind: 'player', id: who }, action, { now: at, random: () => 0, id: () => `x${n++}` });
};
const roles = ['sceriffo', 'giudice', 'spia', 'celebrita', 'sindaco', 'superstite', 'maniac', 'maniac'] as const;

beforeEach(() => {
  g = newGame();
  act('master', { type: 'addPlayers', players: roles.map((_, i) => ({ id: `p${i}`, name: `Nome${i}`, codeHash: `segreto${i}` })) });
  roles.forEach((role, i) => act('master', { type: 'editPlayer', id: `p${i}`, patch: { role } }));
  act('master', { type: 'start', durationMs: null });
  act('p2', { type: 'askMaster', text: 'domanda-spia' });
  act('p4', { type: 'notes', text: 'appunti-sindaco' });
  act('master', { type: 'crime', victim: 'p5', weapon: 'arma-segreta', place: 'luogo-segreto', time: now - 1000, delayMin: 30, pollute: false });
  act('master', { type: 'openTribunal', minutes: 60 });
  act('p0', { type: 'vote', target: 'p6', use: 0 });
});

test('nessun giocatore riceve segreti altrui', () => {
  roles.forEach((role, i) => {
    const view = playerView(g, `p${i}`, now);
    const text = JSON.stringify(view);
    expect(text).not.toContain('segreto');
    expect(text).not.toContain('segreta');
    if (role !== 'spia') expect(text).not.toContain('domanda-spia');
    if (role !== 'sindaco') expect(text).not.toContain('appunti-sindaco');
    const { me, ...rest } = view;
    expect(JSON.stringify(rest)).not.toMatch(/sceriffo|giudice|celebrita|sindaco|"maniac"|"role"|kills|"votes"/);
    expect(me.mates.map((m) => m.name)).toEqual(role === 'maniac' ? [`Nome${i === 6 ? 7 : 6}`] : []);
  });
});

test('la vittima resta viva per gli altri fino al bollettino', () => {
  const seen = (id: string, at: number) => playerView(g, id, at);
  expect(seen('p0', now).players.find((x) => x.id === 'p5')!.alive).toBe(true);
  expect(seen('p6', now).players.find((x) => x.id === 'p5')!.alive).toBe(true);
  expect(seen('p5', now).me.alive).toBe(false);
  const later = now + 30 * 60_000;
  expect(seen('p0', later).players.find((x) => x.id === 'p5')!.alive).toBe(false);
  expect(JSON.stringify(seen('p0', later))).toContain('luogo-segreto');
  expect(JSON.stringify(seen('p0', later))).not.toContain('arma-segreta');
});

test('le prove inquinate nascondono il luogo per sempre', () => {
  act('master', { type: 'crime', victim: 'p1', weapon: 'a', place: 'cantina-nascosta', time: now, delayMin: 0, pollute: true });
  const text = JSON.stringify(playerView(g, 'p0', now));
  expect(text).toContain('Nome1');
  expect(text).not.toContain('cantina-nascosta');
});

test('voto segreto o palese: i fantasmi restano segreti', () => {
  act('master', { type: 'closeTribunal' });
  expect(playerView(g, 'p1', now).tribunal.last!.ballots).toBeNull();
  act('master', { type: 'setRules', rules: { openVote: true } });
  act('master', { type: 'addIntel', id: 'seduta' });
  act('master', { type: 'openTribunal', minutes: 60 });
  act('p5', { type: 'vote', target: 'p7', use: 0 });
  act('p0', { type: 'vote', target: 'p7', use: 0 });
  act('master', { type: 'closeTribunal' });
  const last = playerView(g, 'p1', now).tribunal.last!;
  expect(last.ballots!.map((b) => b.voter)).toEqual(['p0']);
  expect(last.tally).toEqual([{ target: 'p7', votes: 2 }]);
});

test('il Mastermind vede tutto, tranne codici e appunti', () => {
  const text = JSON.stringify(masterView(g, now));
  expect(text).toContain('luogo-segreto');
  expect(text).not.toContain('segreto0');
  expect(text).not.toContain('appunti-sindaco');
});
