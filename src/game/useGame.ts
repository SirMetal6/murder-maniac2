import { useCallback, useEffect, useRef, useState } from 'react';
import type { NewCode } from '../../supabase/functions/_shared/api.ts';
import type { Action } from '../../supabase/functions/_shared/types.ts';
import type { View } from '../../supabase/functions/_shared/views.ts';
import { mergeChat } from './Chat';
import { ApiError, request, setToken } from './client';
import { listen } from './live';
import { disablePush, refreshPush } from './notify';

const EVERY = 10_000;
/** Quando le novità arrivano da sole, il controllo serve solo per sicurezza. */
const CALM = 30_000;
/** Con la chat aperta si aggiorna più spesso. */
const FAST = 3_000;

export type SiteAction = Exclude<Action, { type: 'addPlayers' | 'setCode' }> | { type: 'addPlayers'; names: string[] } | { type: 'renewCode'; id: string };
/** quiet: in sottofondo, senza bloccare i pulsanti né mostrare errori. */
export type Act = (action: SiteAction, quiet?: boolean) => Promise<{ ok: boolean; codes?: NewCode[]; error?: string }>;

export function useGame(onExit: () => void) {
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState('');
  const [offline, setOffline] = useState(false);
  const [busy, setBusy] = useState(false);
  const pending = useRef(new Set<string>());
  /** Solo le azioni di chi tocca: quelle in sottofondo non devono spegnere i pulsanti. */
  const loud = useRef(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const started = useRef(0);
  const shown = useRef(0);
  const chat = useRef<View['chat'] | undefined>(undefined);
  const [fast, setFast] = useState(false);
  const [live, setLive] = useState(false);
  const news = useRef<() => void>(() => {});
  const exit = useRef(onExit);
  exit.current = onExit;

  const run = useCallback(async (body: Record<string, unknown>) => {
    const turn = ++started.current;
    try {
      const data = await request({ ...body, chat: chat.current && { rev: chat.current.rev, seq: chat.current.messages.at(-1)?.seq ?? 0 } });
      setOffline(false);
      // Una risposta partita prima di quella già mostrata è vecchia.
      if (data.view && turn > shown.current) {
        shown.current = turn;
        chat.current = mergeChat(chat.current, data.view.chat);
        setView({ ...data.view, chat: chat.current });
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
    // Più novità insieme valgono una richiesta sola.
    let soon: ReturnType<typeof setTimeout> | undefined;
    news.current = () => {
      clearTimeout(soon);
      soon = setTimeout(refresh, 150 + Math.random() * 350);
    };
    refresh();
    const timer = setInterval(refresh, live ? CALM : fast ? FAST : EVERY);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(timer);
      clearTimeout(soon);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [run, fast, live]);
  useEffect(() => (import.meta.env.VITE_DEMO ? undefined : listen(() => news.current(), setLive)), []);
  useEffect(() => void refreshPush(), []);

  const act: Act = useCallback(async (action, quiet = false) => {
    // Lo stesso tocco ripetuto non conta; azioni diverse si mettono in fila.
    const same = JSON.stringify(action);
    if (pending.current.has(same)) return { ok: false };
    pending.current.add(same);
    if (!quiet) {
      loud.current++;
      setBusy(true);
      setError('');
    }
    const turn = queue.current.then(async () => {
      try {
        const { codes } = await run({ type: 'act', action, opId: crypto.randomUUID() });
        return { ok: true, codes };
      } catch (e) {
        if (!quiet) setError((e as Error).message);
        return { ok: false, error: (e as Error).message };
      } finally {
        pending.current.delete(same);
        if (!quiet) setBusy(--loud.current > 0);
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

  /** Dopo una copia ripristinata si riparte dalla situazione nuova. */
  const reload = useCallback(() => run({ type: 'state' }).then(() => {}, () => {}), [run]);

  return { reload, view, error, offline, busy, act, logout, setFast, clearError: () => setError('') };
}
