import { createApi } from '../supabase/functions/_shared/api.ts';
import { DAY, suggestRoles } from '../supabase/functions/_shared/engine.ts';
import { memoryStore } from '../supabase/functions/_shared/store.ts';
import { getToken, setToken, useLocalServer } from './game/client';
import { read, write } from './storage';

// Prova senza server: la partita vive su questo telefono e si può guardare con gli occhi di chiunque.
const KEY = 'mm-demo';
const NAMES = ['Ada', 'Bruno', 'Carla', 'Dino', 'Elsa', 'Fabio', 'Gaia', 'Hugo'];
type Person = { name: string; token: string };

async function open(): Promise<Person[]> {
  const saved = JSON.parse(read(KEY) ?? 'null');
  const people: Person[] = saved?.people ?? [];
  const store = memoryStore(saved?.memory, (memory) => write(KEY, JSON.stringify({ memory, people })));
  const api = createApi({ store, masterPassword: 'mastermind-demo', pepper: 'demo' });
  const send = (body: string, token: string | null) => api(new Request('https://demo.invalid/', { method: 'POST', body, headers: token ? { authorization: `Bearer ${token}` } : {} }));
  useLocalServer(send);
  if (people.length) return people;

  const post = async (body: unknown, token: string | null = null) => (await send(JSON.stringify(body), token)).json();
  const { token: master } = await post({ type: 'login', name: 'Mastermind', code: 'mastermind-demo' });
  people.push({ name: 'Mastermind', token: master });
  let op = 0;
  const act = (action: unknown) => post({ type: 'act', action, opId: `demo${op++}` }, master);
  const { codes } = await act({ type: 'addPlayers', names: NAMES });
  await act({ type: 'assignRoles', counts: suggestRoles(NAMES.length) });
  for (const c of codes) people.push({ name: c.name, token: (await post({ type: 'login', name: c.name, code: c.code })).token });
  await act({ type: 'start', durationMs: 7 * DAY });
  return people;
}

export async function startDemo() {
  const bar = document.createElement('aside');
  bar.className = 'demo-bar';
  bar.setAttribute('aria-label', 'Demo');
  bar.innerHTML = '<label>Demo: guardi come <select></select></label>';
  const select = bar.querySelector('select')!;
  const fill = (people: Person[]) => {
    select.replaceChildren(...people.map((p) => new Option(p.name, p.token)), new Option('Ricomincia', 'reset'));
    if (!people.some((p) => p.token === getToken())) setToken(people[0].token);
    select.value = getToken()!;
  };
  fill(await open());
  select.onchange = async () => {
    if (select.value === 'reset') {
      write(KEY, null);
      fill(await open());
    } else setToken(select.value);
    location.hash = '#/gioco';
    dispatchEvent(new Event('mm-session'));
  };
  document.body.prepend(bar);
}
