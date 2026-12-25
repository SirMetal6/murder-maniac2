// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

const waiting: ((v: unknown) => void)[] = [];
vi.mock('../src/game/client', () => ({ ApiError: class extends Error {}, setToken: () => {}, request: (b: { type: string }) => (b.type === 'act' ? new Promise((r) => waiting.push(r)) : Promise.resolve({})) }));
vi.mock('../src/game/notify', () => ({ disablePush: async () => {}, refreshPush: async () => {} }));

test('un salvataggio in sottofondo non lascia spenti i pulsanti', async () => {
  const { useGame } = await import('../src/game/useGame');
  const { result } = renderHook(() => useGame(() => {}));
  await act(async () => void result.current.act({ type: 'log', text: 'uno' }));
  expect(result.current.busy).toBe(true);
  await act(async () => void result.current.act({ type: 'seen', ids: ['x'] }, true));
  await act(async () => waiting[0]({}));
  expect(result.current.busy).toBe(false);
  await act(async () => waiting[1]({}));
  expect(result.current.busy).toBe(false);
});
