import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { ROLE_VIDEOS } from '../src/content/videos';
import { VideoPlayer } from '../src/ui/Videos';

beforeAll(() => { HTMLDialogElement.prototype.showModal ??= function () { this.open = true; }; HTMLDialogElement.prototype.close ??= function () { this.open = false; }; });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

test('dal fascicolo il video del ruolo finisce e riporta al fascicolo', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const close = vi.fn();
  render(<VideoPlayer id="medico" back="Torna al fascicolo" onClose={close} />);
  const more = screen.getByRole('button', { name: 'Scena successiva', hidden: true });
  for (let i = 1; i < ROLE_VIDEOS.find((v) => v.id === 'medico')!.steps.length; i++) fireEvent.click(more);
  expect(screen.queryByText(/Prossimo/)).toBeNull();
  fireEvent.click(screen.getByText('Torna al fascicolo'));
  expect(close).toHaveBeenCalled();
});
