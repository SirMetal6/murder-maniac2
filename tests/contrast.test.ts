import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const css = readFileSync('src/styles/tokens.css', 'utf8');
const token = (name: string) => {
  const hex = css.match(new RegExp(`--${name}:\\s*#([0-9a-f]{6})`, 'i'))?.[1];
  if (!hex) throw new Error(`Colore mancante: ${name}`);
  return hex;
};
const luminance = (hex: string) => {
  const [r, g, b] = [0, 2, 4]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(token(a)), luminance(token(b))].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const roles = ['sceriffo', 'giudice', 'spia', 'celebrita', 'sindaco', 'superstite', 'medico', 'becchino', 'giornalista', 'sensitiva', 'notaio', 'avvocato', 'barista', 'portinaia', 'giullare', 'cacciatore'];
const pairs = [
  ['cream', 'night'],
  ['muted', 'night'],
  ['cream', 'red'],
  ['cream', 'red-hover'],
  ['cream', 'role-ventriloquo'],
  ['cream', 'role-sabotatore'],
  ['cream', 'role-falsario'],
  ['cream', 'ink'],
  ['ink', 'cream'],
  ['ink-soft', 'cream'],
  ...roles.map((r) => ['ink', `role-${r}`]),
];

test.each(pairs)('%s su %s si legge bene', (fg, bg) => {
  expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
});
