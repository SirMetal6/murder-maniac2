import { useCallback, useEffect, useRef, useState } from 'react';
import type { NewCode } from '../../supabase/functions/_shared/api.ts';
import type { Action } from '../../supabase/functions/_shared/types.ts';
import type { View } from '../../supabase/functions/_shared/views.ts';
import { ApiError, request, setToken } from './client';
import { disablePush, refreshPush } from './notify';

const EVERY = 10_000;

export type SiteAction = Exclude<Action, { type: 'addPlayers' | 'setCode' }> | { type: 'addPlayers'; names: string[] } | { type: 'renewCode'; id: string };
export type Act = (action: SiteAction) => Promise<{ ok: boolean; codes?: NewCode[] }>;

export function useGame(onExit: () => void) {
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useRef(new Set<string>());
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const started = useRef(0);
  const shown = useRef(0);
  const exit = useRef(onExit);
  exit.current = onExit;

  const run = useCallback(async (body: unknown) => {
    const turn = ++started.current;
    try {
      const data = await request(body);
      setOffline(false);
      // Una risposta partita prima di quella già mostrata è vecchia.
      if (data.view && turn > shown.current) {
        shown.current = turn;
        setView(data.view);
      }
      return data;
    } catch (e) {
      const err = e as ApiError;
      setOffline(err.status === 0);
      if (err.status === 401) {
        setToken(null);
        exit.current();
      }
      throw err;
    }
  }, []);

  useEffect(() => {
    const refresh = () => document.visibilityState === 'visible' && pending.current.size === 0 && void run({ type: 'state' }).catch(() => {});
    refresh();
    void refreshPush();
    const timer = setInterval(refresh, EVERY);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [run]);

  const act: Act = useCallback(async (action) => {
    // Lo stesso tocco ripetuto non conta; azioni diverse si mettono in fila.
    const same = JSON.stringify(action);
    if (pending.current.has(same)) return { ok: false };
    pending.current.add(same);
    setBusy(true);
    setError('');
    const turn = queue.current.then(async () => {
      try {
        const { codes } = await run({ type: 'act', action, opId: crypto.randomUUID() });
        return { ok: true, codes };
      } catch (e) {
        setError((e as Error).message);
        return { ok: false };
      } finally {
        pending.current.delete(same);
        setBusy(pending.current.size > 0);
      }
    });
    queue.current = turn;
    return turn;
  }, [run]);

  const logout = useCallback(async () => {
    await disablePush().catch(() => {});
    await request({ type: 'logout' }).catch(() => {});
    setToken(null);
    exit.current();
  }, []);

  return { view, error, offline, busy, act, logout, clearError: () => setError('') };
}
