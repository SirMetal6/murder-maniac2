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

Deno.serve(
  createApi({
    store: sqlStore((text, params) => sql.unsafe(text, params as never[]) as never),
    masterPassword: Deno.env.get('MASTER_PASSWORD') ?? '',
    pepper: need('CODE_PEPPER'),
  }),
);
