import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { ROLES } from '../src/content/game';
import { GAME_VIDEOS, lasts, ROLE_VIDEOS, MATCH_VIDEO, seconds, TUTORIAL, VIDEOS } from '../src/content/videos';
import { VideoPlayer } from '../src/ui/Videos';

beforeAll(() => { HTMLDialogElement.prototype.showModal ??= function () { this.open = true; }; HTMLDialogElement.prototype.close ??= function () { this.open = false; }; });
afterEach(cleanup);

test('ogni ruolo ha il suo video, e nessuno è troppo corto o troppo lungo', () => {
  expect(ROLE_VIDEOS.map((v) => v.id)).toEqual(ROLES.map((r) => r.id));
  expect(new Set(VIDEOS.map((v) => v.id)).size).toBe(VIDEOS.length);
  expect(GAME_VIDEOS).toHaveLength(9);
  expect(VIDEOS.at(-1)).toBe(MATCH_VIDEO);
  for (const v of VIDEOS) {
    expect(v.steps.length).toBeGreaterThanOrEqual(4);
    expect(seconds(v)).toBeLessThanOrEqual(v === MATCH_VIDEO || v.id === TUTORIAL ? 150 : 75);
    // Sono video veri: i colori cambiano e i cartellini accompagnano le scene.
    expect(new Set(v.steps.map((x) => x.field)).size).toBeGreaterThan(2);
    expect(v.steps.filter((x) => x.pop).length).toBeGreaterThanOrEqual(2);
    for (const s of v.steps) expect(s.text.length).toBeLessThanOrEqual(110);
  }
});

test('il video scorre da solo, si salta con la barra, si ferma alla fine e si rivede', () => {
  vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'setTimeout', 'clearTimeout'] });
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  render(<VideoPlayer id="sceriffo" onChange={() => {}} onClose={() => {}} />);
  const steps = ROLE_VIDEOS[0].steps;
  for (const s of steps) { expect(screen.getByText(s.text)).toBeTruthy(); act(() => { vi.advanceTimersByTime(lasts(s) + 20); }); }
  fireEvent.click(screen.getByRole('button', { name: 'Rivedi il video', hidden: true }));
  expect(screen.getByText(steps[0].text)).toBeTruthy();
  fireEvent.change(screen.getByRole('slider', { hidden: true }), { target: { value: String(Math.ceil(lasts(steps[0]) / 1000) + 1) } });
  expect(screen.getByText(steps[1].text)).toBeTruthy();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
