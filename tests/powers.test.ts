import { beforeEach, expect, test } from 'vitest';
import { apply, MIN, newGame, powers } from '../supabase/functions/_shared/engine.ts';
import type { Action, Game, RoleId } from '../supabase/functions/_shared/types.ts';
import { masterView, playerView } from '../supabase/functions/_shared/views.ts';

const T0 = Date.UTC(2026, 11, 25, 12);
let now = T0, n = 0, g: Game;
const act = (who: string, a: Action) => (g = apply(g, who === 'master' ? { kind: 'master' } : { kind: 'player', id: who }, a, { now, random: () => 0, id: () => `x${n++}` }));
const see = (who: string) => playerView(g, who, now);
const texts = (who: string) => (who === 'master' ? masterView(g, now) : see(who)).chat.messages.map((m) => m.text);
const setup = (cast: Record<string, RoleId>) => {
  now = T0;
  g = newGame();
  act('master', { type: 'addPlayers', players: Object.keys(cast).map((id) => ({ id, name: id, codeHash: 'h' })) });
  for (const [id, role] of Object.entries(cast)) act('master', { type: 'editPlayer', id, patch: { role } });
  act('master', { type: 'start', durationMs: null });
  g.outbox = [];
};
const report = (who: string, pollute: boolean) => act(who, { type: 'reportCrime', victim: 'ada', weapon: 'Corda', place: 'Soffitta', time: now, pollute });
const crime = (victim: string, pollute = false) => act('master', { type: 'crime', victim, weapon: 'Corda', place: 'Soffitta', time: now, delayMin: 0, pollute });

beforeEach(() => setup({ ada: 'superstite', bruno: 'sceriffo', carla: 'celebrita', m1: 'maniac', m2: 'maniac', m3: 'maniac' }));

test('un Maniac da solo ha entrambi i poteri', () => {
  setup({ ada: 'superstite', bruno: 'sceriffo', solo: 'maniac' });
  expect(see('solo').me.powers).toEqual(['blackout', 'conceal']);
  act('solo', { type: 'blackout' });
  report('solo', true);
});

test('in tre i poteri si dividono e uno resta senza', () => {
  expect(['m1', 'm2', 'm3'].map((id) => see(id).me.powers)).toEqual([['blackout'], ['conceal'], []]);
  expect(see('m3').me.mates.map((m) => m.powers)).toEqual([['blackout'], ['conceal']]);
  expect(see('ada').me.powers).toEqual([]);
  expect(JSON.stringify(see('ada'))).not.toContain('"conceal"');
  expect(() => act('m2', { type: 'blackout' })).toThrow(/complice/);
  expect(() => report('m1', true)).toThrow(/complice/);
  expect(() => report('m3', true)).toThrow(/complice/);
  report('m2', true);
});

test('i poteri hanno sempre un padrone, anche se cambiano i ruoli o la partita è vecchia', () => {
  delete g.powers;
  expect(powers(g)).toEqual({ blackout: 'm1', conceal: 'm2' });
  g.powers = { blackout: 'm1', conceal: 'm1' };
  expect(powers(g)).toEqual({ blackout: 'm1', conceal: 'm2' });
  act('master', { type: 'editPlayer', id: 'm1', patch: { role: 'spia' } });
  const { blackout, conceal } = powers(g);
  expect(new Set([blackout, conceal])).toEqual(new Set(['m2', 'm3']));
});

test('il bollettino dice sempre arma e ora, il luogo solo con un potere', () => {
  crime('ada');
  expect(see('bruno').bulletins[0]).toMatchObject({ weapon: 'Corda', time: now, place: null });
  crime('carla');
  expect(see('bruno').bulletins.find((b) => b.victim?.id === 'carla')).toMatchObject({ weapon: 'Corda', place: 'Soffitta' });
  act('master', { type: 'addIntel', id: 'satellite' });
  crime('bruno');
  expect(see('ada').bulletins.find((b) => b.victim?.id === 'bruno')).toMatchObject({ place: 'Soffitta' });
});

test('l’occultamento batte ogni potere e non tradisce l’orario', () => {
  act('master', { type: 'setRules', rules: { curfew: true, curfewFrom: '00:00', curfewTo: '23:59' } });
  crime('carla', true);
  expect(see('bruno').bulletins[0]).toMatchObject({ weapon: null, time: null, place: null, curfew: false, polluted: true });
});

test('i messaggi privati li leggono solo in due', () => {
  act('ada', { type: 'chat', text: 'per-bruno', to: 'bruno' });
  expect(texts('bruno')).toEqual(['per-bruno']);
  expect(texts('ada')).toEqual(['per-bruno']);
  for (const who of ['carla', 'm1', 'master']) expect(texts(who)).toEqual([]);
  expect(g.outbox.map((x) => x.to)).toEqual(['bruno']);
  expect(JSON.stringify(g.outbox)).not.toMatch(/per-bruno|ada/);
  expect(() => act('ada', { type: 'chat', text: 'x', to: 'ada' })).toThrow();
  expect(() => act('ada', { type: 'chat', text: 'x', to: 'boh' })).toThrow();
  // Il Mastermind scrive a chi vuole, ma non legge né cancella ciò che si dicono i giocatori.
  act('master', { type: 'chat', text: 'per-ada', to: 'ada' });
  expect(texts('master')).toEqual(['per-ada']);
  expect(texts('bruno')).toEqual(['per-bruno']);
  expect(() => act('master', { type: 'removeChat', seq: 1 })).toThrow();
});

test('il canale dei Maniac è chiuso agli altri e resiste al Blackout', () => {
  act('m1', { type: 'chat', text: 'colpiamo', to: 'maniac' });
  expect(texts('m2')).toEqual(['colpiamo']);
  expect(texts('master')).toEqual(['colpiamo']);
  expect(texts('ada')).toEqual([]);
  expect(g.outbox.map((x) => x.to)).toEqual(['m2', 'm3']);
  expect(JSON.stringify(g.outbox)).not.toMatch(/Maniac|canale|chat/i);
  expect(() => act('ada', { type: 'chat', text: 'x', to: 'maniac' })).toThrow();
  act('m1', { type: 'blackout' });
  act('m2', { type: 'chat', text: 'buio', to: 'maniac' });
  expect(() => act('ada', { type: 'chat', text: 'x', to: 'bruno' })).toThrow(/blackout/i);
});

test('cambiando ruolo si perde il canale segreto, anche sul telefono', () => {
  act('m1', { type: 'chat', text: 'colpiamo', to: 'maniac' });
  const { rev } = see('m3').chat;
  act('master', { type: 'editPlayer', id: 'm3', patch: { role: 'spia' } });
  expect(texts('m3')).toEqual([]);
  expect(see('m3').chat.rev).not.toBe(rev);
});

test('non si scrive ai fantasmi, ma una morte segreta non si scopre così', () => {
  act('master', { type: 'crime', victim: 'ada', weapon: 'Corda', place: 'x', time: now, delayMin: 30, pollute: false });
  act('bruno', { type: 'chat', text: 'ci sei?', to: 'ada' });
  expect(() => act('ada', { type: 'chat', text: 'no', to: 'bruno' })).toThrow(/fantasmi/);
  now += 30 * MIN;
  expect(() => act('bruno', { type: 'chat', text: 'ehi', to: 'ada' })).toThrow(/fantasma/);
});

test('le richieste si ritirano, e il Mastermind non riceve un avviso ogni volta', () => {
  act('ada', { type: 'askTribunal' }); act('bruno', { type: 'askTribunal' });
  act('bruno', { type: 'withdrawTribunal' });
  expect(see('ada').tribunal.asked).toBe(1);
  expect(() => act('bruno', { type: 'withdrawTribunal' })).toThrow();
  act('bruno', { type: 'askTribunal' });
  expect(g.outbox.filter((x) => x.to === 'master')).toHaveLength(1);
  act('ada', { type: 'askIntel' }); act('ada', { type: 'withdrawIntel' });
  expect(see('ada').intel.asked).toBe(0);
  expect(see('ada').me.askedIntel).toBe(false);
});

test('le scene già viste seguono il giocatore su ogni telefono', () => {
  act('ada', { type: 'seen', ids: ['b1', 'b2', 'b1'] });
  act('master', { type: 'pause' });
  act('ada', { type: 'seen', ids: ['b3'] });
  expect(see('ada').me.seen).toEqual(['b1', 'b2', 'b3']);
  expect(see('bruno').me.seen).toEqual([]);
  expect(() => act('ada', { type: 'seen', ids: ['x'.repeat(200)] })).toThrow();
  act('master', { type: 'reset', confirm: g.name });
  expect(see('ada').me.seen).toEqual([]);
});

test('ogni morte ha un nome suo, così la sua scena si vede una volta', () => {
  expect(see('ada').me.deathId).toBeNull();
  crime('ada');
  const first = see('ada').me.deathId;
  act('master', { type: 'editPlayer', id: 'ada', patch: { alive: true } });
  crime('ada');
  expect(see('ada').me.deathId).not.toBe(first);
});
