import { expect, test } from 'vitest';
import type { PlayerView } from '../supabase/functions/_shared/views.ts';
import { secrets } from '../src/game/Acts';
import { moments } from '../src/game/Moment';

const players = [{ id: 'a', name: 'Ada', alive: true }, { id: 'b', name: 'Bruno', alive: true }, { id: 'c', name: 'Carla', alive: false }];
const make = (me: object, more: object = {}) => ({ now: 100, game: { status: 'running', pausedAt: null }, players, bulletins: [], blackout: null, intel: { active: [] }, tribunal: { open: false, openedAt: null }, ...more, me: { id: 'a', vote: null, alive: true, saved: null, blockedUntil: null, findings: [], watches: [], prey: null, ...me } }) as unknown as PlayerView;
const bulletin = (b: object) => ({ id: 'n1', kind: 'verdict', title: '', text: '', victim: null, weapon: null, time: null, place: null, ...b });
const never = () => false;

test('il sabotaggio ha la sua scena, una volta sola, e non dice il ruolo', () => {
  const view = make({ blockedUntil: 5000, role: 'medico' });
  expect(moments(view, never)).toEqual([{ kind: 'jam', ids: ['jam5000'] }]);
  expect(moments(view, (id) => id === 'jam5000')).toEqual([]);
});

test('il testamento e l’obiezione arrivano a tutti, dal bollettino', () => {
  const will = bulletin({ kind: 'crime', victim: { id: 'c', name: 'Carla', words: null }, text: 'Dal testamento: Ada, Carla e Bruno. Uno di loro è un Maniac.' });
  expect(moments(make({}, { bulletins: [will] }), never).map((m) => m.kind)).toEqual(['crime', 'will']);
  expect(moments(make({}, { bulletins: [will] }), never)[1]).toMatchObject({ names: ['Ada', 'Carla', 'Bruno'], ids: ['will-n1'] });
  const saved = bulletin({ text: 'Il Tribunale si chiude senza una condanna. Un Avvocato ha dimezzato i voti contro Bruno.' });
  expect(moments(make({}, { bulletins: [saved] }), never)).toEqual([{ kind: 'defense', ids: ['def-n1'], name: 'Bruno' }]);
  // Chi viene condannato lo stesso: prima l'obiezione, poi la condanna.
  const lost = bulletin({ victim: { id: 'c', name: 'Carla', words: null }, text: 'Il Tribunale ha deciso. Un Avvocato ha dimezzato i voti contro Carla.' });
  expect(moments(make({}, { bulletins: [lost] }), never).map((m) => m.kind)).toEqual(['defense', 'verdict']);
});

test('nel fascicolo: scoperte, spioncino e bersaglio, solo se non già visti', () => {
  const view = make({ role: 'becchino', findings: [{ id: 'f1', at: 1, kind: 'role', who: 'c', role: 'spia' }], watches: [{ id: 'w1', target: 'b', at: 1, until: 9, moved: true }, { id: 'w2', target: 'c', at: 1, until: 9, moved: false }], prey: 'b' });
  expect(secrets(view, never)).toEqual([
    { ids: ['prey-b'], show: { kind: 'prey', who: 'b' } },
    { ids: ['act-f1'], show: { kind: 'exhume', who: 'c', role: 'spia' } },
    { ids: ['moved-w1'], show: { kind: 'moved', who: 'b' } },
  ]);
  expect(secrets(view, () => true)).toEqual([]);
  // Chi non è più in partita non ha una scena.
  expect(secrets(make({ prey: 'zz' }), never)).toEqual([]);
});

test('la vittoria di Giullare e Cacciatore si festeggia solo nel fascicolo', () => {
  const view = make({ role: 'giullare', jester: true, alive: false });
  expect(secrets(view, never)).toEqual([{ ids: ['won-a'], show: { kind: 'win', role: 'giullare' } }]);
  expect(moments(view, never)).toEqual([]);
});
