import { beforeEach, expect, test } from 'vitest';
import { apply, newGame, settle, suggestRoles } from '../supabase/functions/_shared/engine.ts';
import type { Action, Actor, Game, RoleId } from '../supabase/functions/_shared/types.ts';

const MIN = 60_000, HOUR = 60 * MIN, DAY = 24 * HOUR;
const master: Actor = { kind: 'master' };
const T0 = Date.UTC(2026, 11, 24, 12); // le 13 a Roma
let now = T0, n = 0, g: Game;
const cast: Record<string, RoleId> = { sce: 'sceriffo', giu: 'giudice', spi: 'spia', cel: 'celebrita', sin: 'sindaco', sup: 'superstite', bob: 'superstite', man: 'maniac', mad: 'maniac' };

const act = (who: string, action: Action) => {
  g = apply(g, who === 'master' ? master : { kind: 'player', id: who }, action, { now, random: () => 0, id: () => `x${n++}` });
};
const p = (id: string) => g.players.find((x) => x.id === id)!;
const crime = (victim: string, more = {}) => act('master', { type: 'crime', victim, weapon: 'Pistola ad acqua', place: 'Cantina', time: now, delayMin: 30, pollute: false, ...more });
const trial = (votes: Record<string, string | null>) => {
  act('master', { type: 'openTribunal', minutes: 15 });
  for (const [who, target] of Object.entries(votes)) act(who, { type: 'vote', target, use: 0 });
  act('master', { type: 'closeTribunal' });
};

beforeEach(() => {
  now = T0;
  g = newGame();
  act('master', { type: 'addPlayers', players: Object.keys(cast).map((id) => ({ id, name: id, codeHash: 'h' })) });
  for (const [id, role] of Object.entries(cast)) act('master', { type: 'editPlayer', id, patch: { role } });
  act('master', { type: 'start', durationMs: 7 * DAY });
});

test('i ruoli proposti coprono sempre tutti i giocatori', () => {
  for (let k = 3; k <= 30; k++) {
    const counts = suggestRoles(k);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(k);
    expect(counts.maniac).toBeGreaterThan(0);
    expect(counts.maniac).toBeLessThan(k / 2);
  }
});

test('assegnare i ruoli richiede il numero giusto', () => {
  const counts = { sceriffo: 1, giudice: 1, spia: 1, celebrita: 1, sindaco: 1, superstite: 2, maniac: 2 };
  g.status = 'setup';
  act('master', { type: 'assignRoles', counts });
  for (const [role, k] of Object.entries(counts)) expect(g.players.filter((x) => x.role === role)).toHaveLength(k);
  expect(() => act('master', { type: 'assignRoles', counts: { ...counts, maniac: 3 } })).toThrow();
});

test('nomi doppi rifiutati anche con maiuscole e spazi diversi', () => {
  expect(() => act('master', { type: 'addPlayers', players: [{ id: 'z', name: ' SCE ', codeHash: 'h' }] })).toThrow(/già/);
  expect(() => act('master', { type: 'addPlayers', players: [{ id: 'z', name: 'mastermind', codeHash: 'h' }] })).toThrow();
});

test('i giocatori non possono usare i comandi del Mastermind', () => {
  for (const type of ['crime', 'reset', 'openTribunal', 'editPlayer', 'end'] as const) expect(() => act('man', { type } as Action)).toThrow();
});

test('un delitto uccide subito e si annuncia dopo', () => {
  crime('sup');
  expect(p('sup').alive).toBe(false);
  expect(g.kills).toBe(1);
  expect(g.bulletins.at(-1)).toMatchObject({ victim: 'sup', publishAt: now + 30 * MIN, showWeapon: false, showTime: false });
  expect(() => crime('sup')).toThrow();
});

test('la Celebrità fa notizia: subito, con arma e ora', () => {
  crime('cel');
  expect(g.bulletins.at(-1)).toMatchObject({ publishAt: now, showWeapon: true, showTime: true });
});

test('le prove si inquinano una volta sola', () => {
  crime('sup', { pollute: true });
  expect(g.polluted).toBe(true);
  expect(() => crime('bob', { pollute: true })).toThrow();
});

test('l’attesa tra i delitti vale solo se accesa', () => {
  crime('sup');
  act('master', { type: 'setRules', rules: { cooldown: true } });
  expect(() => crime('bob')).toThrow(/24 ore/);
  now += DAY;
  crime('bob');
});

test('il coprifuoco segna il bollettino anche a cavallo della mezzanotte', () => {
  act('master', { type: 'setRules', rules: { curfew: true, curfewFrom: '23:00', curfewTo: '08:00' } });
  crime('sup', { time: T0 });
  expect(g.bulletins.at(-1)!.curfew).toBe(false);
  now = Date.UTC(2026, 11, 24, 23); // mezzanotte a Roma
  crime('bob');
  expect(g.bulletins.at(-1)!.curfew).toBe(true);
});

test('lo Sceriffo che sbaglia perde il voto, e ha un colpo solo', () => {
  act('master', { type: 'shoot', target: 'bob' });
  expect(p('bob').alive).toBe(false);
  expect(p('sce')).toMatchObject({ canVote: false, abilityUsed: true });
  expect(g.kills).toBe(0);
  expect(() => act('master', { type: 'shoot', target: 'man' })).toThrow();
});

test('lo Sceriffo che centra un Maniac tiene il voto', () => {
  act('master', { type: 'shoot', target: 'man' });
  expect(p('sce').canVote).toBe(true);
});

test('le richieste si contano una volta a testa e aprire azzera', () => {
  act('sup', { type: 'askTribunal' });
  expect(() => act('sup', { type: 'askTribunal' })).toThrow();
  act('bob', { type: 'askTribunal' });
  act('master', { type: 'openTribunal', minutes: 15 });
  expect(g.players.some((x) => x.askedTribunal)).toBe(false);
});

test('il Tribunale condanna chi ha più voti', () => {
  trial({ sup: 'man', bob: 'man', man: 'sup' });
  expect(p('man').alive).toBe(false);
  expect(g.tribunal.last).toMatchObject({ condemned: 'man' });
});

test('in parità decide il Giudice, se ha votato una delle scelte pari', () => {
  trial({ sup: 'man', man: 'sup' });
  expect(g.tribunal.last!.condemned).toBeNull();
  trial({ sup: 'man', man: 'sup', giu: 'bob', bob: 'giu' });
  expect(g.tribunal.last!.condemned).toBe('bob');
});

test('in parità senza una scelta utile del Giudice nessuno muore', () => {
  trial({ sup: 'man', bob: 'man', man: 'sup', mad: 'sup', giu: 'cel' });
  expect(g.tribunal.last!.condemned).toBeNull();
  trial({ sup: null, bob: null, man: 'sup' });
  expect(g.tribunal.last!.condemned).toBeNull();
});

test('il voto non si cambia e i morti non votano', () => {
  act('master', { type: 'openTribunal', minutes: 15 });
  act('sup', { type: 'vote', target: 'man', use: 0 });
  expect(() => act('sup', { type: 'vote', target: 'bob', use: 0 })).toThrow();
  crime('bob');
  expect(() => act('bob', { type: 'vote', target: 'man', use: 0 })).toThrow();
  act('master', { type: 'clearVotes' });
  act('sup', { type: 'vote', target: 'bob', use: 0 });
});

test('il Sindaco mette da parte e poi scarica i voti', () => {
  for (let i = 0; i < 2; i++) {
    act('master', { type: 'openTribunal', minutes: 15 });
    act('sin', { type: 'abstain' });
    act('master', { type: 'closeTribunal' });
  }
  expect(p('sin').reserve).toBe(2);
  act('master', { type: 'openTribunal', minutes: 15 });
  expect(() => act('sin', { type: 'vote', target: 'man', use: 3 })).toThrow();
  expect(() => act('sup', { type: 'vote', target: 'man', use: 1 })).toThrow();
  act('sin', { type: 'vote', target: 'man', use: 2 });
  for (const w of ['man', 'mad']) act(w, { type: 'vote', target: 'sin', use: 0 });
  act('master', { type: 'closeTribunal' });
  expect(g.tribunal.last!.condemned).toBe('man');
  expect(p('sin').reserve).toBe(0);
});

test('azzerare i voti restituisce la riserva del Sindaco', () => {
  act('master', { type: 'openTribunal', minutes: 15 });
  act('sin', { type: 'abstain' });
  act('master', { type: 'clearVotes' });
  expect(p('sin').reserve).toBe(0);
  act('master', { type: 'editPlayer', id: 'sin', patch: { reserve: 2 } });
  act('sin', { type: 'vote', target: 'man', use: 2 });
  act('master', { type: 'clearVotes' });
  expect(p('sin').reserve).toBe(2);
});

test('voti mancanti come assoluzione, se la regola è accesa', () => {
  act('master', { type: 'setRules', rules: { missingIsInnocent: true } });
  trial({ sup: 'man', bob: 'man' });
  expect(g.tribunal.last!.condemned).toBeNull();
});

test('il veto riporta in vita il condannato, una volta e solo fino alla seduta dopo', () => {
  trial({ sup: 'bob' });
  act('master', { type: 'openTribunal', minutes: 15 });
  expect(() => act('master', { type: 'veto' })).toThrow();
  act('master', { type: 'closeTribunal' });
  expect(() => act('master', { type: 'veto' })).toThrow();
  trial({ sup: 'cel' });
  act('master', { type: 'veto' });
  expect(p('cel').alive).toBe(true);
  trial({ sup: 'cel' });
  expect(() => act('master', { type: 'veto' })).toThrow();
});

test('condannare una vittima non ancora annunciata pubblica il delitto e basta', () => {
  crime('sup');
  trial({ bob: 'sup' });
  expect(g.tribunal.last!.condemned).toBeNull();
  expect(g.bulletins.find((b) => b.kind === 'crime')!.publishAt).toBe(now);
});

test('il Tribunale scaduto si chiude da solo', () => {
  act('master', { type: 'openTribunal', minutes: 15 });
  act('sup', { type: 'vote', target: 'man', use: 0 });
  now += 15 * MIN;
  g = settle(g, now);
  expect(g.tribunal.open).toBe(false);
  expect(p('man').alive).toBe(false);
});

test('la pausa ferma i giocatori e sposta tutte le scadenze', () => {
  crime('sup');
  act('master', { type: 'openTribunal', minutes: 15 });
  const end = g.endsAt!;
  act('master', { type: 'pause' });
  expect(() => act('bob', { type: 'vote', target: 'man', use: 0 })).toThrow(/pausa/);
  now += 10 * DAY;
  g = settle(g, now);
  expect(g.status).toBe('running');
  act('master', { type: 'resume' });
  expect(g.endsAt).toBe(end + 10 * DAY);
  expect(g.tribunal.endsAt).toBe(now + 15 * MIN);
  expect(g.bulletins[0].publishAt).toBe(now + 30 * MIN);
});

test('a tempo scaduto vincono i Superstiti solo senza delitti', () => {
  now += 7 * DAY;
  expect(settle(g, now)).toMatchObject({ status: 'ended', winner: 'superstiti' });
  now = T0;
  crime('sup');
  now += 7 * DAY;
  expect(settle(g, now)).toMatchObject({ status: 'ended', winner: 'maniac' });
});

test('l’Intelligence scatta con la metà più uno dei vivi e non ripete le regole', () => {
  for (const w of ['sup', 'bob', 'sce', 'giu']) act(w, { type: 'askIntel' });
  expect(g.intel).toHaveLength(0);
  act('spi', { type: 'askIntel' });
  expect(g.intel).toHaveLength(1);
  for (let i = 0; i < 5; i++) act('master', { type: 'addIntel' });
  expect(new Set(g.intel.map((x) => x.id)).size).toBe(6);
  expect(() => act('master', { type: 'addIntel' })).toThrow();
});

test('Seduta Spiritica: i fantasmi votano, ma non chiedono convocazioni', () => {
  crime('sup', { delayMin: 0 });
  act('master', { type: 'addIntel', id: 'seduta' });
  act('master', { type: 'openTribunal', minutes: 15 });
  act('sup', { type: 'vote', target: 'man', use: 0 });
  expect(() => act('sup', { type: 'askIntel' })).toThrow();
  act('master', { type: 'closeTribunal' });
  expect(p('man').alive).toBe(false);
});

test('Sorveglianza Satellitare mostra l’ora nei bollettini futuri', () => {
  act('master', { type: 'addIntel', id: 'satellite' });
  crime('sup');
  expect(g.bulletins.at(-1)).toMatchObject({ showTime: true, showWeapon: false });
});

test('la Spia ha una domanda al giorno, secondo l’ora di Roma', () => {
  act('spi', { type: 'askMaster', text: 'Dov’era Bob?' });
  expect(() => act('spi', { type: 'askMaster', text: 'E Man?' })).toThrow(/domani/);
  now = Date.UTC(2026, 11, 24, 23, 5); // già 25 a Roma
  act('spi', { type: 'askMaster', text: 'E Man?' });
  expect(() => act('sup', { type: 'askMaster', text: 'Ciao' })).toThrow();
});

test('a partita finita i giocatori non agiscono più, tranne gli appunti', () => {
  act('master', { type: 'end', winner: 'maniac' });
  expect(() => act('sup', { type: 'askTribunal' })).toThrow();
  act('sup', { type: 'notes', text: 'Lo sapevo' });
  expect(p('sup').notes).toBe('Lo sapevo');
});

test('azzerare chiede il nome della partita e conserva i giocatori', () => {
  crime('sup');
  expect(() => act('master', { type: 'reset', confirm: 'boh' })).toThrow();
  act('master', { type: 'reset', confirm: 'murder maniac' });
  expect(g).toMatchObject({ status: 'setup', kills: 0, bulletins: [] });
  expect(g.players).toHaveLength(9);
  expect(g.players.every((x) => x.alive && x.role === null && x.codeHash === 'h')).toBe(true);
});

test('riportare in vita una vittima cancella il delitto non ancora annunciato', () => {
  crime('sup');
  act('master', { type: 'editPlayer', id: 'sup', patch: { alive: true } });
  expect(g.bulletins).toHaveLength(0);
  expect(g.kills).toBe(0);
});

const report = (who: string, victim: string, more = {}) => act(who, { type: 'reportCrime', victim, weapon: 'Corda', place: 'Soffitta', time: now, pollute: false, ...more });

test('un Maniac segnala il delitto: nessuno muore finché il Mastermind non conferma', () => {
  g.outbox = [];
  report('man', 'sup');
  expect(p('sup').alive).toBe(true);
  expect(g.outbox.map((x) => x.to)).toEqual(['master']);
  expect(JSON.stringify(g.outbox)).not.toMatch(/sup|Corda|Soffitta|man/);
  expect(() => report('mad', 'sup')).toThrow(/già/);
  crime('sup', { report: g.reports![0].id, killer: 'man' });
  expect(p('sup').alive).toBe(false);
  expect(g.reports![0].status).toBe('done');
});

test('una segnalazione rifiutata si può rifare', () => {
  report('man', 'sup');
  act('master', { type: 'refuseReport', id: g.reports![0].id });
  expect(p('sup').alive).toBe(true);
  report('man', 'sup');
  expect(g.reports!.map((r) => r.status)).toEqual(['refused', 'waiting']);
  expect(() => act('master', { type: 'refuseReport', id: 'boh' })).toThrow();
});

test('segnala solo chi può uccidere', () => {
  expect(() => report('sup', 'bob')).toThrow();
  expect(() => report('man', 'man')).toThrow();
  act('master', { type: 'editPlayer', id: 'mad', patch: { alive: false } });
  expect(() => report('mad', 'bob')).toThrow();
  act('master', { type: 'addIntel', id: 'spettro' });
  report('mad', 'bob');
  act('master', { type: 'addIntel', id: 'marziale' });
  report('sup', 'giu');
  expect(() => report('sup', 'cel', { pollute: true })).toThrow();
});

test('una partita salvata prima delle segnalazioni continua a funzionare', () => {
  delete g.reports;
  crime('bob');
  report('man', 'sup');
  expect(g.reports).toHaveLength(1);
});

test('ogni seduta ha il suo momento di apertura', () => {
  act('master', { type: 'openTribunal', minutes: 15 });
  expect(g.tribunal.openedAt).toBe(now);
  act('master', { type: 'pause' });
  now += HOUR;
  act('master', { type: 'resume' });
  expect(g.tribunal.openedAt).toBe(T0);
});
