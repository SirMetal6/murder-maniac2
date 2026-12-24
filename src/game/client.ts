import type { ApiReply } from '../../supabase/functions/_shared/api.ts';
import { read, write } from '../storage';

type Send = (body: string, token: string | null) => Promise<Response>;

const KEY = 'mm-token';
const url = import.meta.env.VITE_API_URL;
let send: Send | null = url
  ? (body, token) => fetch(url, { method: 'POST', body, headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) }, signal: AbortSignal.timeout(15_000) })
  : null;

/** La demo risponde dal telefono, senza rete. */
export const useLocalServer = (local: Send) => {
  send = local;
};
export const isReady = () => send !== null;

export const getToken = () => read(KEY);
export const setToken = (token: string | null) => write(KEY, token);

export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export async function request(body: unknown): Promise<ApiReply> {
  let res: Response;
  try {
    res = await send!(JSON.stringify(body), getToken());
  } catch {
    throw new ApiError('Nessuna connessione. Riprova tra poco.', 0);
  }
  const data: ApiReply = await res.json().catch(() => ({ error: 'Risposta non valida. Riprova.' }));
  if (!res.ok || data.error) throw new ApiError(data.error ?? 'Qualcosa non ha funzionato. Riprova.', res.status);
  return data;
}
