import { beforeEach, expect, test } from 'vitest';
import { apply, newGame, settle } from '../supabase/functions/_shared/engine.ts';
import type { Action, Game, RoleId } from '../supabase/functions/_shared/types.ts';
import { masterView, playerView } from '../supabase/functions/_shared/views.ts';

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const cast: Record<string, RoleId> = { sce: 'sceriffo', giu: 'giudice', sup: 'superstite', bob: 'superstite', man: 'maniac' };
let now = 0, n = 0, g: Game;
const act = (who: string, action: Action) => {
  g = apply(g, who === 'master' ? { kind: 'master' } : { kind: 'player', id: who }, action, { now, random: () => 0, id: () => `x${n++}` });
};
const p = (id: string) => g.players.find((x) => x.id === id)!;
const me = (id: string) => playerView(g, id, now).me;
const crime = (victim: string, delayMin = 30) => act('master', { type: 'crime', victim, weapon: 'Corda', place: 'Soffitta', time: now, delayMin, pollute: false });
const condemn = (target: string) => {
  act('master', { type: 'openTribunal', minutes: 60 });
  act('sup', { type: 'vote', target, use: 0 });
  act('master', { type: 'closeTribunal' });
};

beforeEach(() => {
  now = Date.UTC(2026, 11, 24, 12);
  g = newGame();
  act('master', { type: 'addPlayers', players: Object.keys(cast).map((id) => ({ id, name: id, codeHash: 'h' })) });
  for (const [id, role] of Object.entries(cast)) act('master', { type: 'editPlayer', id, patch: { role } });
  act('master', { type: 'start', durationMs: 7 * DAY });
  g.outbox = [];
});

/** Lo Sceriffo spara e il Mastermind conferma. */
const fire = (target: string, more: { place?: string; time?: number } = {}) => {
  act('sce', { type: 'fire', target, ...more });
  act('master', { type: 'shoot', target, report: g.reports!.at(-1)!.id });
};

test('lo Sceriffo spara dal suo telefono, una volta sola', () => {
  expect(me('sce').canShoot).toBe(true);
  expect(me('sup').canShoot).toBe(false);
  for (const id of ['sup', 'man', 'giu']) expect(() => act(id, { type: 'fire', target: 'bob' })).toThrow();
  expect(() => act('sce', { type: 'fire', target: 'sce' })).toThrow();
  act('sce', { type: 'fire', target: 'bob' });
  // Finché il Mastermind non conferma, nessuno muore e il nome dello Sceriffo resta segreto.
  expect(p('bob').alive).toBe(true);
  expect(g.bulletins).toHaveLength(0);
  expect(me('sce').canShoot).toBe(false);
  expect(() => act('sce', { type: 'fire', target: 'man' })).toThrow(/aspetta/);
  const [asked] = g.reports!;
  expect(() => act('master', { type: 'crime', victim: 'bob', weapon: 'x', place: 'y', time: now, delayMin: 0, pollute: false, report: asked.id })).toThrow(/Segnalazione/);
  act('master', { type: 'refuseReport', id: asked.id });
  expect(me('sce').canShoot).toBe(true);
  fire('bob');
  expect(p('bob').alive).toBe(false);
  expect(p('sce')).toMatchObject({ abilityUsed: true, canVote: false });
  expect(g.bulletins.at(-1)).toMatchObject({ kind: 'shot', victim: 'bob', killer: 'sce', announced: true });
  expect(g.outbox.map((x) => x.to)).toEqual(expect.arrayContaining(['players', 'master']));
  expect(me('sce').canShoot).toBe(false);
  expect(() => act('sce', { type: 'fire', target: 'man' })).toThrow();
});

test('lo sparo dice a tutti luogo, data e ora', () => {
  const time = now - 20 * MIN;
  fire('man', { place: 'Terrazza', time });
  expect(playerView(g, 'sup', now).bulletins[0]).toMatchObject({ kind: 'shot', place: 'Terrazza', time });
  act('master', { type: 'editPlayer', id: 'sce', patch: { abilityUsed: false } });
  expect(() => act('master', { type: 'shoot', target: 'bob', place: ' ', time })).toThrow(/luogo/);
  expect(() => act('master', { type: 'shoot', target: 'bob', place: 'Orto', time: now + HOUR })).toThrow();
  expect(p('bob').alive).toBe(true);
});

test('uno Sceriffo morto non spara, e in pausa nemmeno', () => {
  act('master', { type: 'pause' });
  expect(() => act('sce', { type: 'fire', target: 'man' })).toThrow(/pausa/);
  act('master', { type: 'resume' });
  crime('sce');
  expect(me('sce').canShoot).toBe(false);
  expect(() => act('sce', { type: 'fire', target: 'man' })).toThrow();
});

test('sparare a chi è già morto in segreto non spreca il colpo: esce il bollettino', () => {
  crime('bob');
  fire('bob');
  expect(p('sce')).toMatchObject({ abilityUsed: false, canVote: true });
  expect(playerView(g, 'sup', now).bulletins[0]).toMatchObject({ kind: 'crime' });
  expect(() => act('sce', { type: 'fire', target: 'bob' })).toThrow(/fantasma/);
});

test('chi diventa Sceriffo ha il colpo, anche se prima aveva usato un altro potere', () => {
  act('master', { type: 'editPlayer', id: 'giu', patch: { abilityUsed: true } });
  act('master', { type: 'editPlayer', id: 'giu', patch: { role: 'sceriffo' } });
  expect(p('giu').abilityUsed).toBe(false);
});

test('con due Sceriffi il Mastermind sceglie chi spara', () => {
  act('master', { type: 'editPlayer', id: 'sup', patch: { role: 'sceriffo' } });
  act('master', { type: 'shoot', target: 'man', by: 'sup' });
  expect(p('sup').abilityUsed).toBe(true);
  expect(p('sce').abilityUsed).toBe(false);
  act('master', { type: 'shoot', target: 'bob' });
  expect(p('sce').abilityUsed).toBe(true);
});

test('il Giudice salva dal suo telefono, anche sé stesso', () => {
  expect(me('giu').canVeto).toBe(false);
  condemn('giu');
  expect(p('giu').alive).toBe(false);
  expect(me('giu').canVeto).toBe(true);
  expect(me('sup').canVeto).toBe(false);
  expect(() => act('sup', { type: 'useVeto' })).toThrow();
  act('giu', { type: 'useVeto' });
  expect(p('giu')).toMatchObject({ alive: true, abilityUsed: true });
  condemn('bob');
  expect(me('giu').canVeto).toBe(false);
  expect(() => act('giu', { type: 'useVeto' })).toThrow();
});

test('il veto scade quando si apre un’altra seduta', () => {
  condemn('bob');
  act('master', { type: 'openTribunal', minutes: 60 });
  expect(me('giu').canVeto).toBe(false);
  expect(() => act('giu', { type: 'useVeto' })).toThrow();
});

test('il Mastermind riaccende la luce prima, e il Blackout resta usato', () => {
  expect(() => act('master', { type: 'endBlackout' })).toThrow();
  act('man', { type: 'blackout' });
  crime('bob', 0);
  crime('sup', 15);
  expect(playerView(g, 'giu', now).bulletins).toHaveLength(0);
  expect(() => act('man', { type: 'endBlackout' })).toThrow();
  now += 5 * MIN;
  g.outbox = [];
  act('master', { type: 'endBlackout' });
  expect(playerView(g, 'giu', now).blackout).toBeNull();
  expect(playerView(g, 'giu', now).bulletins.map((b) => b.victim?.id)).toEqual(['bob']);
  // L'altro delitto aspetta solo il suo ritardo.
  expect(g.bulletins.find((b) => b.victim === 'sup')!.publishAt).toBe(now + 10 * MIN);
  expect(g.outbox.some((x) => x.to === 'players' && /luce/.test(x.title))).toBe(true);
  act('giu', { type: 'askTribunal' });
  expect(() => act('man', { type: 'blackout' })).toThrow();
});

const everyone = () => { for (const id of ['sup', 'bob', 'giu']) act(id, { type: 'askIntel' }); };

test('l’Intelligence: una regola alla volta, e 24 ore prima della prossima', () => {
  everyone();
  expect(g.intel).toHaveLength(1);
  const [first] = g.intel;
  expect(playerView(g, 'sup', now).intel).toMatchObject({ asked: 0, nextAt: now + DAY });
  now += DAY - 1;
  expect(() => act('sup', { type: 'askIntel' })).toThrow(/24 ore/);
  now += 1;
  expect(playerView(g, 'sup', now).intel).toMatchObject({ nextAt: null, active: [first] });
  everyone();
  expect(g.intel).toHaveLength(1);
  expect(g.intel[0].id).not.toBe(first.id);
});

test('il Mastermind cambia regola prima solo se toglie quella attiva', () => {
  act('master', { type: 'addIntel', id: 'palese' });
  expect(() => act('master', { type: 'addIntel', id: 'assedio' })).toThrow(/24 ore/);
  act('master', { type: 'removeIntel', id: 'palese' });
  expect(() => act('sup', { type: 'askIntel' })).toThrow(/24 ore/);
  act('master', { type: 'addIntel', id: 'assedio' });
  expect(g.intel.map((x) => x.id)).toEqual(['assedio']);
  now += DAY;
  expect(() => act('master', { type: 'addIntel', id: 'assedio' })).toThrow();
  act('master', { type: 'addIntel', id: 'seduta' });
  expect(g.intel.map((x) => x.id)).toEqual(['seduta']);
});

test('la pausa ferma anche l’attesa dell’Intelligence', () => {
  act('master', { type: 'addIntel', id: 'spettro' });
  act('master', { type: 'pause' });
  now += 3 * HOUR;
  act('master', { type: 'resume' });
  expect(masterView(g, now).intel).toMatchObject({ nextAt: now + DAY, active: [{ id: 'spettro', until: now + DAY }] });
});

test('le regole escono tutte prima di ripetersi', () => {
  const out = [];
  for (let i = 0; i < 7; i++) {
    act('master', { type: 'addIntel' });
    out.push(g.intel[0].id);
    now += DAY;
  }
  expect(new Set(out.slice(0, 6)).size).toBe(6);
  expect(out[6]).not.toBe(out[5]);
});

test('una partita già in corso con più regole tiene solo l’ultima, con le sue 24 ore', () => {
  act('master', { type: 'addIntel', id: 'palese' });
  g.intel = [{ id: 'marziale', until: null }, { id: 'palese', until: null }];
  delete g.intelAt;
  delete g.intelUsed;
  const at = now;
  now += HOUR;
  g = settle(g, now);
  expect(g.intel.map((x) => x.id)).toEqual(['palese']);
  expect(playerView(g, 'sup', now).intel.nextAt).toBe(at + DAY);
  expect(settle(g, now)).toBe(g);
});

test('il colpo confermato vale anche se intanto lo Sceriffo è morto', () => {
  act('sce', { type: 'fire', target: 'man', place: 'Orto', time: now });
  crime('sce');
  act('master', { type: 'shoot', target: 'man', report: g.reports![0].id });
  expect(p('man').alive).toBe(false);
  expect(() => act('master', { type: 'shoot', target: 'man', report: g.reports![0].id })).toThrow(/Segnalazione/);
});
