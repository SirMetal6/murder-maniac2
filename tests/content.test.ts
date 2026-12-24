import { expect, test } from 'vitest';
import { ROLES, RULES, WEAPONS } from '../src/content/game';

test('sette ruoli diversi, uno solo della fazione Maniac', () => {
  expect(new Set(ROLES.map((r) => r.id)).size).toBe(7);
  expect(ROLES.filter((r) => r.faction === 'maniac').map((r) => r.id)).toEqual(['maniac']);
});

test('tre regole d’oro e tre armi simulate', () => {
  expect(RULES).toHaveLength(3);
  expect(WEAPONS).toHaveLength(3);
});
