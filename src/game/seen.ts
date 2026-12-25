import { useState } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { read, write } from '../storage';
import type { Act } from './useGame';

const KEY = 'mm-news-seen';
type Memory = [who: string, ids: string[]][];
const load = (): Memory => {
  try {
    const saved = JSON.parse(read(KEY) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export type Seen = { has: (id: string) => boolean; mark: (ids: string[]) => void };

/** Scene già viste: le ricorda subito il telefono, e il server per tutti gli altri telefoni. */
export function useSeen(view: PlayerView, act: Act): Seen {
  const [, refresh] = useState(0);
  const { me, game } = view;
  const who = `${me.id}:${game.id}`;
  const local = load().find(([w]) => w === who)?.[1] ?? [];
  // Come si ricordavano ruolo e morte prima che lo facesse il server.
  const before = (id: string) => (id === `role-${me.role}` && read('mm-role-seen') === `${who}:${me.role}`) || (id.startsWith('death-') && read('mm-death-seen') === who);
  return {
    has: (id) => me.seen.includes(id) || local.includes(id) || before(id),
    mark: (ids) => {
      const fresh = ids.filter((id) => !me.seen.includes(id) && !local.includes(id));
      if (!fresh.length) return;
      write(KEY, JSON.stringify([[who, [...local, ...fresh].slice(-300)], ...load().filter(([w]) => w !== who)].slice(0, 12)));
      refresh((n) => n + 1);
      void act({ type: 'seen', ids: fresh.slice(0, 50) }, true);
    },
  };
}
