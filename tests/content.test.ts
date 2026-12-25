import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { ROLES, RULES, WEAPONS } from '../src/content/game';
import { GUIDE } from '../src/content/guide';
import { FACTION, ROLE_IDS } from '../supabase/functions/_shared/roles.ts';
import { SCARE_IDS, SCARES } from '../supabase/functions/_shared/scares.ts';

test('venti ruoli diversi, ognuno con guida e colore, nella fazione che usa il server', () => {
  const css = readFileSync('src/styles/tokens.css', 'utf8');
  expect(ROLES.map((r) => r.id).sort()).toEqual([...ROLE_IDS].sort());
  for (const r of ROLES) {
    expect(r.faction).toBe(FACTION[r.id]);
    expect(GUIDE[r.id].tips).toHaveLength(3);
    expect(css).toContain(`--role-${r.id}:`);
  }
  expect(ROLES.filter((r) => r.faction === 'maniac')).toHaveLength(4);
});

test('dieci spaventi, che nelle notifiche sembrano avvisi normali', () => {
  expect(SCARE_IDS).toHaveLength(10);
  for (const s of Object.values(SCARES)) expect(s.push.join(' ').length).toBeLessThan(80);
  // Mai una notizia falsa sulla partita, e niente che tradisca lo scherzo.
  for (const s of Object.values(SCARES)) expect(s.push.join(' ')).not.toMatch(/ucciso|morto|vince|Tribunale|Maniac|Blackout|spavent/i);
});

test('tre regole d’oro e tre armi simulate', () => {
  expect(RULES).toHaveLength(3);
  expect(WEAPONS).toHaveLength(3);
});
