import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { ROLES } from '../src/content/game';
import { GAME_VIDEOS, ROLE_VIDEOS, MATCH_VIDEO, seconds, VIDEOS } from '../src/content/videos';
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
    expect(seconds(v)).toBeLessThanOrEqual(v === MATCH_VIDEO ? 150 : 65);
    for (const s of v.steps) expect(s.text.length).toBeLessThanOrEqual(110);
  }
});

test('il video va avanti da solo quando la barra finisce, si ferma alla fine e si rivede', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  const { container } = render(<VideoPlayer id="sceriffo" onChange={() => {}} onClose={() => {}} />);
  const steps = ROLE_VIDEOS[0].steps;
  for (const s of steps) { expect(screen.getByText(s.text)).toBeTruthy(); fireEvent(container.querySelector('.video-time i')!, new Event('AnimationEvent' in window ? 'animationend' : 'webkitAnimationEnd', { bubbles: true })); }
  expect(container.querySelector('.video-time i')).toBeNull();
  fireEvent.click(screen.getByRole('button', { name: 'Rivedi il video', hidden: true }));
  expect(screen.getByText(steps[0].text)).toBeTruthy();
  vi.unstubAllGlobals();
});
