import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { Choose, texts } from '../src/ui/Choose';

beforeAll(() => { HTMLDialogElement.prototype.showModal ??= function () { this.open = true; }; HTMLDialogElement.prototype.close ??= function () { this.open = false; }; });
afterEach(cleanup);

const list = texts([['a', 'Ada'], ['b', 'Bruno']]);
const Form = ({ onSubmit }: { onSubmit: () => void }) => {
  const [value, setValue] = useState('');
  return <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }}><Choose required label="Vittima" value={value} options={list} onChange={setValue} /><button>Invia</button></form>;
};

test('si sceglie dentro il gioco, e senza scelta il modulo non parte', () => {
  const sent = vi.fn();
  const { container } = render(<Form onSubmit={sent} />);
  expect(container.querySelector('select')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Invia' }));
  expect(sent).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('button', { name: 'Vittima Scegli' }));
  fireEvent.click(screen.getByRole('button', { name: 'Bruno' }));
  expect(screen.getByRole('button', { name: 'Vittima Bruno' })).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Invia' }));
  expect(sent).toHaveBeenCalledOnce();
});
