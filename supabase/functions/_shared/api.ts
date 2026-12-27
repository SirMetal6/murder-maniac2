import { apply, DAY, GameError, MIN, nameKey, newGame, settle } from './engine.ts';
import { isPushService, newKeys, validKeys, webPush, type Keys, type Send } from './push.ts';
import { archive as films, filmOf, ranking, record, type Film, type FilmCard, type Ranking } from './ranking.ts';
import type { Store } from './store.ts';
import type { Action, Actor, Ctx, Game, Notice } from './types.ts';
import { chatSince, masterView, playerView, type View } from './views.ts';

type Options = {
  store: Store;
  masterPassword: string;
  pepper: string;
  now?: () => number;
  send?: Send;
  /** Lascia finire un lavoro dopo la risposta. */
  later?: (work: Promise<unknown>) => void | Promise<unknown>;
  /** Vero se il controllo a ogni minuto è attivo. */
  timer?: () => boolean;
  /** L'indirizzo pubblico di questa funzione, per le foto nelle notifiche. */
  address?: string;
  /** Avvisa le app aperte che c'è una novità; "live" dice loro dove ascoltare. */
  live?: { url: string; key: string; ping: (topic: string) => Promise<unknown> };
};
/** Dove l'app ascolta le novità: il canale dice solo "guarda", mai cosa. */
export type Live = { url: string; key: string; topic: string };
export type NewCode = { id: string; name: string; code: string };
export type ApiReply = { error?: string; token?: string; view?: View; codes?: NewCode[]; ranking?: Ranking; archive?: FilmCard[]; film?: Film; /** Chi chiede è il Mastermind: può modificare l'archivio. */ master?: boolean; pushKey?: string; timer?: boolean; live?: Live | null; photo?: string; backup?: Backup };
/** Copia di sicurezza: il contenuto è cifrato, perché dentro ci sono appunti e messaggi privati. */
export type Backup = { app: 'murder-maniac'; at: number; name: string; data: string };

/** Azioni che agli altri non cambiano nulla. */
const SILENT = ['seen', 'notes', 'mark', 'addAlibi', 'removeAlibi', 'lastWords', 'log'];
const WINDOW = 15 * MIN;
const SESSION = 30 * DAY;
const MAX_FAILS = 5;
/** Tetto per nome da qualsiasi rete: con 6 cifre rende inutile tirare a indovinare. */
const MAX_FAILS_ANYWHERE = 30;

const headers = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': 'authorization, content-type',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'cache-control': 'no-store',
  'content-type': 'application/json; charset=utf-8',
};
const reply = (status: number, body: ApiReply) => new Response(JSON.stringify(body), { status, headers });

const hex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
const randomHex = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));
/** Numero casuale tra 0 (compreso) e 1 (escluso), da fonte sicura: decide ruoli e codici. */
const secureRandom = () => crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32;
const newCode = () => String(Math.floor(secureRandom() * 1_000_000)).padStart(6, '0');

const SITE = 'https://sirmetal6.github.io/murder-maniac2/';

export function createApi({ store, masterPassword: savedPassword, pepper, now = Date.now, send = webPush(SITE), later = (work) => work, timer = () => false, address = '', live }: Options) {
  // Copiando la password è facile portarsi dietro uno spazio o un a capo.
  const masterPassword = savedPassword.trim();
  const key = crypto.subtle.importKey('raw', new TextEncoder().encode(pepper), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sign = async (text: string) => hex(new Uint8Array(await crypto.subtle.sign('HMAC', await key, new TextEncoder().encode(text))));
  const codeHash = (id: string, code: string) => sign(`code:${id}:${code}`);
  // Cambiare password cambia questa firma, quindi chiude le vecchie sessioni.
  const masterMark = async () => `master:${await sign(`master:${masterPassword}`)}`;
  const topic = async () => `murder-${(await sign('live')).slice(0, 32)}`;
  const ping = async () => live && later(live.ping(await topic()).catch((e) => console.error(e)));
  const box = async () => crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`backup:${pepper}`)), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const context = (): Ctx => ({ now: now(), random: secureRandom, id: () => randomHex(6) });

  /** Legge, cambia e salva; se qualcun altro ha scritto nel frattempo riprova da capo. */
  async function update(change: (g: Game) => Game, silent = false): Promise<Game> {
    for (let i = 0; i < 12; i++) {
      const row = await store.load();
      if (!row) {
        await store.create(newGame());
        continue;
      }
      const next = change(row.state);
      if (next === row.state) return next;
      const notices = next.outbox;
      next.outbox = [];
      // Partita finita: l'archivio la segue. Se si riapre sparisce, perché mostrerebbe i ruoli.
      const archive = next.status === 'ended' && next.matchId ? { put: record(next) } : row.state.status === 'ended' && next.status === 'running' ? { drop: next.matchId! } : {};
      if (await store.save(row.version, next, archive)) {
        if (notices.length) await later(deliver(notices).catch((e) => console.error(e)));
        if (!silent) await ping();
        return next;
      }
      await new Promise((r) => setTimeout(r, Math.random() * 20 * (i + 1)));
    }
    throw new GameError('Troppe azioni insieme. Riprova.');
  }

  const pushKeys = async (): Promise<Keys> => JSON.parse(await store.setting('push', async () => JSON.stringify(await newKeys())));

  /** Una notifica persa non blocca la partita: l'evento resta comunque nell'app. */
  async function deliver(notices: Notice[]) {
    const devices = await store.devices(now());
    if (!devices.length) return;
    const [keys, master] = [await pushKeys(), await masterMark()];
    const jobs = notices.flatMap((n) => {
      const mine = (who: string) => (n.to === 'master' ? who === master : n.to === 'players' ? who.startsWith('player:') : who === `player:${n.to}`);
      return devices.filter((d) => mine(d.who)).map((d) => ({ d, message: JSON.stringify({ title: n.title, body: n.body, ...(n.photo && address ? { image: `${address}?foto=${n.photo}` } : {}) }) }));
    });
    await Promise.all(jobs.map(async ({ d, message }) => {
      const result = await send(d, message, keys).catch(() => 'failed' as const);
      if (result === 'gone') await store.dropDevice(d.endpoint);
    }));
  }

  const current = () => update((g) => settle(g, now(), context()));
  const view = async (g: Game, actor: Actor, known?: unknown): Promise<View> => {
    const v = await wholeView(g, actor);
    return { ...v, chat: chatSince(v.chat, known) };
  };
  const wholeView = async (g: Game, actor: Actor): Promise<View> => {
    if (actor.kind === 'player') return playerView(g, actor.id, now());
    const ids = (await store.devices(now())).filter((d) => d.who.startsWith('player:')).map((d) => d.who.slice(7));
    return masterView(g, now(), [...new Set(ids)]);
  };

  async function whoIs(req: Request): Promise<{ actor: Actor; hash: string } | null> {
    const token = req.headers.get('authorization')?.match(/^Bearer (\w+)$/)?.[1];
    if (!token) return null;
    const hash = await sign(`token:${token}`);
    const session = await store.session(hash);
    if (!session || session.expiresAt <= now()) return null;
    if (session.who === (await masterMark())) return { actor: { kind: 'master' }, hash };
    if (session.who.startsWith('player:')) return { actor: { kind: 'player', id: session.who.slice(7) }, hash };
    return null;
  }

  async function login(req: Request, body: Record<string, unknown>) {
    if (typeof body.name !== 'string' || typeof body.code !== 'string' || body.name.length > 100 || body.code.length > 200) return reply(400, { error: 'Scrivi nome e codice.' });
    const name = nameKey(body.name);
    const isMaster = name === 'mastermind';
    if (isMaster && masterPassword.length < 8) return reply(503, { error: 'La password del Mastermind non è ancora impostata.' });

    const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? '';
    const keys = [[await sign(`try:${name}|${ip}`), MAX_FAILS], [await sign(`try:${name}`), MAX_FAILS_ANYWHERE]] as const;
    for (const [k, max] of keys) {
      const a = await store.attempts(k);
      if (a && a.fails >= max && a.since > now() - WINDOW) return reply(429, { error: 'Troppi tentativi. Riprova tra 15 minuti.' });
    }

    const g = await current();
    let who = '';
    let actor: Actor = { kind: 'master' };
    if (isMaster) {
      if ((await sign(`master:${body.code.trim()}`)) === (await sign(`master:${masterPassword}`))) who = await masterMark();
    } else {
      const player = g.players.find((p) => nameKey(p.name) === name);
      const hash = await codeHash(player?.id ?? '-', body.code.replace(/\D/g, ''));
      if (player && player.codeHash === hash) {
        who = `player:${player.id}`;
        actor = { kind: 'player', id: player.id };
      }
    }
    if (!who) {
      for (const [k] of keys) await store.fail(k, now(), WINDOW);
      return reply(401, { error: isMaster ? 'Password non corretta. Maiuscole e minuscole contano.' : 'Nome o codice non corretti.' });
    }
    await store.tidy(now(), WINDOW);
    const token = randomHex(32);
    await store.addSession(await sign(`token:${token}`), { who, expiresAt: now() + SESSION });
    return reply(200, { token, view: await view(g, actor) });
  }

  const b64 = (bytes: Uint8Array) => {
    let s = '';
    for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(s);
  };
  const bytesOf = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  async function photo(id: string) {
    const data = /^[0-9a-f]{32}$/.test(id) ? await store.photo(id) : null;
    if (!data) return new Response(null, { status: 404, headers });
    return new Response(bytesOf(data), { headers: { ...headers, 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=2592000, immutable', 'x-content-type-options': 'nosniff' } });
  }

  async function addPhoto(data: unknown) {
    // Solo JPEG: i primi byte devono essere quelli giusti.
    if (typeof data !== 'string' || !/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new GameError('Foto non valida.');
    const id = randomHex(16);
    await store.addPhoto(id, now(), data);
    return reply(200, { photo: id });
  }

  async function backup() {
    const g = await current();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const secret = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await box(), new TextEncoder().encode(JSON.stringify(g))));
    return reply(200, { backup: { app: 'murder-maniac', at: now(), name: g.name, data: `${b64(iv)}.${b64(secret)}` } });
  }

  async function restore(file: unknown) {
    let saved: Game;
    try {
      const [iv, secret] = (file as Backup).data.split('.').map(bytesOf);
      saved = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, await box(), secret)));
    } catch {
      throw new GameError('Questo file non è una copia di Murder Maniac, o è rovinato.');
    }
    const g = await update((live) => {
      const next = structuredClone(saved);
      next.outbox = [];
      next.ops = live.ops;
      // I telefoni devono rileggere le chat da capo.
      if (next.chat) next.chat.rev = Math.max(next.chat.rev, live.chat?.rev ?? 0) + 1;
      return next;
    });
    return reply(200, { view: await view(g, { kind: 'master' }) });
  }

  /** I codici nascono qui: al motore arrivano solo le impronte. */
  async function prepare(raw: Record<string, unknown>): Promise<{ action: Action; codes?: NewCode[]; closes?: string }> {
    if (raw.type === 'addPlayers') {
      if (!Array.isArray(raw.names) || raw.names.length > 40) throw new GameError('Scrivi i nomi dei giocatori.');
      const codes = raw.names.map((n) => ({ id: randomHex(6), name: String(n).trim(), code: newCode() }));
      const players = await Promise.all(codes.map(async (c) => ({ id: c.id, name: c.name, codeHash: await codeHash(c.id, c.code) })));
      return { action: { type: 'addPlayers', players }, codes };
    }
    if (raw.type === 'renewCode') {
      const id = String(raw.id);
      const code = newCode();
      return { action: { type: 'setCode', id, codeHash: await codeHash(id, code) }, codes: [{ id, name: '', code }], closes: id };
    }
    if (raw.type === 'setCode') throw new GameError('Azione sconosciuta.');
    if (raw.type === 'removePlayer') return { action: raw as Action, closes: String(raw.id) };
    return { action: raw as Action };
  }

  async function act(actor: Actor, body: Record<string, unknown>) {
    const raw = body.action as Record<string, unknown> | undefined;
    if (!raw || typeof raw !== 'object' || typeof body.opId !== 'string' || body.opId.length > 60) return reply(400, { error: 'Richiesta non valida.' });
    if (actor.kind === 'player' && ['addPlayers', 'renewCode'].includes(String(raw.type))) throw new GameError('Solo il Mastermind può farlo.');
    const { action, codes, closes } = await prepare(raw);
    const op = `${actor.kind === 'master' ? 'master' : actor.id}:${body.opId}`;
    let repeated = false;
    const g = await update((game) => {
      repeated = game.ops.includes(op);
      if (repeated) return game;
      const next = apply(game, actor, action, context());
      next.ops = [...next.ops, op].slice(-200);
      return next;
    }, SILENT.includes(String(raw.type)));
    if ((action.type === 'reset' || action.type === 'restart') && !repeated) await store.dropPhotos();
    if (closes) await store.dropSessionsOf(`player:${closes}`);
    if (codes && !repeated) for (const c of codes) c.name = g.players.find((p) => p.id === c.id)!.name;
    return reply(200, { view: await view(g, actor, body.chat), ...(codes && !repeated ? { codes } : {}) });
  }

  return async (req: Request): Promise<Response> => {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (req.method === 'GET') {
      try {
        return await photo(new URL(req.url).searchParams.get('foto') ?? '');
      } catch (error) {
        console.error(error);
        return new Response(null, { status: 500, headers });
      }
    }
    if (req.method !== 'POST') return reply(405, { error: 'Metodo non valido.' });
    try {
      const text = await req.text();
      if (text.length > 8_000_000) return reply(413, { error: 'Richiesta troppo lunga.' });
      let body: Record<string, unknown>;
      try {
        body = JSON.parse(text);
      } catch {
        return reply(400, { error: 'Richiesta non valida.' });
      }
      if (!body || typeof body !== 'object') return reply(400, { error: 'Richiesta non valida.' });
      // Solo foto e copie di sicurezza possono essere grandi.
      if (text.length > (body.type === 'photo' ? 700_000 : body.type === 'restore' ? 8_000_000 : 50_000)) return reply(413, { error: 'File troppo grande.' });
      if (body.type === 'login') return await login(req, body);
      if (body.type === 'ranking') return reply(200, { ranking: ranking(await store.matches(), (await current()).players) });
      if (body.type === 'archive' || body.type === 'film') {
        // Le partite nascoste le vede solo il Mastermind.
        const master = (await whoIs(req))?.actor.kind === 'master';
        if (body.type === 'archive') return reply(200, { archive: films(await store.matches()).filter((m) => master || !m.hidden), master });
        const found = typeof body.id === 'string' && (await store.match(body.id));
        return found && (master || !found.hidden) ? reply(200, { film: filmOf(found), master }) : reply(404, { error: 'Questo film non c’è più.' });
      }
      // Chiamata ogni minuto dal database: applica le scadenze e fa partire le notifiche.
      if (body.type === 'tick') {
        await current();
        return reply(200, { timer: timer() });
      }

      const me = await whoIs(req);
      if (!me) return reply(401, { error: 'Sessione scaduta. Entra di nuovo.' });
      if (body.type === 'logout') {
        await store.dropSession(me.hash);
        return reply(200, {});
      }
      if (me.actor.kind === 'player') {
        const { id } = me.actor;
        if (!(await store.load())?.state.players.some((p) => p.id === id)) return reply(401, { error: 'Non fai più parte della partita.' });
      }
      if (body.type === 'live' && body.prova && me.actor.kind === 'master' && live) {
        await live.ping(await topic());
        return reply(200, {});
      }
      if (body.type === 'live') return reply(200, { live: live ? { url: live.url, key: live.key, topic: await topic() } : null });
      if (body.type === 'editMatch' || body.type === 'dropMatch') {
        if (me.actor.kind !== 'master') throw new GameError('Solo il Mastermind può farlo.');
        const id = String(body.id);
        if (body.type === 'dropMatch') {
          const g = await current();
          if (g.status === 'ended' && g.matchId === id) throw new GameError('È la partita appena finita: prima ricominciane una nuova, poi potrai eliminarla.');
          await store.dropMatch(id);
          return reply(200, {});
        }
        const patch = { ...(typeof body.title === 'string' ? { title: body.title.replace(/\s+/g, ' ').trim().slice(0, 40) } : {}), ...(typeof body.hidden === 'boolean' ? { hidden: body.hidden } : {}) };
        return (await store.amend(id, patch)) ? reply(200, {}) : reply(404, { error: 'Questa partita non c’è più.' });
      }
      if (['photo', 'backup', 'restore'].includes(String(body.type))) {
        if (me.actor.kind !== 'master') throw new GameError('Solo il Mastermind può farlo.');
        if (body.type === 'photo') return await addPhoto(body.data);
        return body.type === 'backup' ? await backup() : await restore(body.file);
      }
      if (body.type === 'pushKey') return reply(200, { pushKey: (await pushKeys()).publicKey });
      if (body.type === 'subscribe') {
        const { endpoint, p256dh, auth } = body as Record<string, string>;
        if (typeof endpoint !== 'string' || endpoint.length > 2000 || !isPushService(endpoint) || typeof p256dh !== 'string' || typeof auth !== 'string' || !validKeys(p256dh, auth)) return reply(400, { error: 'Questo browser non riceve le notifiche.' });
        await store.addDevice(me.hash, { endpoint, p256dh, auth });
        return reply(200, {});
      }
      if (body.type === 'unsubscribe') {
        await store.dropDevice(String(body.endpoint));
        return reply(200, {});
      }
      if (body.type === 'testPush') {
        const who = me.actor.kind === 'master' ? 'master' : me.actor.id;
        await deliver([{ to: who, title: 'Funziona.', body: 'Da ora il Mastermind sa dove trovarti.' }]);
        return reply(200, {});
      }
      if (body.type === 'state') return reply(200, { view: await view(await current(), me.actor, body.chat) });
      if (body.type === 'act') return await act(me.actor, body);
      return reply(400, { error: 'Richiesta non valida.' });
    } catch (error) {
      if (error instanceof GameError) return reply(400, { error: error.message });
      console.error(error);
      return reply(500, { error: 'Qualcosa non ha funzionato. Riprova.' });
    }
  };
}
