import { beforeEach, expect, test } from 'vitest';
import { apply, MIN, newGame, settle } from '../supabase/functions/_shared/engine.ts';
import type { Action, Game, RoleId } from '../supabase/functions/_shared/types.ts';
import { chatSince, masterView, playerView } from '../supabase/functions/_shared/views.ts';

const T0 = Date.UTC(2026, 11, 24, 12);
const cast: Record<string, RoleId> = { ada: 'sceriffo', bruno: 'superstite', carla: 'celebrita', dino: 'maniac', elsa: 'maniac' };
let now = T0, n = 0, g: Game;
const act = (who: string, a: Action) => (g = apply(g, who === 'master' ? { kind: 'master' } : { kind: 'player', id: who }, a, { now, random: () => 0, id: () => `x${n++}` }));
const see = (who: string) => playerView(g, who, now);
const crime = (victim: string, delayMin = 30) => act('master', { type: 'crime', victim, weapon: 'Corda', place: 'Cantina', time: now, delayMin, pollute: false });
const say = (who: string, text: string) => act(who, { type: 'chat', text });

beforeEach(() => {
  now = T0;
  g = newGame();
  act('master', { type: 'addPlayers', players: Object.keys(cast).map((id) => ({ id, name: id, codeHash: 'h' })) });
  for (const [id, role] of Object.entries(cast)) act('master', { type: 'editPlayer', id, patch: { role } });
  act('master', { type: 'start', durationMs: null });
  g.outbox = [];
});

test('la chat è di tutti, Mastermind compreso; i fantasmi leggono soltanto', () => {
  say('ada', 'Ciao'); say('master', 'Buonasera');
  expect(see('dino').chat.messages.map((m) => [m.by, m.name, m.text])).toEqual([['ada', 'ada', 'Ciao'], ['master', 'Mastermind', 'Buonasera']]);
  expect(masterView(g, now).chat.messages).toHaveLength(2);
  crime('bruno');
  expect(() => say('bruno', 'È stato Dino!')).toThrow(/fantasmi/);
  expect(see('bruno').chat.messages).toHaveLength(2);
  act('master', { type: 'end', winner: 'maniac' });
  say('bruno', 'Era Dino!');
});

test('la chat avvisa quando riparte, non a ogni messaggio, e mai chi scrive', () => {
  say('ada', 'segretissimo'); say('dino', 'eccomi');
  expect(g.outbox.map((x) => x.to).sort()).toEqual(['bruno', 'carla', 'dino', 'elsa', 'master']);
  expect(JSON.stringify(g.outbox)).not.toContain('segretissimo');
});

test('la chat ha limiti: niente vuoti, raffiche o chat chiusa', () => {
  expect(() => say('ada', '   ')).toThrow();
  expect(() => say('ada', 'x'.repeat(501))).toThrow();
  for (let i = 0; i < 5; i++) say('ada', `m${i}`);
  expect(() => say('ada', 'ancora')).toThrow(/aspetta/i);
  now += MIN;
  act('master', { type: 'setRules', rules: { chat: false } });
  expect(() => say('ada', 'ancora')).toThrow(/chiuso/);
  say('master', 'Silenzio in aula');
  for (let i = 0; i < 260; i++) { now += MIN; say('master', `n${i}`); }
  expect(g.chat!.messages).toHaveLength(200);
});

test('al telefono arrivano solo i messaggi nuovi, tutti dopo una cancellazione', () => {
  say('ada', 'uno'); say('dino', 'due');
  const all = see('elsa').chat;
  expect(chatSince(all, { rev: all.rev, seq: 1 })).toMatchObject({ full: false, messages: [{ text: 'due' }] });
  expect(chatSince(all, undefined)).toMatchObject({ full: true });
  act('master', { type: 'removeChat', seq: 1 });
  expect(chatSince(see('elsa').chat, { rev: all.rev, seq: 2 })).toMatchObject({ full: true, messages: [{ text: 'due' }] });
  const { rev } = see('elsa').chat;
  act('master', { type: 'reset', confirm: g.name });
  expect(g.chat!.messages).toEqual([]);
  expect(g.chat!.rev).not.toBe(rev);
});

test('i segni sui sospetti sono solo di chi li mette', () => {
  act('ada', { type: 'mark', id: 'dino', value: 'sospetto' });
  act('ada', { type: 'mark', id: 'bruno', value: 'innocente' });
  act('ada', { type: 'mark', id: 'bruno', value: null });
  expect(see('ada').me.marks).toEqual({ dino: 'sospetto' });
  expect(JSON.stringify([see('dino'), masterView(g, now)])).not.toContain('sospetto');
  expect(() => act('ada', { type: 'mark', id: 'boh', value: 'sospetto' })).toThrow();
  expect(() => act('ada', { type: 'mark', id: 'dino', value: 'colpevole' as 'sospetto' })).toThrow();
});

test('le ultime parole escono con il bollettino, non prima, e il Mastermind può bloccarle', () => {
  act('bruno', { type: 'lastWords', text: 'addio-mondo' });
  crime('bruno');
  expect(() => act('bruno', { type: 'lastWords', text: 'è stato dino' })).toThrow();
  expect(JSON.stringify(see('ada'))).not.toContain('addio-mondo');
  now += 30 * MIN;
  expect(see('ada').bulletins[0].victim!.words).toBe('addio-mondo');
  act('master', { type: 'blockWords', id: 'bruno', blocked: true });
  expect(JSON.stringify(see('ada'))).not.toContain('addio-mondo');
});

test('riscrivere parole bloccate non le sblocca', () => {
  act('bruno', { type: 'lastWords', text: 'uno' });
  act('master', { type: 'blockWords', id: 'bruno', blocked: true });
  act('bruno', { type: 'lastWords', text: 'due' });
  expect(see('bruno').me.lastWords).toEqual({ text: 'due', blocked: true });
});

test('un alibi ha l’ora del server, resta privato e se ne mostra uno per seduta', () => {
  act('ada', { type: 'addAlibi', place: 'cucina-privata', with: ['bruno'] });
  now += MIN;
  act('ada', { type: 'addAlibi', place: 'terrazza', with: [] });
  const [second, first] = see('ada').me.alibis;
  expect(first).toMatchObject({ at: T0, place: 'cucina-privata', with: ['bruno'] });
  expect(JSON.stringify([see('dino'), masterView(g, now)])).not.toContain('cucina-privata');
  expect(() => act('ada', { type: 'showAlibi', id: first.id })).toThrow(/Tribunale/);
  act('master', { type: 'openTribunal', minutes: 60 });
  act('ada', { type: 'showAlibi', id: first.id });
  expect(see('dino').tribunal.alibis).toMatchObject([{ by: 'ada', place: 'cucina-privata', at: T0 }]);
  expect(() => act('ada', { type: 'showAlibi', id: second.id })).toThrow(/già/);
  act('ada', { type: 'removeAlibi', id: first.id });
  expect(see('dino').tribunal.alibis).toHaveLength(1);
  expect(() => act('ada', { type: 'addAlibi', place: 'x', with: ['boh'] })).toThrow();
});

test('il Blackout zittisce la città e trattiene i delitti', () => {
  crime('bruno', 15);
  g.outbox = [];
  expect(() => act('ada', { type: 'blackout' })).toThrow();
  act('dino', { type: 'blackout' });
  expect(g.outbox.map((x) => x.to)).toEqual(['players', 'master']);
  expect(JSON.stringify(g.outbox)).not.toMatch(/dino|Maniac/);
  expect(() => say('ada', 'chi è?')).toThrow(/blackout/i);
  expect(() => act('ada', { type: 'askTribunal' })).toThrow(/blackout/i);
  expect(() => act('ada', { type: 'askIntel' })).toThrow(/blackout/i);
  say('master', 'Calma');
  now += 20 * MIN;
  g = settle(g, now);
  expect(see('ada').bulletins).toEqual([]);
  expect(see('ada').blackout).toMatchObject({ until: T0 + 30 * MIN });
  now = T0 + 30 * MIN;
  expect(see('ada').bulletins).toHaveLength(1);
  expect(see('ada').blackout).toBeNull();
  say('ada', 'eccoci');
  expect(() => act('elsa', { type: 'blackout' })).toThrow(/già/);
});

test('nel Blackout la Celebrità fa comunque notizia, la pausa lo allunga e il Mastermind può vietarlo', () => {
  act('dino', { type: 'blackout' });
  crime('carla');
  expect(see('ada').bulletins).toHaveLength(1);
  act('master', { type: 'pause' });
  now += 10 * MIN;
  act('master', { type: 'resume' });
  expect(see('ada').blackout!.until).toBe(T0 + 40 * MIN);
  act('master', { type: 'reset', confirm: g.name });
  expect(g.blackout).toBeNull();
  act('master', { type: 'editPlayer', id: 'dino', patch: { role: 'maniac' } });
  act('master', { type: 'setRules', rules: { blackout: false } });
  expect(see('dino').me.canBlackout).toBe(false);
});

test('una partita salvata prima di queste novità continua a funzionare', () => {
  for (const key of ['chat', 'blackout'] as const) delete g[key];
  for (const p of g.players) { delete p.marks; delete p.alibis; delete p.lastWords; }
  expect(see('ada')).toMatchObject({ chat: { messages: [], open: true }, blackout: null, me: { marks: {}, alibis: [], lastWords: null } });
  expect(see('dino').me.canBlackout).toBe(true);
  say('ada', 'ciao'); act('ada', { type: 'mark', id: 'dino', value: 'dubbio' }); act('ada', { type: 'addAlibi', place: 'casa', with: [] }); act('dino', { type: 'blackout' });
  masterView(g, now);
});

test('ogni giocatore ha una linea privata con il Mastermind, sempre aperta e letta solo da loro', () => {
  const ask = (who: string, text: string, to = 'master') => act(who, { type: 'chat', text, to });
  ask('ada', 'Devo andare via prima');
  expect(g.outbox.map((x) => x.to)).toEqual(['master']);
  expect(JSON.stringify(g.outbox)).not.toMatch(/ada|via prima/);
  ask('master', 'Nessun problema', 'ada');
  expect(see('ada').chat.messages.map((m) => m.text)).toEqual(['Devo andare via prima', 'Nessun problema']);
  expect(masterView(g, now).chat.messages).toHaveLength(2);
  for (const other of ['bruno', 'dino']) expect(see(other).chat.messages).toEqual([]);
  // Le chat tra giocatori restano nascoste al Mastermind.
  ask('ada', 'psst', 'bruno');
  expect(masterView(g, now).chat.messages).toHaveLength(2);
  expect(() => ask('master', 'io', 'master')).toThrow();
  act('master', { type: 'setRules', rules: { chat: false } });
  crime('bruno');
  ask('bruno', 'Sono morto?');
  act('master', { type: 'pause' });
  ask('ada', 'Anche in pausa');
  expect(masterView(g, now).chat.messages).toHaveLength(4);
});

test('si reagisce con una sola emoji a scelta, mai con del testo', () => {
  act('master', { type: 'publish', title: 'Prova', text: 'Ciao' });
  const id = g.bulletins[0].id;
  for (const value of ['🎃', '❤️', '👍🏽', '👨‍👩‍👧', '🇮🇹', '🏴󠁧󠁢󠁳󠁣󠁴󠁿', '1️⃣']) { act('ada', { type: 'react', id, value }); expect(see('bruno').bulletins[0].reactions[value]).toBe(1); }
  act('bruno', { type: 'react', id, value: '1️⃣' });
  expect(see('bruno').bulletins[0]).toMatchObject({ mine: '1️⃣', reactions: { '1️⃣': 2, shock: 0 } });
  for (const value of ['', 'a', '7', '🎃🎃', '🎃a', '__proto__', 'Dino è il Maniac']) expect(() => act('ada', { type: 'react', id, value })).toThrow();
});
