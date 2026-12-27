import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { told, When } from '../src/ui/When';

beforeAll(() => { HTMLDialogElement.prototype.showModal ??= function () { this.open = true; }; });
afterEach(cleanup);
const button = (name: string) => screen.getByRole('button', { name, hidden: true });
const now = new Date(2026, 11, 27, 21, 42).getTime();

test('data e ora si leggono come le direbbe una persona', () => {
  expect(told('2026-12-27T21:40', now)).toBe('Oggi, 21:40');
  expect(told('2026-12-26T09:05', now)).toBe('Ieri, 09:05');
  expect(told('2026-12-20T09:05', now)).toBe('dom 20 dicembre, 09:05');
});

test('si sceglie giorno e ora, mai nel futuro', () => {
  const pick = vi.fn();
  render(<When label="Data e ora" value="2026-12-27T21:42" max={now} onChange={pick} />);
  fireEvent.click(screen.getByText('Oggi, 21:42'));
  expect(button('lunedì 28 dicembre').hasAttribute('disabled')).toBe(true);
  fireEvent.click(button('Minuti: avanti'));
  expect(button('Va bene').hasAttribute('disabled')).toBe(true); // 21:45 non è ancora arrivata
  fireEvent.click(button('sabato 26 dicembre'));
  fireEvent.click(button('Ore: avanti'));
  fireEvent.click(button('Va bene'));
  expect(pick).toHaveBeenLastCalledWith('2026-12-26T22:45');
  fireEvent.click(screen.getByText('Oggi, 21:42'));
  fireEvent.click(button('Mese prima'));
  fireEvent.click(button('lunedì 30 novembre'));
  fireEvent.click(button('Va bene'));
  expect(pick).toHaveBeenLastCalledWith('2026-11-30T21:42');
});

test('un’ora sola gira intorno alla mezzanotte e si può anche scrivere', () => {
  const pick = vi.fn();
  render(<When clock label="Dalle" value="23:00" onChange={pick} />);
  fireEvent.click(screen.getByText('23:00'));
  fireEvent.click(button('Ore: avanti'));
  fireEvent.change(screen.getByRole('textbox', { name: 'Minuti', hidden: true }), { target: { value: '7' } });
  fireEvent.click(button('Va bene'));
  expect(pick).toHaveBeenCalledWith('00:07');
});
