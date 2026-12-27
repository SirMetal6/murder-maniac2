import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import type { FormEvent } from 'react';
import { afterEach, expect, test, vi } from 'vitest';
import { isWanted, startMotion } from '../src/ui/motion';
import { isBusy } from '../src/ui/version';
import { App, routeFrom } from '../src/App';
import { ROLES } from '../src/content/game';
import { Home } from '../src/pages/Home';
import { UPDATES } from '../src/content/updates';
import { UpdatesPage } from '../src/pages/Updates';
import { Lineup } from '../src/ui/Lineup';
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

test('la home mostra un ruolo solo, e pescando ne esce sempre un altro', () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0); // pesca sempre il successivo
  render(<Home />);
  expect(screen.getByRole('heading', { level: 1 }).textContent).toContain('Murder Maniac');
  const button = screen.getByRole('button', { name: 'Mostra un altro ruolo' });
  // Cercare tra tutti gli elementi venti volte per pescata è troppo lento sui computer carichi.
  const shown = () => {
    const text = document.body.textContent!;
    return ROLES.filter((r) => text.includes(r.detail));
  };
  const seen = new Set<string>();
  for (let i = 0; i < ROLES.length; i++) {
    const [role, ...others] = shown();
    expect(others).toEqual([]);
    seen.add(role.id);
    fireEvent.click(button);
    expect(shown()[0].id).not.toBe(role.id);
  }
  expect(seen.size).toBe(ROLES.length);
  const last = shown()[0].id;
  random.mockReturnValue(0.9999); // anche al limite non ripete
  fireEvent.click(button);
  expect(shown()[0].id).not.toBe(last);
  random.mockRestore();
  expect(screen.queryByText('Spegni la luce')).toBeNull();
});

test('gli aggiornamenti hanno la loro pagina, dal più recente', () => {
  expect(routeFrom('#/novita')).toBe('updates');
  expect(routeFrom('#/video')).toBe('videos');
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

test('dalle impostazioni si spengono intro, schermate e animazioni, e la scelta resta', () => {
  startMotion();
  HTMLDialogElement.prototype.showModal ??= function () { this.open = true; };
  const open = () => { render(<App />); const skip = screen.queryByText('Salta'); if (skip) fireEvent.click(skip); fireEvent.click(screen.getByRole('button', { name: 'Impostazioni' })); };
  open();
  fireEvent.click(screen.getByRole('switch', { name: /Intro/, hidden: true }));
  expect(isWanted('mm-intro')).toBe(false);
  expect(isWanted('mm-passage')).toBe(true);
  fireEvent.click(screen.getByRole('switch', { name: /Tutte le animazioni/, hidden: true }));
  expect(document.documentElement.dataset.motion).toBe('off');
  cleanup();
  open();
  expect(screen.getByRole('switch', { name: /Intro/, hidden: true }).getAttribute('aria-checked')).toBe('false');
  fireEvent.click(screen.getByRole('switch', { name: /Tutte le animazioni/, hidden: true }));
  expect(document.documentElement.dataset.motion).toBe('on');
});

test('un aggiornamento aspetta se qualcuno sta scrivendo', () => {
  render(<input aria-label="Messaggio" />);
  expect(isBusy()).toBe(false);
  fireEvent.change(screen.getByLabelText('Messaggio'), { target: { value: 'Ci sono' } });
  expect(isBusy()).toBe(true);
});

test('sul manifesto escono ruoli a caso, mai doppi, e prima o poi tutti', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const { container, unmount } = render(<Lineup />);
    const cast = [...container.querySelectorAll<HTMLElement>('.spot')].map((e) => e.dataset.role!);
    expect(new Set(cast).size).toBe(7);
    cast.forEach((id) => seen.add(id));
    unmount();
  }
  expect(seen.size).toBe(ROLES.length);
});
