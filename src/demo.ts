import { createApi } from '../supabase/functions/_shared/api.ts';
import { DAY } from '../supabase/functions/_shared/engine.ts';
import type { StoryScene } from '../supabase/functions/_shared/film.ts';
import { FACTION } from '../supabase/functions/_shared/roles.ts';
import type { Faction } from '../supabase/functions/_shared/types.ts';
import type { Match } from '../supabase/functions/_shared/ranking.ts';
import { ROLE_IDS } from '../supabase/functions/_shared/roles.ts';
import { memoryStore } from '../supabase/functions/_shared/store.ts';
import { getToken, setToken, useLocalPhotos, useLocalServer } from './game/client';
import type { RoleId } from './content/game';
import { read, write } from './storage';

// Prova senza server: la partita vive su questo telefono e si può guardare con gli occhi di chiunque.
const KEY = 'mm-demo-6';
const NAMES = ['Ada', 'Bruno', 'Carla', 'Dino', 'Elsa', 'Fabio', 'Gaia', 'Hans', 'Irma', 'Leo', 'Mina', 'Nico', 'Olga', 'Pino', 'Rita', 'Siro', 'Tina', 'Ugo', 'Vera', 'Zeno', 'Alba'];
// Un personaggio per ruolo e due Maniac, così si prova tutto.
const COUNTS = Object.fromEntries(ROLE_IDS.map((id) => [id, id === 'maniac' ? 2 : 1]));
type Person = { name: string; token: string };

// Tre partite inventate, per vedere la classifica piena.
const past = (): Match[] => {
  const cards = (list: string) => list.split(' ').map((x) => {
    const [name, role, won, alive, kills, votes, hits] = x.split(',');
    const c = { name, role: role as RoleId, won: won === '1', alive: alive === '1', kills: +kills, votes: +votes, hits: +hits };
    return { ...c, points: (c.won ? 3 : 0) + (c.alive ? 1 : 0) + c.kills + c.votes + c.hits * 2 };
  }).sort((a, b) => b.points - a.points);
  const day = (n: number) => Date.now() - n * DAY;
  /** Un film inventato: le uscite di scena, da sinistra: tipo, vittima, colpevole, arma e luogo. */
  const shot = (m: Match, title: string, outs: string): Match => {
    const role = (name: string) => m.players.find((p) => p.name === name)?.role ?? null;
    const side = (f: Faction) => m.players.filter((p) => FACTION[role(p.name)!] === f).map((p) => p.name);
    const list = outs.split(' | ').map((x) => x.split(','));
    return {
      ...m, title,
      story: [
        { kind: 'draw', at: m.start, count: m.players.length, sides: { superstiti: side('superstiti').length, maniac: side('maniac').length, neutrale: side('neutrale').length } },
        { kind: 'cast', at: m.start, names: side('maniac') },
        ...list.map(([kind, victim, by, weapon, place], i): StoryScene => ({
          kind: kind as 'crime', id: `${m.id}${i}`, at: m.start + ((i + 1) * (m.end - m.start)) / (list.length + 1), victim, role: role(victim), by: by || null, weapon: weapon || null, place: place || null,
          polluted: false, vetoed: false, fake: null, maniac: side('maniac').includes(victim),
        })),
        { kind: 'numbers', at: m.end, items: [['Delitti', m.crimes]] },
        { kind: 'end', at: m.end, winner: m.winner, names: m.players.filter((p) => p.won).map((p) => p.name) },
      ],
      stats: [
        { label: 'Durata', value: `${Math.round((m.end - m.start) / DAY)} giorni` }, { label: 'Ancora in vita', value: `${m.players.filter((p) => p.alive).length} su ${m.players.length}` }, { label: 'Delitti', value: String(m.crimes) },
        { label: 'Più delitti', value: `${side('maniac').join(', ')} (${m.crimes})` }, { label: 'Voti contro i Maniac', value: String(m.players.reduce((n, p) => n + p.votes, 0)) },
      ],
    };
  };
  return [
    shot({ id: 'p1', start: day(40), end: day(34), winner: 'superstiti', crimes: 2, players: cards('Gaia,sceriffo,1,1,0,1,1 Ada,spia,1,1,0,2,0 Bruno,maniac,0,0,2,0,0 Carla,giudice,1,0,0,1,0 Dino,superstite,1,0,0,0,0 Elsa,sindaco,1,1,0,1,0') }, 'Il ballo in maschera', 'crime,Dino,Bruno,Candelabro,Biblioteca | crime,Carla,Bruno,Veleno,Cucina | verdict,Bruno'),
    shot({ id: 'p2', start: day(25), end: day(21), winner: 'maniac', crimes: 4, players: cards('Ada,maniac,1,1,4,0,0 Bruno,spia,0,0,0,1,0 Gaia,superstite,0,1,0,1,0 Hans,sceriffo,0,0,0,0,0 Fabio,giudice,0,0,0,0,0 Elsa,celebrita,0,0,0,0,0') }, '', 'crime,Hans,Ada,Corda,Garage | crime,Elsa,Ada,Forbici,Giardino | crime,Bruno,Ada,Statuetta,Salotto | crime,Fabio,Ada,Veleno,Terrazza'),
    { id: 'p3', start: day(12), end: day(6), winner: 'superstiti', crimes: 2, players: cards('Gaia,giudice,1,1,0,2,0 Carla,maniac,0,0,2,0,0 Ada,superstite,1,0,0,1,0 Hans,spia,1,1,0,1,0 Dino,sindaco,1,1,0,2,0 Fabio,superstite,1,0,0,0,0') },
  ];
};

async function open(): Promise<Person[]> {
  // Una preparazione interrotta a metà ricomincia da capo.
  const found = JSON.parse(read(KEY) ?? 'null');
  const saved = found?.ready ? found : null;
  let ready = !!saved;
  const people: Person[] = saved?.people ?? [];
  const memory = saved?.memory ?? { game: null, sessions: {}, attempts: {}, matches: past(), devices: {}, settings: {} };
  const store = memoryStore(memory, (memory) => write(KEY, JSON.stringify({ memory, people, ready })));
  const api = createApi({ store, masterPassword: 'mastermind-demo', pepper: 'demo' });
  const send = (body: string, token: string | null) => api(new Request('https://demo.invalid/', { method: 'POST', body, headers: token ? { authorization: `Bearer ${token}` } : {} }));
  useLocalServer(send);
  useLocalPhotos(async (id) => `data:image/jpeg;base64,${await store.photo(id)}`);
  if (people.length) return people;

  const post = async (body: unknown, token: string | null = null) => (await send(JSON.stringify(body), token)).json();
  const { token: master } = await post({ type: 'login', name: 'Mastermind', code: 'mastermind-demo' });
  people.push({ name: 'Mastermind', token: master });
  let op = 0;
  const act = (action: unknown) => post({ type: 'act', action, opId: `demo${op++}` }, master);
  const { codes } = await act({ type: 'addPlayers', names: NAMES });
  await act({ type: 'assignRoles', counts: COUNTS });
  for (const c of codes) people.push({ name: c.name, token: (await post({ type: 'login', name: c.name, code: c.code })).token });
  ready = true;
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
