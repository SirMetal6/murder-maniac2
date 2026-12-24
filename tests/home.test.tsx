import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { App, routeFrom } from '../src/App';
import { ROLES } from '../src/content/game';
import { Home } from '../src/pages/Home';
import { ALL, strike } from '../src/ui/lights';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
  delete document.documentElement.dataset.motion;
});

test('gli indirizzi sconosciuti portano alla home', () => {
  expect(routeFrom('#/entra')).toBe('enter');
  for (const hash of ['', '#', '#/', '#/boh', '#regole']) expect(routeFrom(hash)).toBe('home');
});

test('al buio muore sempre un superstite, mai il Maniac', () => {
  for (const random of [() => 0, () => 0.5, () => 0.9999]) {
    let alive = ALL;
    for (let left = 6; left >= 1; left--) {
      const { victim, alive: next } = strike(alive, random);
      expect(victim).not.toBe('maniac');
      expect(alive).toContain(victim);
      expect(next).toHaveLength(left);
      alive = next;
    }
    expect(alive).toEqual(['maniac']);
  }
});

test('spegnere la luce annuncia una vittima, e alla fine si ricomincia', () => {
  vi.useFakeTimers();
  render(<Home />);
  const status = screen.getByRole('status');
  for (let i = 0; i < 6; i++) {
    const button = screen.getByRole('button', { name: 'Spegni la luce' });
    fireEvent.click(button);
    fireEvent.click(button); // un doppio tocco vale una volta sola
    act(() => void vi.runAllTimers());
    expect(document.querySelectorAll('.lineup .dead')).toHaveLength(i + 1);
  }
  expect(status.textContent).toMatch(/solo il Maniac/);
  fireEvent.click(screen.getByRole('button', { name: 'Ricomincia' }));
  expect(document.querySelectorAll('.lineup .dead')).toHaveLength(0);
});

test('la home ha un solo titolo principale e racconta tutti i ruoli', () => {
  render(<Home />);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Murder Maniac');
  for (const role of ROLES) {
    expect(screen.getByRole('heading', { name: role.name })).toBeTruthy();
    expect(screen.getByText(role.detail)).toBeTruthy();
  }
});

test('le animazioni si fermano e la scelta resta', () => {
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Ferma le animazioni' }));
  expect(document.documentElement.dataset.motion).toBe('off');
  cleanup();
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Riattiva le animazioni' }));
  expect(document.documentElement.dataset.motion).toBe('on');
});
