import { PGlite } from '@electric-sql/pglite';
import { afterAll, beforeEach, describe, expect, test } from 'vitest';
import { createApi } from '../supabase/functions/_shared/api.ts';
import { SCHEMA } from '../supabase/functions/_shared/schema.ts';
import { memoryStore, sqlStore, type Store } from '../supabase/functions/_shared/store.ts';

const db = new PGlite();
await db.exec(SCHEMA);
await db.exec(SCHEMA); // rieseguirla non fa danni
afterAll(() => db.close());

const stores: [string, () => Promise<Store>][] = [
  ['Postgres', async () => {
    await db.exec('truncate murder.game, murder.sessions, murder.attempts, murder.devices, murder.matches, murder.settings, murder.photos');
    return sqlStore(async (text, params) => (await db.query(text, params)).rows as never);
  }],
  ['memoria', async () => memoryStore()],
];

describe.each(stores)('server su %s', (_name, make) => {
  let now: number, store: Store, api: ReturnType<typeof createApi>;
  let op = 0;
  let sent: [string, string][] = [];
  const setup = (masterPassword = 'parola-lunga') => (api = createApi({ store, masterPassword, pepper: 'pepe', now: () => now, send: async (d, message) => {
    sent.push([d.endpoint.split('/').pop()!, JSON.parse(message).title]);
    return d.endpoint.endsWith('sparito') ? 'gone' : 'ok';
  } }));
  const call = async (body: unknown, token?: string, ip = '1.1.1.1') => {
    const res = await api(new Request('https://x/api', { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json', 'x-forwarded-for': ip, ...(token ? { authorization: `Bearer ${token}` } : {}) } }));
    return { status: res.status, ...(await res.json()) };
  };
  const act = (token: string, action: unknown, opId = `op${op++}`) => call({ type: 'act', action, opId }, token);
  const login = (name: string, code: string, ip?: string) => call({ type: 'login', name, code }, undefined, ip);

  beforeEach(async () => {
    now = Date.UTC(2026, 11, 24, 12);
    sent = [];
    store = await make();
    setup();
  });

  const party = async (names = ['Ada', 'Bruno', 'Carla', 'Dino']) => {
    const master = (await login('mastermind ', 'parola-lunga')).token;
    const { codes } = await act(master, { type: 'addPlayers', names });
    return { master, codes: codes as { id: string; name: string; code: string }[] };
  };

  test('il Mastermind crea i giocatori e riceve i codici una volta sola', async () => {
    const { master, codes } = await party();
    expect(codes).toHaveLength(4);
    for (const c of codes) expect(c.code).toMatch(/^\d{6}$/);
    const state = await call({ type: 'state' }, master);
    expect(state.view.kind).toBe('master');
    for (const c of codes) expect(JSON.stringify(state)).not.toContain(c.code);
    expect(JSON.stringify((await store.load())!.state)).not.toContain(codes[0].code);
  });

  test('la copia di sicurezza rimette tutto com’era, e non si legge né si ritocca', async () => {
    const { master, codes } = await party();
    const ada = (await login('Ada', codes[0].code)).token;
    await act(ada, { type: 'notes', text: 'segretissimo' });
    const { backup } = await call({ type: 'backup' }, master);
    expect(JSON.stringify(backup)).not.toContain('segretissimo');
    expect((await call({ type: 'backup' }, ada)).status).toBe(400);
    await act(master, { type: 'removePlayer', id: codes[1].id });
    expect((await call({ type: 'restore', file: { ...backup, data: `${backup.data.slice(0, -6)}AAAAA=` } }, master)).status).toBe(400);
    const back = await call({ type: 'restore', file: backup }, master);
    expect(back.view.players.map((p: { name: string }) => p.name)).toEqual(['Ada', 'Bruno', 'Carla', 'Dino']);
    expect((await call({ type: 'state' }, ada)).view.me.notes).toBe('segretissimo');
    expect((await login('Bruno', codes[1].code)).status).toBe(200);
  });

  test('le foto le carica solo il Mastermind e si aprono solo con l’indirizzo giusto', async () => {
    const { master, codes } = await party();
    const ada = (await login('Ada', codes[0].code)).token;
    const jpeg = btoa('\xff\xd8\xff\xe0prova');
    expect((await call({ type: 'photo', data: jpeg }, ada)).status).toBe(400);
    expect((await call({ type: 'photo', data: btoa('<svg onload=1>') }, master)).status).toBe(400);
    const { photo } = await call({ type: 'photo', data: jpeg }, master);
    const res = await api(new Request(`https://x/api?foto=${photo}`));
    expect(res.headers.get('content-type')).toBe('image/jpeg');
    expect(new Uint8Array(await res.arrayBuffer())[0]).toBe(0xff);
    expect((await api(new Request(`https://x/api?foto=${'0'.repeat(32)}`))).status).toBe(404);
    await act(master, { type: 'notify', to: codes[0].id, text: 'Guarda', photo });
    expect((await call({ type: 'state' }, ada)).view.letters[0]).toMatchObject({ text: 'Guarda', photo });
    await act(master, { type: 'reset', confirm: (await call({ type: 'state' }, master)).view.game.name });
    expect((await api(new Request(`https://x/api?foto=${photo}`))).status).toBe(404);
  });

  test('le app aperte vengono avvisate delle novità, ma non degli appunti altrui', async () => {
    const pings: string[] = [];
    api = createApi({ store, masterPassword: 'parola-lunga', pepper: 'pepe', now: () => now, live: { url: 'wss://x', key: 'k', ping: async (t) => pings.push(t) } });
    const { master, codes } = await party();
    const ada = (await login('Ada', codes[0].code)).token;
    const { live } = await call({ type: 'live' }, ada);
    expect(live.topic).toMatch(/^murder-[0-9a-f]{32}$/);
    expect((await call({ type: 'live' })).status).toBe(401);
    pings.length = 0;
    await act(ada, { type: 'notes', text: 'x' });
    expect(pings).toEqual([]);
    await act(master, { type: 'publish', title: 'a', text: 'b' });
    expect(pings).toEqual([live.topic]);
  });

  test('un giocatore entra con nome e codice, senza badare alle maiuscole', async () => {
    const { codes } = await party();
    const res = await login('  aDA ', `${codes[0].code.slice(0, 3)} ${codes[0].code.slice(3)}`);
    expect(res.view).toMatchObject({ kind: 'player', me: { name: 'Ada' } });
    expect((await login('Ada', codes[1].code)).status).toBe(401);
    expect((await call({ type: 'state' })).status).toBe(401);
    expect((await call({ type: 'state' }, 'inventato')).status).toBe(401);
  });

  test('dopo 5 errori si aspettano 15 minuti, anche con il codice giusto', async () => {
    const { codes } = await party();
    for (let i = 0; i < 5; i++) expect((await login('Ada', '000')).status).toBe(401);
    expect((await login('Ada', codes[0].code)).status).toBe(429);
    expect((await login('Bruno', codes[1].code)).status).toBe(200);
    expect((await login('Ada', codes[0].code, '2.2.2.2')).status).toBe(200);
    now += 15 * 60_000;
    expect((await login('Ada', codes[0].code)).status).toBe(200);
  });

  test('cambiare rete non basta per provare codici all’infinito', async () => {
    await party();
    let blocked = 0;
    for (let i = 0; i < 40; i++) if ((await login('Ada', '000', `9.9.9.${i}`)).status === 429) blocked++;
    expect(blocked).toBe(10);
  });

  test('un nome inesistente risponde come un codice sbagliato', async () => {
    await party();
    const [a, b] = [await login('Nessuno', '123'), await login('Ada', '123')];
    expect(a).toEqual(b);
  });

  test('le sessioni scadono, si chiudono e muoiono con il codice rigenerato', async () => {
    const { master, codes } = await party();
    const ada = (await login('Ada', codes[0].code)).token;
    const { codes: fresh } = await act(master, { type: 'renewCode', id: codes[0].id });
    expect((await call({ type: 'state' }, ada)).status).toBe(401);
    expect((await login('Ada', codes[0].code)).status).toBe(401);
    const again = (await login('Ada', fresh[0].code)).token;
    expect((await call({ type: 'state' }, again)).status).toBe(200);
    await call({ type: 'logout' }, again);
    expect((await call({ type: 'state' }, again)).status).toBe(401);
    const old = (await login('Bruno', codes[1].code)).token;
    now += 30 * 86_400_000;
    expect((await call({ type: 'state' }, old)).status).toBe(401);
  });

  test('chi viene rimosso esce, e cambiare password chiude le sessioni del Mastermind', async () => {
    const { master, codes } = await party();
    const ada = (await login('Ada', codes[0].code)).token;
    await act(master, { type: 'removePlayer', id: codes[0].id });
    expect((await call({ type: 'state' }, ada)).status).toBe(401);
    setup('nuova-parola');
    expect((await call({ type: 'state' }, master)).status).toBe(401);
  });

  test('spazi e a capo incollati per sbaglio non chiudono fuori il Mastermind', async () => {
    setup(' parola-lunga\n');
    expect((await login('Mastermind', 'parola-lunga')).status).toBe(200);
    expect((await login('Mastermind', ' parola-lunga ')).status).toBe(200);
    expect(await login('Mastermind', 'Parola-lunga')).toMatchObject({ status: 401, error: 'Password non corretta. Maiuscole e minuscole contano.' });
  });

  test('senza una password robusta il Mastermind non entra', async () => {
    setup('');
    expect((await login('Mastermind', '')).status).toBe(503);
  });

  test('un giocatore non comanda e non può fingere impronte o identità', async () => {
    const { master, codes } = await party();
    const ada = (await login('Ada', codes[0].code)).token;
    expect((await act(ada, { type: 'reset', confirm: 'Murder Maniac' })).status).toBe(400);
    expect((await act(master, { type: 'setCode', id: codes[0].id, codeHash: 'x' })).status).toBe(400);
    expect((await act(master, { type: 'addPlayers', players: [{ id: 'a', name: 'Z', codeHash: 'x' }] })).status).toBe(400);
  });

  test('azioni contemporanee contano tutte, doppi invii una volta', async () => {
    const { master, codes } = await party();
    await act(master, { type: 'assignRoles', counts: { sceriffo: 1, spia: 1, superstite: 1, maniac: 1 } });
    await act(master, { type: 'start', durationMs: null });
    await act(master, { type: 'setRules', rules: { threshold: 4 } });
    const tokens = await Promise.all(codes.map(async (c) => (await login(c.name, c.code)).token));
    const done = await Promise.all(tokens.map((t) => act(t, { type: 'askTribunal' })));
    expect(done.map((r) => r.status)).toEqual([200, 200, 200, 200]);
    expect((await call({ type: 'state' }, master)).view.tribunal.asked).toBe(4);
    await act(master, { type: 'log', text: 'uno' }, 'stesso');
    expect((await act(master, { type: 'log', text: 'uno' }, 'stesso')).status).toBe(200);
    expect((await call({ type: 'state' }, master)).view.log.filter((l: { text: string }) => l.text === 'uno')).toHaveLength(1);
  });

  test('lo Sceriffo spara dal telefono, poi il Mastermind per un altro', async () => {
    const { master, codes } = await party();
    await act(master, { type: 'assignRoles', counts: { sceriffo: 2, superstite: 1, maniac: 1 } });
    await act(master, { type: 'start', durationMs: null });
    const { players } = (await call({ type: 'state' }, master)).view;
    const [one, two] = players.filter((p: { role: string }) => p.role === 'sceriffo');
    const [a, b] = players.filter((p: { role: string }) => p.role !== 'sceriffo');
    const me = (await login(one.name, codes.find((c: { id: string }) => c.id === one.id)!.code)).token;
    expect(await act(me, { type: 'fire', target: a.id, place: 'Orto', time: now })).toMatchObject({ status: 200, view: { me: { canShoot: false }, bulletins: [] } });
    const [asked] = (await call({ type: 'state' }, master)).view.reports;
    expect(await act(master, { type: 'shoot', target: a.id, report: asked.id })).toMatchObject({ status: 200, view: { allBulletins: [{ kind: 'shot', place: 'Orto' }] } });
    expect(await act(master, { type: 'shoot', by: two.id, target: b.id, place: 'Molo', time: now })).toMatchObject({ status: 200 });
    expect((await store.load())!.state.players.filter((p) => !p.alive)).toHaveLength(2);
  });

  test('le scadenze si applicano anche solo guardando', async () => {
    const { master } = await party();
    await act(master, { type: 'assignRoles', counts: { superstite: 3, maniac: 1 } });
    await act(master, { type: 'start', durationMs: 60_000 });
    now += 60_000;
    expect((await call({ type: 'state' }, master)).view.game).toMatchObject({ status: 'ended', winner: 'superstiti' });
    expect((await store.load())!.state.status).toBe('ended');
  });

  const phone = (id: string) => ({ type: 'subscribe', endpoint: `https://web.push.apple.com/${id}`, p256dh: Buffer.concat([Buffer.from([4]), Buffer.alloc(64, 1)]).toString('base64url'), auth: Buffer.alloc(16, 2).toString('base64url') });
  const begin = async () => {
    const p = await party();
    await act(p.master, { type: 'assignRoles', counts: { superstite: 3, maniac: 1 } });
    await act(p.master, { type: 'start', durationMs: null });
    return p;
  };

  test('le notifiche arrivano ai telefoni giusti, anche con le app chiuse, e una volta sola', async () => {
    const { master, codes } = await begin();
    const [ada, bruno] = await Promise.all([0, 1].map(async (i) => (await login(codes[i].name, codes[i].code)).token));
    expect((await call({ type: 'pushKey' }, ada)).pushKey).toHaveLength(87);
    expect((await call({ type: 'pushKey' }, ada)).pushKey).toBe((await call({ type: 'pushKey' }, bruno)).pushKey);
    for (const [t, id] of [[ada, 'ada'], [bruno, 'bruno'], [bruno, 'sparito'], [master, 'capo']]) expect((await call(phone(id), t)).status).toBe(200);
    expect((await call({ type: 'state' }, master)).view.reachable.sort()).toEqual([codes[0].id, codes[1].id].sort());
    await act(master, { type: 'crime', victim: codes[0].id, weapon: 'x', place: 'y', time: now, delayMin: 15, pollute: false });
    expect(sent).toEqual([['ada', 'C’è una novità per te']]);
    now += 15 * 60_000;
    sent = [];
    await Promise.all([1, 2, 3].map(() => call({ type: 'tick' })));
    expect(sent.map((s) => s[0]).sort()).toEqual(['ada', 'bruno', 'sparito']);
    sent = [];
    await act(master, { type: 'notify', to: 'players', text: 'ciao' });
    expect(sent.map((s) => s[0]).sort()).toEqual(['ada', 'bruno']); // il telefono sparito non si riprova
  });

  test('il telefono segue la sessione: uscita, codice nuovo e cambio di persona', async () => {
    const { master, codes } = await begin();
    const [ada, bruno] = await Promise.all([0, 1].map(async (i) => (await login(codes[i].name, codes[i].code)).token));
    await call(phone('uno'), ada);
    await call(phone('uno'), bruno); // stesso telefono, altra persona
    await act(master, { type: 'notify', to: codes[0].id, text: 'segreto' });
    expect(sent).toEqual([]);
    await call({ type: 'testPush' }, bruno);
    expect(sent).toEqual([['uno', 'Funziona.']]);
    await act(master, { type: 'renewCode', id: codes[1].id });
    expect((await call({ type: 'state' }, master)).view.reachable).toEqual([]);
    expect((await call({ ...phone('x'), endpoint: 'https://localhost/x' }, ada)).status).toBe(400);
    expect((await call(phone('x'))).status).toBe(401);
  });

  test('la partita finita entra in classifica, quella riaperta ne esce', async () => {
    const { master } = await begin();
    const rows = async () => (await call({ type: 'ranking' })).ranking.rows.length;
    expect(await rows()).toBe(0);
    await act(master, { type: 'end', winner: 'maniac' });
    expect(await rows()).toBe(4);
    await act(master, { type: 'log', text: 'nota' });
    expect((await call({ type: 'ranking' })).ranking.matches).toHaveLength(1);
    await act(master, { type: 'setTimer', durationMs: null });
    expect(await rows()).toBe(0);
    await act(master, { type: 'end', winner: 'superstiti' });
    await act(master, { type: 'reset', confirm: 'Murder Maniac' });
    const { ranking } = await call({ type: 'ranking' });
    expect(ranking.matches).toMatchObject([{ winner: 'superstiti' }]);
    expect(JSON.stringify(ranking)).not.toMatch(/codeHash|notes/);
  });

  test('l’archivio tiene il film delle partite concluse, e di quelle vecchie il riassunto', async () => {
    const { master, codes } = await begin();
    expect((await call({ type: 'archive' })).archive).toEqual([]);
    await act(master, { type: 'crime', victim: codes[0].id, weapon: 'Rossetto', place: 'Cantina', time: now, delayMin: 0, pollute: false });
    expect((await call({ type: 'archive' })).archive).toEqual([]); // a partita in corso non esce niente
    await act(master, { type: 'end', winner: 'maniac' });
    const [card] = (await call({ type: 'archive' })).archive;
    expect(card).toMatchObject({ winner: 'maniac', crimes: 1, players: 4, short: false });
    await act(master, { type: 'reset', confirm: 'Murder Maniac' });
    const { film } = await call({ type: 'film', id: card.id });
    expect(film.story.map((x: { kind: string }) => x.kind)).toEqual(expect.arrayContaining(['draw', 'cast', 'crime', 'end']));
    expect(film.story.find((x: { kind: string }) => x.kind === 'crime')).toMatchObject({ victim: codes[0].name, place: 'Cantina' });
    expect(film.people).toHaveLength(4);
    expect(JSON.stringify(film)).not.toMatch(/codeHash|notes|chat"/);
    // L'elenco della classifica resta leggero.
    expect(JSON.stringify((await call({ type: 'ranking' })).ranking)).not.toContain('Cantina');
    for (const id of ['boh', 7, undefined]) expect((await call({ type: 'film', id })).status).toBe(404);

    const { version, state } = (await store.load())!;
    const { story: _story, ...old } = (await store.match(card.id))!;
    await store.save(version, state, { put: { ...old, id: 'vecchia', end: old.end - 1000 } });
    expect((await call({ type: 'archive' })).archive.map((x: { id: string; short: boolean }) => [x.id, x.short])).toEqual([[card.id, false], ['vecchia', true]]);
    expect((await call({ type: 'film', id: 'vecchia' })).film.story.map((x: { kind: string }) => x.kind)).toEqual(['draw', 'cast', 'numbers', 'end']);
  });

  test('solo il Mastermind modifica l’archivio', async () => {
    const { master, codes } = await begin();
    const { token } = await login(codes[0].name, codes[0].code);
    await act(master, { type: 'crime', victim: codes[0].id, weapon: 'x', place: 'y', time: now, delayMin: 0, pollute: false });
    await act(master, { type: 'end', winner: 'maniac' });
    const list = async (t?: string) => (await call({ type: 'archive' }, t)).archive;
    const [{ id }] = await list();
    const edit = (body: object, t?: string) => call({ type: 'editMatch', id, ...body }, t);
    expect((await edit({ title: 'x' })).status).toBe(401);
    expect((await edit({ title: 'x' }, token)).status).toBe(400);
    expect((await call({ type: 'dropMatch', id }, token)).status).toBe(400);

    expect((await edit({ title: `  La   notte ${'z'.repeat(60)}`, players: [] }, master)).status).toBe(200);
    expect((await list())[0].title).toMatch(/^La notte z+$/);
    expect((await list())[0]).toMatchObject({ players: 4 });
    await edit({ title: 'La notte' }, master);
    await edit({ hidden: true }, master);
    // La partita finita si risalva a ogni modifica: titolo e visibilità restano.
    await act(master, { type: 'log', text: 'nota' });
    expect(await list()).toEqual([]);
    expect(await list(token)).toEqual([]);
    expect((await call({ type: 'film', id })).status).toBe(404);
    expect(await list(master)).toMatchObject([{ title: 'La notte', hidden: true }]);
    expect((await call({ type: 'film', id }, master)).film.stats).toContainEqual({ label: 'Delitti', value: '1' });
    const { ranking } = await call({ type: 'ranking' });
    expect([ranking.matches.length, ranking.rows.length]).toEqual([0, 4]);
    await edit({ hidden: false }, master);
    expect(await list()).toHaveLength(1);

    expect((await call({ type: 'dropMatch', id }, master)).status).toBe(400); // ancora aperta: si risalverebbe
    await act(master, { type: 'reset', confirm: 'Murder Maniac' });
    expect((await call({ type: 'dropMatch', id }, master)).status).toBe(200);
    expect(await list(master)).toEqual([]);
    expect((await call({ type: 'ranking' })).ranking.rows).toEqual([]);
    expect((await edit({ title: 'x' }, master)).status).toBe(404);
  });

  test('richieste storte ricevono un errore, non un guasto', async () => {
    const { master } = await party();
    for (const body of [null, [], { type: 'boh' }, { type: 'login' }, { type: 'act' }, { type: 'act', action: { type: 'crime' }, opId: 'z' }, { type: 'act', action: { type: 'constructor' }, opId: 'y' }]) {
      const res = await call(body, master);
      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.status).toBeLessThan(500);
    }
    const pre = await api(new Request('https://x/api', { method: 'OPTIONS' }));
    expect(pre.headers.get('access-control-allow-origin')).toBe('*');
  });
});
