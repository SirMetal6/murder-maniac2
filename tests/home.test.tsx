import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { FormEvent } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { App, routeFrom } from '../src/App';
import { ROLES } from '../src/content/game';
import { Home } from '../src/pages/Home';
import { RolesPage } from '../src/pages/Roles';
import { UPDATES } from '../src/content/updates';
import { UpdatesPage } from '../src/pages/Updates';
import { startSubmit } from '../src/ui/submit';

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

test('la home è una schermata sola: si entra o si va a leggere', () => {
  render(<Home />);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Murder Maniac');
  expect(screen.getAllByRole('link').map((a) => [a.textContent, routeFrom(a.getAttribute('href')!)])).toEqual([['Entra in partita', 'enter'], ['Come si gioca', 'howto'], ['I ruoli', 'roles'], ['Classifica', 'ranking'], ['Novità', 'updates']]);
});

test('i ruoli si vedono uno alla volta, e pescando ne esce sempre un altro', () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0); // pesca sempre il successivo
  render(<RolesPage />);
  const shown = () => ROLES.filter((r) => screen.queryByText(r.detail));
  const seen = new Set<string>();
  for (let i = 0; i < ROLES.length; i++) {
    const [role, ...others] = shown();
    expect(others).toEqual([]);
    seen.add(role.id);
    fireEvent.click(screen.getByRole('button', { name: 'Pesca un ruolo' }));
    expect(shown()[0].id).not.toBe(role.id);
  }
  expect(seen.size).toBe(ROLES.length);
  const last = shown()[0].id;
  random.mockReturnValue(0.9999); // anche al limite non ripete
  fireEvent.click(screen.getByRole('button', { name: 'Pesca un ruolo' }));
  expect(shown()[0].id).not.toBe(last);
  random.mockRestore();
  expect(screen.queryByText('Spegni la luce')).toBeNull();
});

test('gli aggiornamenti hanno la loro pagina, dal più recente', () => {
  expect(routeFrom('#/novita')).toBe('updates');
  render(<UpdatesPage />);
  expect(screen.getAllByRole('article')).toHaveLength(UPDATES.length);
  const dates = UPDATES.map((u) => u.date);
  expect(dates).toEqual([...dates].sort().reverse());
});

test('un modulo si invia anche dove il browser blocca l’invio', () => {
  startSubmit();
  const sent = vi.fn((e: FormEvent) => e.preventDefault());
  render(<form onSubmit={sent}><input required aria-label="Domanda" /><button>Invia</button><button type="button">Altro</button></form>);
  const native = vi.fn();
  document.addEventListener('click', (e) => native(e.defaultPrevented), { once: true });
  fireEvent.click(screen.getByText('Invia'));
  expect(sent).not.toHaveBeenCalled(); // manca la domanda
  expect(native).toHaveBeenCalledWith(true); // il browser non deve inviare niente
  fireEvent.change(screen.getByLabelText('Domanda'), { target: { value: 'Chi?' } });
  fireEvent.click(screen.getByText('Altro'));
  fireEvent.click(screen.getByText('Invia'));
  expect(sent).toHaveBeenCalledTimes(1);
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
