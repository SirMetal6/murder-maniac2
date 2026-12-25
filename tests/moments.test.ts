import { expect, test } from 'vitest';
import type { PlayerView } from '../supabase/functions/_shared/views.ts';
import { moments } from '../src/game/Moment';

const news = (id: string, kind: string, place: string | null) => ({ id, kind, victim: { id: 'c', name: 'Carla', words: null }, title: '', text: '', weapon: null, time: 1, place });
test('chi è tornato in vita ed è morto di nuovo compare una volta, con l’ultima notizia', () => {
  const view = { game: { status: 'running', pausedAt: null }, me: { id: 'me', vote: null }, players: [{ id: 'c', alive: false }], bulletins: [news('due', 'shot', 'Terrazza'), news('uno', 'crime', null)], blackout: null, intel: { active: [] }, tribunal: { open: false, openedAt: null } } as unknown as PlayerView;
  expect(moments(view, () => false)).toMatchObject([{ kind: 'shot', names: ['Carla'], ids: ['due', 'uno'], place: 'Terrazza' }]);
});
