import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, test } from 'vitest';
import { Avatar } from '../src/ui/Avatar';

test('cambiando occhi, occhi e palpebre ripartono insieme', () => {
  (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  const box = document.createElement('div');
  const root = createRoot(box);
  const show = (eyes: number) => act(() => root.render(<Avatar look={{ hat: 0, hair: 0, eyes, mouth: 0, wear: 0, color: 0 }} />));
  // 5: felici, senza palpebre. Le palpebre che nascono dopo gli occhi andrebbero fuori tempo.
  show(5);
  const before = box.querySelector('.eyes');
  show(0);
  expect(box.querySelector('.lids')).not.toBeNull();
  expect(box.querySelector('.eyes')).not.toBe(before);
  act(() => root.unmount());
});
