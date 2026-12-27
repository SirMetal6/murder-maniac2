import { render } from '@testing-library/react';
import { expect, test } from 'vitest';
import type { StoryScene } from '../supabase/functions/_shared/film.ts';
import { filmSteps, type Actor } from '../src/ui/FilmArt';

const NAMES = Array.from({ length: 23 }, (_, i) => `Persona${i + 1}`);
const cast: Actor[] = NAMES.map((name, i) => ({ name, role: i < 2 ? 'maniac' : 'superstite', alive: i > 5, points: 23 - i }));
const death = { id: 'c', role: 'superstite', weapon: 'Corda', place: 'Cantina', polluted: false, vetoed: false, fake: null, maniac: false } as const;
const story: StoryScene[] = [
  { kind: 'draw', at: 0, count: 23, sides: { superstiti: 21, maniac: 2, neutrale: 0 } },
  { kind: 'cast', at: 0, names: ['Persona1', 'Persona2'] },
  { ...death, kind: 'crime', at: 1000, victim: 'Persona3', by: 'Persona1' },
  { ...death, kind: 'crime', at: 2000, victim: 'Persona4', by: null },
  { kind: 'gone', at: 3000, victim: 'Persona5' },
  { kind: 'best', at: 4000, title: 'Premio', text: 'per tutti', names: NAMES },
  { kind: 'numbers', at: 4000, items: [['Delitti', 2]] },
  { kind: 'end', at: 4000, winner: 'superstiti', names: NAMES.slice(2) },
];

test('nel film compaiono tutti, senza «e altri»', () => {
  const steps = filmSteps(story, cast);
  const show = (from: number, to?: number) => render(<>{steps.slice(from, to).map((s, i) => <div key={i}>{s.art}</div>)}</>).container.textContent!;
  const first = steps.findIndex((s) => s.text.includes('sorteggio'));
  const last = steps.findIndex((s) => s.text.startsWith('Titoli di coda'));
  for (const name of NAMES) {
    expect(show(0, first)).toContain(name);
    expect(show(last)).toContain(name);
  }
  expect(steps.map((s) => s.text).join(' ')).not.toMatch(/e altri/i);
});

test('i colpevoli si scoprono solo nell’ultimo atto', () => {
  const texts = filmSteps(story, cast).map((s) => s.text);
  const act = texts.findIndex((t) => t.startsWith('Ultimo atto'));
  const start = texts.findIndex((t) => t.includes('sorteggio'));
  expect(texts.slice(start, act).join(' ')).not.toMatch(/Persona[12]\b/);
  expect(texts[act + 1]).toBe('Persona1 era il Maniac. Ha ucciso Persona3.');
  expect(texts[act + 2]).toBe('Persona2 era il Maniac. Nessun delitto porta il suo nome.');
  expect(texts[act + 3]).toContain('Persona4');
});
