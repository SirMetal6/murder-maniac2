import postgres from 'npm:postgres@4.3.0';
import { createApi } from '../_shared/api.ts';
import { SCHEMA } from '../_shared/schema.ts';
import { sqlStore } from '../_shared/store.ts';

const need = (name: string) => {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Manca ${name}`);
  return value;
};

const sql = postgres(need('SUPABASE_DB_URL'), { prepare: false, max: 3 });
await sql.unsafe(SCHEMA);

// Il database richiama la funzione ogni minuto, così bollettini e scadenze partono anche con le app chiuse.
let timer = false;
try {
  const url = `${need('SUPABASE_URL')}/functions/v1/api`;
  await sql`create extension if not exists pg_cron`;
  await sql`create extension if not exists pg_net`;
  const call = `select net.http_post(url := '${url}', body := '{"type":"tick"}'::jsonb)`;
  await sql`select cron.schedule('murder-tick', '* * * * *', ${call})`;
  await sql`select cron.schedule('murder-pulizia', '17 4 * * *', ${"delete from cron.job_run_details where end_time < now() - interval '1 day'"})`;
  timer = true;
} catch (error) {
  console.error('Controllo a ogni minuto non attivo:', error);
}

// Avvisi immediati alle app aperte. Se mancano le chiavi, le app continuano a controllare da sole.
const [base, anon, service] = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'].map((k) => Deno.env.get(k) ?? '');
const live = base && anon && service ? {
  url: `${base.replace(/^http/, 'ws')}/realtime/v1/websocket`,
  key: anon,
  ping: async (topic: string) => {
    const res = await fetch(`${base}/realtime/v1/api/broadcast`, {
      method: 'POST',
      headers: { apikey: service, authorization: `Bearer ${service}`, 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ topic, event: 'novita', payload: {}, private: false }] }),
      signal: AbortSignal.timeout(5_000),
    });
    await res.body?.cancel();
    if (!res.ok) throw new Error(`Avviso immediato non riuscito: ${res.status}`);
  },
} : undefined;

declare const EdgeRuntime: { waitUntil(work: Promise<unknown>): void } | undefined;

Deno.serve(
  createApi({
    store: sqlStore((text, params) => sql.unsafe(text, params as never[]) as never),
    masterPassword: Deno.env.get('MASTER_PASSWORD') ?? '',
    pepper: need('CODE_PEPPER'),
    timer: () => timer,
    address: base && `${base}/functions/v1/api`,
    live,
    later: (work) => (typeof EdgeRuntime === 'undefined' ? work : EdgeRuntime.waitUntil(work)),
  }),
);
