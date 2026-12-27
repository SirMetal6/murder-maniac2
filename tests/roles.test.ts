import { beforeEach, describe, expect, test } from 'vitest';
import { apply, newGame, settle, suggestRoles } from '../supabase/functions/_shared/engine.ts';
import { ranking, record } from '../supabase/functions/_shared/ranking.ts';
import { ROLE_IDS } from '../supabase/functions/_shared/roles.ts';
import type { Action, Game, RoleId } from '../supabase/functions/_shared/types.ts';
import { masterView, playerView } from '../supabase/functions/_shared/views.ts';

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const cast: Record<string, RoleId> = { sce: 'sceriffo', giu: 'giudice', spi: 'spia', sin: 'sindaco', med: 'medico', bec: 'becchino', gio: 'giornalista', sen: 'sensitiva', not: 'notaio', avv: 'avvocato', bar: 'barista', por: 'portinaia', sup: 'superstite', man: 'maniac', ven: 'ventriloquo', sab: 'sabotatore', fal: 'falsario', giul: 'giullare', cac: 'cacciatore' };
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

/** Lo Sceriffo spara e il Mastermind conferma. */
const fire = (target: string, more: { place?: string; time?: number } = {}) => {
  act('sce', { type: 'fire', target, ...more });
  act('master', { type: 'shoot', target, report: g.reports!.at(-1)!.id });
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
    act('med', { type: 'protect', target: 'spi' });
    const shield = masterView(g, now).players.find((x) => x.id === 'spi')!.shield!;
    expect(shield).toEqual({ at: now, until: now + 12 * HOUR });
    now += 5_000;
    crime('spi', { time: now - 45_000 }); // il modulo conosce solo i minuti
    expect(view('spi').me.saved?.by).toBe('medico');
    expect(p('spi').abilityUsed).toBe(false);
    expect(masterView(g, now).players.find((x) => x.id === 'spi')!.shield).toBeNull();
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
  test('il Giornalista pubblica un articolo senza firma ogni 24 ore', () => {
    act('gio', { type: 'article', text: 'Ho visto SUP in giardino.' });
    expect(JSON.stringify(view('sup').bulletins)).not.toContain('GIO');
    expect(view('sup').bulletins[0].text).toContain('giardino');
    expect(view('gio').me.articleAt).toBe(now + DAY);
    expect(() => act('gio', { type: 'article', text: 'Ancora' })).toThrow(/24 ore/);
    now += DAY;
    act('gio', { type: 'article', text: 'Ancora' });
  });
  test('l’inchiesta del Giornalista scopre il luogo, ma non dietro un Occultamento', () => {
    crime('sup', { delayMin: 30 });
    const { id } = g.bulletins.at(-1)!;
    expect(() => act('gio', { type: 'investigate', id })).toThrow(/non trovato/);
    now += 31 * MIN;
    act('gio', { type: 'investigate', id });
    expect(view('gio').me.findings[0]).toMatchObject({ kind: 'scene', who: 'sup', place: 'Cantina', lie: false });
    expect(JSON.stringify(view('sce'))).not.toContain('Cantina');
    act('gio', { type: 'article', text: 'Il luogo era la cantina.' }); // articolo e inchiesta non si tolgono il posto
    crime('sen', { pollute: true });
    now += DAY;
    expect(() => act('gio', { type: 'investigate', id: g.bulletins.find((b) => b.victim === 'sen')!.id })).toThrow(/occultate/);
  });
  test('il testamento del Notaio fa tre nomi, e uno è un Maniac', () => {
    crime('not', { killer: 'ven' });
    const { text } = view('sup').bulletins[0];
    expect(text).toMatch(/^Dal testamento: \w+, \w+ e \w+\. Uno di loro è un Maniac\.$/);
    expect(text).toContain('VEN');
    expect(['MAN', 'SAB', 'FAL', 'NOT'].some((x) => text.includes(x))).toBe(false);
  });
  test('niente testamento se le prove sono occultate, se è sabotato o se lo condannano', () => {
    act('sab', { type: 'sabotage', target: 'not' });
    crime('not', { killer: 'man' });
    expect(view('sup').bulletins[0].text).toBe('');
    act('master', { type: 'undo' });
    now += 6 * HOUR;
    act('sab', { type: 'sabotage', target: 'sup' });
    crime('not', { killer: 'man', pollute: true });
    expect(view('sup').bulletins[0].text).toBe('');
    act('master', { type: 'undo' });
    condemn('not');
    expect(view('sup').bulletins[0].text).not.toContain('testamento');
  });
  test('l’Avvocato dimezza i voti contro una persona, e nessuno sa chi è', () => {
    expect(() => act('avv', { type: 'defend', target: 'sup' })).toThrow(/chiuso/);
    act('master', { type: 'openTribunal', minutes: 15 });
    act('avv', { type: 'defend', target: 'sup' });
    expect(() => act('avv', { type: 'defend', target: 'sce' })).toThrow(/già/);
    expect(view('avv').me.defending).toBe('sup');
    expect(JSON.stringify(view('sce').tribunal)).not.toContain('avv');
    for (const id of ['sce', 'spi', 'med']) act(id, { type: 'vote', target: 'sup', use: 0 });
    for (const id of ['sin', 'bec', 'gio']) act(id, { type: 'vote', target: 'man', use: 0 });
    act('master', { type: 'closeTribunal' });
    expect(g.tribunal.last!.tally).toEqual([{ target: 'man', votes: 3 }, { target: 'sup', votes: 2 }]);
    expect(view('sup').bulletins[0].text).toContain('dimezzato i voti contro SUP');
    act('master', { type: 'openTribunal', minutes: 15 });
    expect(view('avv').me.defending).toBe(null);
  });
  test('chi beve dal Barista sbaglia il colpo, senza saperlo prima', () => {
    const before = view('man');
    act('bar', { type: 'drink', target: 'man' });
    expect(view('man')).toEqual(before);
    expect(view('bar').me.drink).toEqual({ target: 'man', until: now + 12 * HOUR });
    expect(masterView(g, now).players.find((x) => x.id === 'man')!.drink).toEqual({ at: now, until: now + 12 * HOUR });
    crime('sce', { killer: 'ven' });
    expect(p('sce').alive).toBe(false);
    crime('sup', { killer: 'man' });
    expect(p('sup').alive).toBe(true);
    expect(view('sup').me.saved?.by).toBe('barista');
    crime('sup', { killer: 'man' });
    expect(p('sup').alive).toBe(false);
    expect(() => act('bar', { type: 'drink', target: 'ven' })).toThrow(/24 ore/);
  });
  test('la Portinaia sa se una persona si è mossa, non cosa ha fatto', () => {
    act('por', { type: 'watch', target: 'man' });
    act('man', { type: 'chat', text: 'ciao' });
    expect(view('por').me.watches).toEqual([{ id: expect.any(String), target: 'man', at: now, until: now + 12 * HOUR, moved: false }]);
    act('man', { type: 'reportCrime', victim: 'sup', weapon: 'Rossetto', place: 'Orto', time: now, pollute: false });
    expect(view('por').me.watches[0].moved).toBe(true);
    expect(g.outbox.at(-1)!.to).toBe('por');
    expect(view('man').me.watches).toEqual([]);
    now += DAY;
    act('por', { type: 'watch', target: 'med' });
    now += 13 * HOUR;
    act('med', { type: 'protect', target: 'sup' });
    expect(view('por').me.watches.map((w) => w.moved)).toEqual([false, true]);
  });
});

describe('Special Maniac', () => {
  test('stanno con i Maniac: complici, canale, conteggio', () => {
    expect(view('man').me.mates.map((m) => m.role)).toEqual(['ventriloquo', 'sabotatore', 'falsario']);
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
    // Non più una volta sola: tra una voce e l'altra passano sei ore.
    expect(() => act('ven', { type: 'mimic', target: 'sup', text: 'Ancora.' })).toThrow(/6 ore/);
    now += 6 * HOUR;
    act('ven', { type: 'mimic', target: 'sup', text: 'Ancora.' });
  });
  test('il Sabotatore spegne un potere per 24 ore', () => {
    act('sab', { type: 'sabotage', target: 'sce' });
    expect(view('sce').me.canShoot).toBe(false);
    expect(() => act('sce', { type: 'fire', target: 'man', place: 'x', time: now })).toThrow(/sabotato/);
    expect(() => act('sab', { type: 'sabotage', target: 'man' })).toThrow();
    now += 6 * HOUR;
    act('sab', { type: 'sabotage', target: 'giu' }); // uno alla volta: il primo si libera
    expect(view('sce').me.canShoot).toBe(true);
    expect(view('giu').me.blockedUntil).toBe(now + DAY);
    expect(JSON.stringify(view('giu').me)).not.toContain('sab');
    now += DAY + 1;
    expect(view('giu').me.blockedUntil).toBe(null);
  });
  test('il Falsario fa mentire il bollettino; la verità la sanno il Mastermind e l’inchiesta', () => {
    const fake = { weapon: 'Cocktail velenoso', time: now - 3 * HOUR };
    expect(() => act('man', { type: 'reportCrime', victim: 'sup', weapon: 'Rossetto', place: 'Orto', time: now, pollute: false, fake })).toThrow(/Falsario/);
    act('fal', { type: 'reportCrime', victim: 'sup', weapon: 'Rossetto', place: 'Orto', time: now, pollute: false, fake });
    crime('sup', { killer: 'fal', report: g.reports!.at(-1)!.id });
    expect(view('sce').bulletins[0]).toMatchObject(fake);
    expect(JSON.stringify(view('sce').bulletins)).not.toMatch(/fake|Rossetto/);
    expect(masterView(g, now).allBulletins[0]).toMatchObject({ weapon: 'Rossetto', time: now, fake });
    act('gio', { type: 'investigate', id: g.bulletins.at(-1)!.id });
    expect(view('gio').me.findings[0]).toMatchObject({ lie: true, weapon: 'Rossetto', time: now });
    act('master', { type: 'end', winner: 'maniac' });
    expect(view('sce').finale!.film[0]).toMatchObject({ weapon: 'Rossetto', fake });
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

describe('Cacciatore di taglie', () => {
  const prey = () => p('cac').prey!;
  test('ha un bersaglio tra i Superstiti, che solo lui conosce', () => {
    expect(['maniac', 'ventriloquo', 'sabotatore', 'falsario', 'giullare', 'cacciatore']).not.toContain(p(prey()).role);
    expect(view('cac').me.prey).toBe(prey());
    expect(view(prey()).me.prey).toBe(null);
  });
  test('vince se il Tribunale condanna il bersaglio; il veto gli toglie la vittoria', () => {
    condemn(prey());
    expect(view('cac').me.jester).toBe(true);
    act('giu', { type: 'useVeto' });
    expect(view('cac').me.jester).toBe(false);
  });
  test('a fine partita la vittoria è sua', () => {
    condemn(prey());
    act('master', { type: 'end', winner: 'maniac' });
    expect(record(g).players.find((x) => x.name === 'CAC')!.won).toBe(true);
    expect(view('sup').finale).toMatchObject({ jesters: [], hunters: ['CAC'] });
  });
  test('se il bersaglio muore in altro modo ne arriva uno nuovo, ma solo dopo l’annuncio', () => {
    const first = prey();
    crime(first, { delayMin: 30 });
    expect(prey()).toBe(first);
    now += 31 * MIN;
    act('sup', { type: 'notes', text: 'x' });
    expect(prey()).not.toBe(first);
    expect(p(prey()).alive).toBe(true);
    expect(g.outbox.some((x) => x.to === 'cac')).toBe(true);
    expect(view('cac').me.jester).toBe(false);
  });
});

describe('Spaventi', () => {
  test('solo la vittima li riceve, senza il nome di chi li manda', () => {
    act('man', { type: 'scare', target: 'sup', kind: 'porta' });
    expect(view('sup').me.scares).toHaveLength(1);
    expect(view('sce').me.scares).toHaveLength(0);
    expect(JSON.stringify(view('sup').me.scares)).not.toMatch(/man/i);
    // La notifica sembra una di quelle normali.
    expect(g.outbox.at(-1)).toMatchObject({ to: 'sup', title: 'Nuovo bollettino' });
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
    fire('sin', { place: 'Orto', time: now });
    expect(view('giu').finale).toBe(null);
    act('master', { type: 'end', winner: 'maniac' });
    const { film, prizes } = view('giu').finale!;
    expect(film.map((s) => [s.victim, s.by])).toEqual([['SUP', 'MAN'], ['SIN', 'SCE']]);
    expect(prizes.find((x) => x.id === 'primo')!.names).toEqual(['SUP']);
    expect(prizes.some((x) => x.id === 'detective')).toBe(false);
  });
  test('la gara dei fantasmi: più ruoli azzeccati, più punti, e in parità chi è morto per ultimo', () => {
    const bet = (who: string, target: string, role: RoleId | null) => act(who, { type: 'bet', target, role });
    const dead = ['sup', 'med', 'bec', 'gio', 'sen', 'man'];
    for (const id of dead) { now += HOUR; crime(id); }
    expect(() => bet('giu', 'man', 'maniac')).toThrow(/fantasmi/);
    expect(() => bet('sup', 'med', 'medico')).toThrow(/morto/); // su chi è morto non si scommette
    expect(() => bet('sup', 'giu', 'celebrita')).toThrow(/non è in partita/);
    expect(() => bet('man', 'ven', 'ventriloquo')).toThrow(/complici/);
    bet('sup', 'giu', 'giudice'); bet('sup', 'spi', 'spia');
    bet('med', 'giu', 'giudice'); bet('med', 'spi', 'sindaco');
    bet('bec', 'giu', 'giudice');
    bet('man', 'giu', 'spia'); bet('man', 'giu', 'giudice'); // si può cambiare idea
    bet('gio', 'giu', 'spia');
    expect(view('sup').me.guesses).toEqual({ giu: 'giudice', spi: 'spia' });
    expect(JSON.stringify(masterView(g, now).players)).not.toContain('guesses');
    crime('giu'); // la risposta data prima resta
    expect(() => bet('sup', 'giu', null)).toThrow(/morto/);
    act('master', { type: 'end', winner: 'superstiti' });
    expect(view('sup').finale!.ghosts.map((x) => [x.name, x.right, x.points])).toEqual([['SUP', 2, 4], ['MAN', 1, 3], ['BEC', 1, 2], ['MED', 1, 1], ['GIU', 0, 0], ['SEN', 0, 0], ['GIO', 0, 0]]);
    expect(record(g).players.find((x) => x.name === 'MAN')).toMatchObject({ points: 3, guessed: 1 });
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
    fire('sup', { place: 'Orto', time: now });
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
    fire('sup', { place: 'Orto', time: now });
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
  expect(() => act('sup', { type: 'avatar', avatar: { ...avatar, hairInk: 16 } })).toThrow();
  act('master', { type: 'reset', confirm: g.name });
  expect(p('sup').avatar).toEqual(avatar);
  expect(p('sup').role).toBe(null);
});

test('con un altro mix possono uscire tutti i ruoli, sempre in equilibrio', () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const met = new Set<string>();
  for (let i = 0; i < 200; i++) {
    const counts = suggestRoles(12, random);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(12);
    expect([counts.maniac, counts.ventriloquo + counts.sabotatore + counts.falsario, counts.giullare + counts.cacciatore, counts.sceriffo]).toEqual([2, 1, 1, 1]);
    for (const [id, n] of Object.entries(counts)) if (n) met.add(id);
  }
  expect(met.size).toBe(ROLE_IDS.length);
  expect(ROLE_IDS).toHaveLength(20);
});
test('la Sensitiva: due neutrali non stanno insieme', () => {
  act('sen', { type: 'sense', target: 'giul', other: 'cac' });
  expect(view('sen').me.findings[0]).toMatchObject({ same: false });
});
test('il Miracolato non c’è più: chi lo era diventa Superstite semplice, anche in pausa e in classifica', () => {
  act('master', { type: 'pause' });
  const old = structuredClone(g);
  Object.assign(old.players.find((x) => x.id === 'med')!, { role: 'gatto', abilityUsed: true, saved: { id: 's', at: now, by: 'gatto' } });
  old.players.find((x) => x.id === 'bec')!.findings = [{ id: 'f', at: now, kind: 'role', who: 'sup', role: 'gatto' as RoleId }];
  g = settle(old, now);
  expect(p('med')).toMatchObject({ role: 'superstite' });
  expect(view('med').me.saved).toBe(null);
  expect(view('bec').me.findings[0]).toMatchObject({ role: 'superstite' });
  expect(settle(g, now)).toBe(g);
  const card = { name: 'Ada', role: 'gatto' as RoleId, alive: true, won: true, kills: 0, votes: 0, hits: 0, points: 4 };
  const { rows, matches } = ranking([{ id: 'm', start: 0, end: 1, winner: 'superstiti', crimes: 0, players: [card] }]);
  expect([rows[0].role, matches[0].players[0].role]).toEqual(['superstite', 'superstite']);
});

test('una partita già in corso, senza i campi nuovi, continua', () => {
  for (const k of ['shields', 'jesters', 'letters', 'undo', 'effects'] as const) delete g[k];
  g = structuredClone(g);
  act('man', { type: 'scare', target: 'sup', kind: 'porta' });
  act('master', { type: 'notify', to: 'players', text: 'Ciao' });
  crime('sup');
  act('master', { type: 'undo' });
  expect(p('sup').alive).toBe(true);
  expect(view('sup').letters[0].text).toBe('Ciao');
});
