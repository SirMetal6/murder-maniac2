import { beforeEach, describe, expect, test } from 'vitest';
import { apply, newGame, suggestRoles } from '../supabase/functions/_shared/engine.ts';
import { record } from '../supabase/functions/_shared/ranking.ts';
import type { Action, Game, RoleId } from '../supabase/functions/_shared/types.ts';
import { masterView, playerView } from '../supabase/functions/_shared/views.ts';

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const cast: Record<string, RoleId> = { sce: 'sceriffo', giu: 'giudice', spi: 'spia', sin: 'sindaco', med: 'medico', bec: 'becchino', gio: 'giornalista', sen: 'sensitiva', gat: 'gatto', sup: 'superstite', man: 'maniac', ven: 'ventriloquo', sab: 'sabotatore', giul: 'giullare' };
let g: Game, now: number, n = 0;
const act = (who: string, action: Action) => {
  g = apply(g, who === 'master' ? { kind: 'master' } : { kind: 'player', id: who }, action, { now, random: () => 0, id: () => `x${n++}` });
};
const p = (id: string) => g.players.find((x) => x.id === id)!;
const view = (id: string) => playerView(g, id, now);
const crime = (victim: string, more = {}) => act('master', { type: 'crime', victim, weapon: 'Rossetto', place: 'Cantina', time: now, delayMin: 0, pollute: false, ...more });
const condemn = (target: string) => {
  act('master', { type: 'openTribunal', minutes: 15 });
  act('sin', { type: 'vote', target, use: 0 });
  act('master', { type: 'closeTribunal' });
};

beforeEach(() => {
  now = Date.UTC(2026, 11, 24, 12);
  g = newGame();
  act('master', { type: 'addPlayers', players: Object.keys(cast).map((id) => ({ id, name: id.toUpperCase(), codeHash: 'h' })) });
  for (const [id, role] of Object.entries(cast)) act('master', { type: 'editPlayer', id, patch: { role } });
  act('master', { type: 'start', durationMs: 7 * DAY });
});

describe('Superstiti nuovi', () => {
  test('il Medico salva una persona per 12 ore, una volta al giorno', () => {
    act('med', { type: 'protect', target: 'sup' });
    crime('sup');
    expect(p('sup').alive).toBe(true);
    expect(g.kills).toBe(0);
    expect(view('sup').me.saved?.by).toBe('medico');
    expect(view('sce').bulletins[0].title).toBe('Qualcuno respira ancora');
    expect(JSON.stringify(view('sce').bulletins)).not.toContain('SUP');
    // La protezione vale per un colpo solo.
    crime('sup');
    expect(p('sup').alive).toBe(false);
    expect(() => act('med', { type: 'protect', target: 'sce' })).toThrow(/24 ore/);
    now += DAY;
    act('med', { type: 'protect', target: 'sce' });
    now += 13 * HOUR;
    crime('sce');
    expect(p('sce').alive).toBe(false);
  });
  test('nello stesso minuto vince la protezione, e il Mastermind lo sa prima', () => {
    now += 40_000;
    act('med', { type: 'protect', target: 'gat' });
    const shield = masterView(g, now).players.find((x) => x.id === 'gat')!.shield!;
    expect(shield).toEqual({ at: now, until: now + 12 * HOUR });
    now += 5_000;
    crime('gat', { time: now - 45_000 }); // il modulo conosce solo i minuti
    expect(view('gat').me.saved?.by).toBe('medico');
    expect(p('gat').abilityUsed).toBe(false);
    expect(masterView(g, now).players.find((x) => x.id === 'gat')!.shield).toBeNull();
  });
  test('un delitto avvenuto prima della protezione riesce', () => {
    now += HOUR;
    act('med', { type: 'protect', target: 'sup' });
    crime('sup', { time: now - 30 * MIN });
    expect(p('sup').alive).toBe(false);
  });
  test('il Becchino scopre il ruolo di un morto annunciato, non di uno segreto', () => {
    crime('sup', { delayMin: 30 });
    expect(() => act('bec', { type: 'exhume', target: 'sup' })).toThrow(/in vita/);
    now += 31 * MIN;
    act('bec', { type: 'exhume', target: 'sup' });
    expect(view('bec').me.findings[0]).toMatchObject({ kind: 'role', who: 'sup', role: 'superstite' });
    expect(view('sen').me.findings).toEqual([]);
  });
  test('la Sensitiva sa se due persone stanno dalla stessa parte', () => {
    act('sen', { type: 'sense', target: 'man', other: 'ven' });
    expect(view('sen').me.findings[0]).toMatchObject({ kind: 'pair', same: true });
    now += DAY;
    act('sen', { type: 'sense', target: 'man', other: 'giul' });
    expect(view('sen').me.findings[0]).toMatchObject({ same: false });
    expect(() => act('sen', { type: 'sense', target: 'man', other: 'giul' })).toThrow();
  });
  test('il Giornalista pubblica un articolo senza firma, una volta', () => {
    act('gio', { type: 'article', text: 'Ho visto SUP in giardino.' });
    expect(JSON.stringify(view('sup').bulletins)).not.toContain('GIO');
    expect(view('sup').bulletins[0].text).toContain('giardino');
    expect(() => act('gio', { type: 'article', text: 'Ancora' })).toThrow(/già usato/);
  });
  test('il Miracolato sopravvive al primo agguato', () => {
    crime('gat');
    expect(p('gat').alive).toBe(true);
    crime('gat');
    expect(p('gat').alive).toBe(false);
  });
});

describe('Special Maniac', () => {
  test('stanno con i Maniac: complici, canale, conteggio', () => {
    expect(view('man').me.mates.map((m) => m.role)).toEqual(['ventriloquo', 'sabotatore']);
    act('ven', { type: 'chat', text: 'piano', to: 'maniac' });
    expect(view('sab').chat.messages).toHaveLength(1);
    expect(view('giul').chat.messages).toHaveLength(0);
    expect(view('man').me.powers).toEqual(['blackout', 'conceal']);
    expect(view('ven').me.powers).toEqual([]);
    act('master', { type: 'editPlayer', id: 'man', patch: { alive: false } });
    expect(masterView(g, now).suggest).toBe(null);
  });
  test('la voce del Ventriloquo inganna tutti tranne il Mastermind', () => {
    act('ven', { type: 'mimic', target: 'sup', text: 'Confesso.' });
    for (const id of Object.keys(cast)) {
      expect(view(id).chat.messages[0]).toMatchObject({ by: 'sup', name: 'SUP' });
      expect(JSON.stringify(view(id).chat)).not.toContain('fake');
    }
    expect(masterView(g, now).chat.messages[0].fake).toBe('ven');
  });
  test('il Sabotatore spegne un potere per 24 ore', () => {
    act('sab', { type: 'sabotage', target: 'sce' });
    expect(view('sce').me.canShoot).toBe(false);
    expect(() => act('sce', { type: 'fire', target: 'man', place: 'x', time: now })).toThrow(/sabotato/);
    expect(() => act('sab', { type: 'sabotage', target: 'man' })).toThrow();
    now += DAY + 1;
    expect(view('sce').me.canShoot).toBe(true);
  });
});

test('il Giullare vince se lo condannano, e la partita continua', () => {
  condemn('giul');
  expect(view('giul').me.jester).toBe(true);
  expect(view('sup').me.jester).toBe(false);
  expect(g.status).toBe('running');
  act('master', { type: 'end', winner: 'superstiti' });
  const card = (name: string) => record(g).players.find((x) => x.name === name)!;
  expect(card('GIUL').won).toBe(true);
  expect(card('MAN').won).toBe(false);
  expect(view('sup').finale!.jesters).toEqual(['GIUL']);
});
test('il veto toglie la vittoria al Giullare', () => {
  condemn('giul');
  act('giu', { type: 'useVeto' });
  expect(view('giul').me.jester).toBe(false);
});

describe('Spaventi', () => {
  test('solo la vittima li riceve, senza il nome di chi li manda', () => {
    act('man', { type: 'scare', target: 'sup', kind: 'porta' });
    expect(view('sup').me.scares).toHaveLength(1);
    expect(view('sce').me.scares).toHaveLength(0);
    expect(JSON.stringify(view('sup').me.scares)).not.toMatch(/man/i);
    expect(g.outbox.at(-1)).toMatchObject({ to: 'sup', title: 'Toc toc.' });
    expect(() => act('man', { type: 'scare', target: 'sce', kind: 'porta' })).toThrow(/Aspetta/);
    act('ven', { type: 'scare', target: 'sce', kind: 'vetro' });
    now += 11 * MIN;
    act('man', { type: 'scare', target: 'sce', kind: 'mano' });
  });
  test('non tra complici, non dai Superstiti, non se il Mastermind li vieta', () => {
    expect(() => act('man', { type: 'scare', target: 'ven', kind: 'porta' })).toThrow();
    expect(() => act('sup', { type: 'scare', target: 'sce', kind: 'porta' })).toThrow();
    act('master', { type: 'setRules', rules: { scares: false } });
    expect(() => act('man', { type: 'scare', target: 'sup', kind: 'porta' })).toThrow(/vietati/);
  });
});

describe('fine partita', () => {
  test('film, premi e ruoli escono solo quando è finita', () => {
    crime('sup', { killer: 'man' });
    now += HOUR;
    act('sce', { type: 'fire', target: 'sin', place: 'Orto', time: now });
    expect(view('giu').finale).toBe(null);
    act('master', { type: 'end', winner: 'maniac' });
    const { film, prizes } = view('giu').finale!;
    expect(film.map((s) => [s.victim, s.by])).toEqual([['SUP', 'MAN'], ['SIN', 'SCE']]);
    expect(prizes.find((x) => x.id === 'primo')!.names).toEqual(['SUP']);
    expect(prizes.some((x) => x.id === 'detective')).toBe(false);
  });
  test('la scommessa del fantasma vale un punto, ma non su chi lo ha ucciso', () => {
    crime('sup', { killer: 'man' });
    crime('sce', { killer: 'man' });
    act('sup', { type: 'bet', target: 'ven' });
    act('sce', { type: 'bet', target: 'man' });
    expect(() => act('sup', { type: 'bet', target: 'man' })).toThrow(/già/);
    expect(() => act('giu', { type: 'bet', target: 'man' })).toThrow();
    act('master', { type: 'end', winner: 'maniac' });
    const points = (name: string) => record(g).players.find((x) => x.name === name)!.points;
    expect([points('SUP'), points('SCE')]).toEqual([1, 0]);
  });
});

test('le reazioni si contano senza nomi e i fantasmi non reagiscono', () => {
  act('master', { type: 'publish', title: 'Nebbia', text: 'Fitta.' });
  const { id } = g.bulletins.at(-1)!;
  act('sup', { type: 'react', id, value: 'liar' });
  act('sce', { type: 'react', id, value: 'liar' });
  act('sce', { type: 'react', id, value: 'eyes' });
  expect(view('sup').bulletins[0]).toMatchObject({ mine: 'liar', reactions: { shock: 0, liar: 1, eyes: 1 } });
  crime('sup');
  expect(() => act('sup', { type: 'react', id, value: 'eyes' })).toThrow();
});

describe('Annulla', () => {
  test('uno sparo sbagliato torna indietro, e il resto rimane', () => {
    act('sce', { type: 'fire', target: 'sup', place: 'Orto', time: now });
    act('giu', { type: 'notes', text: 'appunto' });
    act('sin', { type: 'chat', text: 'ciao' });
    expect(masterView(g, now).undo!.label).toBe('sparo a SUP');
    act('master', { type: 'undo' });
    expect([p('sup').alive, p('sce').abilityUsed, p('sce').canVote]).toEqual([true, false, true]);
    expect(g.bulletins.some((b) => b.kind === 'shot')).toBe(false);
    expect(p('giu').notes).toBe('appunto');
    expect(g.chat!.messages).toHaveLength(1);
    // L'inizio della partita non si annulla.
    expect(() => act('master', { type: 'undo' })).toThrow(/niente/);
  });
  test('più mosse, una alla volta; e rimette a posto ciò che è stato tolto', () => {
    act('master', { type: 'publish', title: 'Uno', text: 'a' });
    act('master', { type: 'publish', title: 'Due', text: 'b' });
    act('master', { type: 'removeBulletin', id: g.bulletins.find((b) => b.title === 'Uno')!.id });
    act('master', { type: 'undo' });
    expect(g.bulletins.slice(-2).map((b) => b.title)).toEqual(['Uno', 'Due']);
    act('master', { type: 'undo' });
    expect(g.bulletins.at(-1)!.title).toBe('Uno');
  });
  test('rifiuta se nel frattempo è cambiato qualcosa', () => {
    act('sce', { type: 'fire', target: 'sup', place: 'Orto', time: now });
    g = structuredClone(g);
    p('sce').canVote = true;
    expect(() => act('master', { type: 'undo' })).toThrow(/cambiata/);
    expect(p('sup').alive).toBe(false);
  });
  test('annullare la chiusura del Tribunale rende i voti e la vita', () => {
    condemn('giul');
    act('master', { type: 'undo' });
    expect(g.tribunal.open).toBe(true);
    expect(Object.keys(g.tribunal.votes)).toEqual(['sin']);
    expect(p('giul').alive).toBe(true);
    expect(view('giul').me.jester).toBe(false);
  });
});

test('l’avatar si valida e resta dopo l’azzeramento', () => {
  const avatar = { hat: 3, hair: 2, eyes: 1, mouth: 0, wear: 19, color: 7 };
  act('sup', { type: 'avatar', avatar });
  expect(() => act('sup', { type: 'avatar', avatar: { ...avatar, hat: 99 } })).toThrow();
  act('master', { type: 'reset', confirm: g.name });
  expect(p('sup').avatar).toEqual(avatar);
  expect(p('sup').role).toBe(null);
});

test('i ruoli proposti comprendono i nuovi nelle partite grandi', () => {
  const counts = suggestRoles(16);
  for (const role of ['medico', 'becchino', 'giornalista', 'sensitiva', 'gatto', 'ventriloquo', 'sabotatore', 'giullare', 'maniac'] as const) expect(counts[role], role).toBe(1);
});

test('una partita già in corso, senza i campi nuovi, continua', () => {
  for (const k of ['shields', 'jesters', 'letters', 'undo'] as const) delete g[k];
  g = structuredClone(g);
  act('man', { type: 'scare', target: 'sup', kind: 'porta' });
  act('master', { type: 'notify', to: 'players', text: 'Ciao' });
  crime('sup');
  act('master', { type: 'undo' });
  expect(p('sup').alive).toBe(true);
  expect(view('sup').letters[0].text).toBe('Ciao');
});
