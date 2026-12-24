import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test } from 'vitest';
import { routeFrom } from '../src/App';
import { ROLES } from '../src/content/game';
import { Home } from '../src/pages/Home';
import { RoleCard } from '../src/ui/RoleCard';

afterEach(cleanup);

test('gli indirizzi sconosciuti portano alla home', () => {
  expect(routeFrom('#/entra')).toBe('enter');
  for (const hash of ['', '#', '#/', '#/boh', '#regole']) expect(routeFrom(hash)).toBe('home');
});

test('il fascicolo nasconde il ruolo finché resta chiuso', async () => {
  const user = userEvent.setup();
  render(<Home />);
  const button = screen.getByRole('button', { name: /tocca per aprire/i });
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(screen.queryByTestId('dossier-role')).toBeNull();

  button.focus();
  await user.keyboard('{Enter}');
  const name = screen.getByTestId('dossier-role').textContent;
  expect(ROLES.map((r) => r.name)).toContain(name);
  const close = screen.getByRole('button', { name: /tocca per chiudere/i });
  expect(close.getAttribute('aria-expanded')).toBe('true');

  await user.keyboard('{Enter}');
  expect(screen.queryByTestId('dossier-role')).toBeNull();
});

test('una scheda ruolo si apre con la barra spaziatrice', async () => {
  const user = userEvent.setup();
  const role = ROLES[0];
  render(<RoleCard role={role} />);
  const button = screen.getByRole('button', { name: new RegExp(role.name) });
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(screen.getByText(role.detail).closest('[hidden]')).not.toBeNull();
  button.focus();
  await user.keyboard(' ');
  expect(button.getAttribute('aria-expanded')).toBe('true');
  expect(screen.getByText(role.detail).closest('[hidden]')).toBeNull();
});

test('la home ha un solo titolo principale e tutti i ruoli', () => {
  render(<Home />);
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  for (const role of ROLES) expect(screen.getByRole('button', { name: new RegExp(role.name) })).toBeTruthy();
});
