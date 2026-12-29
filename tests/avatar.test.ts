import { expect, test } from 'vitest';
import { AVATAR, avatarOf, INK, INKS, PARTS } from '../supabase/functions/_shared/avatar.ts';
import { ranking, type Match } from '../supabase/functions/_shared/ranking.ts';
import { COLORS, LABELS, PALETTES } from '../src/ui/Avatar';
import { COSTUMES } from '../src/ui/costumes';

test('ogni variante e ogni tinta ha il suo disegno, e nessun nome o colore si ripete', () => {
  for (const k of PARTS) expect(LABELS[k].names).toHaveLength(AVATAR[k]);
  for (const k of PARTS) expect(new Set(LABELS[k].names).size).toBe(AVATAR[k]);
  for (const k of INKS) expect(PALETTES[k]).toHaveLength(INK[k]);
  for (const list of [COLORS, PALETTES.face, PALETTES.hairInk]) for (const i of [0, 1]) expect(new Set(list.map((x) => x[i])).size).toBe(list.length);
});

test('chi non ha mai cambiato avatar tiene la faccia di sempre', () => {
  expect(avatarOf({ id: 'ada' })).toEqual({ hat: 6, hair: 13, eyes: 7, mouth: 2, wear: 7, color: 2 });
  for (let i = 0; i < 200; i++) expect(avatarOf({ id: `p${i}` }).color).toBeLessThan(8);
});

test('in classifica c’è l’avatar di adesso, o l’ultimo usato, o quello nato dal nome', () => {
  const look = (color: number) => ({ hat: 1, hair: 1, eyes: 1, mouth: 1, wear: 1, color, hairInk: 3 });
  const card = (name: string, avatar?: ReturnType<typeof look>) => ({ name, role: 'spia' as const, alive: true, won: true, kills: 0, votes: 0, hits: 0, points: 4, ...(avatar ? { avatar } : {}) });
  const match = (end: number, players: Match['players']): Match => ({ id: `m${end}`, start: 0, end, winner: 'superstiti', crimes: 0, players });
  const { rows } = ranking([match(1, [card('Ada', look(9)), card('Bruno', look(10)), card('Carla')]), match(2, [card('Ada', look(20)), card('Bruno', look(21))])], [{ id: 'x', name: 'ada ', avatar: look(5) }]);
  const of = (name: string) => rows.find((r) => r.name === name)!.avatar;
  expect(of('Ada')).toEqual(look(5));
  expect(of('Bruno')).toEqual(look(21));
  expect(of('Carla')).toEqual(avatarOf({ id: 'carla' }));
});

test('i costumi usano solo pezzi e tinte che esistono', () => {
  expect(new Set(COSTUMES.map((c) => c.name)).size).toBe(COSTUMES.length);
  for (const { look } of COSTUMES) {
    for (const k of PARTS) expect(look[k]).toBeLessThan(AVATAR[k]);
    for (const k of INKS) expect(look[k] ?? 0).toBeLessThan(INK[k]);
  }
});
