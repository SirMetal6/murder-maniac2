import type { Match } from './ranking.ts';
import type { Game } from './types.ts';

export type Session = { who: string; expiresAt: number };
export type Device = { endpoint: string; p256dh: string; auth: string };
export type Attempts = { fails: number; since: number };

export type Store = {
  load(): Promise<{ version: number; state: Game } | null>;
  create(state: Game): Promise<void>;
  /** Salva solo se nessun altro ha scritto nel frattempo. L'archivio cambia insieme alla partita, o per niente. */
  save(version: number, state: Game, archive?: { put?: Match; drop?: string }): Promise<boolean>;
  /** Le partite concluse, senza il film. */
  matches(): Promise<Match[]>;
  /** Una partita conclusa, con il suo film. */
  match(id: string): Promise<Match | null>;
  /** Titolo e visibilità; falso se la partita non c'è. */
  amend(id: string, patch: { title?: string; hidden?: boolean }): Promise<boolean>;
  dropMatch(id: string): Promise<void>;
  /** Lo stesso telefono passa all'ultima sessione che lo registra. */
  addDevice(tokenHash: string, device: Device): Promise<void>;
  dropDevice(endpoint: string): Promise<void>;
  devices(now: number): Promise<(Device & { who: string })[]>;
  /** Il valore salvato, oppure quello proposto se non c'era. */
  setting(key: string, initial: () => Promise<string>): Promise<string>;
  /** Foto JPEG in base64; tiene le ultime 60. */
  addPhoto(id: string, at: number, data: string): Promise<void>;
  photo(id: string): Promise<string | null>;
  dropPhotos(): Promise<void>;
  addSession(tokenHash: string, session: Session): Promise<void>;
  session(tokenHash: string): Promise<Session | null>;
  dropSession(tokenHash: string): Promise<void>;
  dropSessionsOf(who: string): Promise<void>;
  /** Conta un errore; se il periodo è scaduto riparte da uno. */
  fail(key: string, now: number, windowMs: number): Promise<void>;
  attempts(key: string): Promise<Attempts | null>;
  /** Toglie sessioni e conteggi scaduti. */
  tidy(now: number, windowMs: number): Promise<void>;
};

type Query = (text: string, params: unknown[]) => Promise<Record<string, unknown>[]>;

export function sqlStore(query: Query): Store {
  const parse = (value: unknown) => (typeof value === 'string' ? JSON.parse(value) : value) as Game;
  return {
    async load() {
      const [row] = await query('select version, state from murder.game where id = 1', []);
      return row ? { version: Number(row.version), state: parse(row.state) } : null;
    },
    async create(state) {
      await query('insert into murder.game (id, state) values (1, $1::text::jsonb) on conflict (id) do nothing', [JSON.stringify(state)]);
    },
    async save(version, state, { put, drop } = {}) {
      const rows = await query(
        `with saved as (
           update murder.game set state = $1::text::jsonb, version = version + 1 where id = 1 and version = $2::int returning version
         ), put as (
           insert into murder.matches (id, ended_at, data)
           select $3::text, $4::bigint, $5::text::jsonb from saved where $3::text is not null
           on conflict (id) do update set ended_at = excluded.ended_at,
             data = excluded.data || jsonb_strip_nulls(jsonb_build_object('title', murder.matches.data->'title', 'hidden', murder.matches.data->'hidden'))
         ), gone as (
           delete from murder.matches where id = $6::text and exists (select 1 from saved)
         )
         select version from saved`,
        [JSON.stringify(state), version, put?.id ?? null, put?.end ?? null, put ? JSON.stringify(put) : null, drop ?? null],
      );
      return rows.length === 1;
    },
    async matches() {
      return (await query("select data - 'story' - 'stats' as data, jsonb_exists(data, 'story') as filmed from murder.matches order by ended_at desc limit 500", [])).map((r) => ({ ...(parse(r.data) as unknown as Match), filmed: r.filmed === true }));
    },
    async match(id) {
      const [row] = await query('select data from murder.matches where id = $1', [id]);
      return row ? (parse(row.data) as unknown as Match) : null;
    },
    async amend(id, patch) {
      return (await query('update murder.matches set data = data || $2::text::jsonb where id = $1 returning id', [id, JSON.stringify(patch)])).length === 1;
    },
    async dropMatch(id) {
      await query('delete from murder.matches where id = $1', [id]);
    },
    async addDevice(hash, d) {
      await query(
        `insert into murder.devices (endpoint, session, p256dh, auth) values ($1, $2, $3, $4)
         on conflict (endpoint) do update set session = excluded.session, p256dh = excluded.p256dh, auth = excluded.auth`,
        [d.endpoint, hash, d.p256dh, d.auth],
      );
    },
    async dropDevice(endpoint) {
      await query('delete from murder.devices where endpoint = $1', [endpoint]);
    },
    async devices(now) {
      return (await query('select d.endpoint, d.p256dh, d.auth, s.who from murder.devices d join murder.sessions s on s.token_hash = d.session where s.expires_at > $1::bigint', [now])) as never;
    },
    async setting(key, initial) {
      const get = async () => (await query('select value from murder.settings where key = $1', [key]))[0]?.value as string | undefined;
      const found = await get();
      if (found !== undefined) return found;
      await query('insert into murder.settings (key, value) values ($1, $2) on conflict (key) do nothing', [key, await initial()]);
      return (await get())!;
    },
    async addPhoto(id, at, data) {
      await query('insert into murder.photos (id, at, data) values ($1, $2::bigint, $3)', [id, at, data]);
      await query('delete from murder.photos where id not in (select id from murder.photos order by at desc limit 60)', []);
    },
    async photo(id) {
      return ((await query('select data from murder.photos where id = $1', [id]))[0]?.data as string | undefined) ?? null;
    },
    async dropPhotos() {
      await query('delete from murder.photos', []);
    },
    async addSession(hash, s) {
      await query('insert into murder.sessions (token_hash, who, expires_at) values ($1, $2, $3::bigint)', [hash, s.who, s.expiresAt]);
    },
    async session(hash) {
      const [row] = await query('select who, expires_at from murder.sessions where token_hash = $1', [hash]);
      return row ? { who: String(row.who), expiresAt: Number(row.expires_at) } : null;
    },
    async dropSession(hash) {
      await query('delete from murder.sessions where token_hash = $1', [hash]);
    },
    async dropSessionsOf(who) {
      await query('delete from murder.sessions where who = $1', [who]);
    },
    async fail(key, now, windowMs) {
      await query(
        `insert into murder.attempts as a (key, fails, since) values ($1, 1, $2::bigint)
         on conflict (key) do update set
           fails = case when a.since <= $2::bigint - $3::bigint then 1 else a.fails + 1 end,
           since = case when a.since <= $2::bigint - $3::bigint then $2::bigint else a.since end`,
        [key, now, windowMs],
      );
    },
    async attempts(key) {
      const [row] = await query('select fails, since from murder.attempts where key = $1', [key]);
      return row ? { fails: Number(row.fails), since: Number(row.since) } : null;
    },
    async tidy(now, windowMs) {
      await query('delete from murder.sessions where expires_at <= $1::bigint', [now]);
      await query('delete from murder.attempts where since <= $1::bigint', [now - windowMs]);
    },
  };
}

type Memory = { game: { version: number; state: Game } | null; sessions: Record<string, Session>; attempts: Record<string, Attempts>; matches: Match[]; devices: Record<string, Device & { session: string }>; settings: Record<string, string>; photos?: Record<string, string> };

/** Per i test e per la demo; "persist" riceve una copia a ogni modifica. */
export function memoryStore(initial?: Memory, persist: (m: Memory) => void = () => {}): Store {
  const m: Memory = initial ?? { game: null, sessions: {}, attempts: {}, matches: [], devices: {}, settings: {} };
  const done = () => persist(m);
  return {
    load: async () => structuredClone(m.game),
    create: async (state) => {
      m.game ??= { version: 1, state };
      done();
    },
    save: async (version, state, { put, drop } = {}) => {
      if (m.game?.version !== version) return false;
      const old = put && m.matches.find((x) => x.id === put.id);
      if (put || drop) m.matches = m.matches.filter((x) => x.id !== (put?.id ?? drop));
      if (put) m.matches.push({ ...structuredClone(put), ...(old?.title !== undefined ? { title: old.title } : {}), ...(old?.hidden !== undefined ? { hidden: old.hidden } : {}) });
      m.game = { version: version + 1, state: structuredClone(state) };
      done();
      return true;
    },
    addPhoto: async (id, _at, data) => {
      m.photos = { ...m.photos, [id]: data };
      done();
    },
    photo: async (id) => m.photos?.[id] ?? null,
    dropPhotos: async () => {
      m.photos = {};
      done();
    },
    addSession: async (hash, s) => {
      m.sessions[hash] = s;
      done();
    },
    matches: async () => structuredClone(m.matches).map(({ story, stats: _stats, ...x }) => ({ ...x, filmed: !!story })),
    match: async (id) => structuredClone(m.matches.find((x) => x.id === id) ?? null),
    amend: async (id, patch) => {
      const found = m.matches.find((x) => x.id === id);
      if (found) Object.assign(found, patch);
      done();
      return !!found;
    },
    dropMatch: async (id) => {
      m.matches = m.matches.filter((x) => x.id !== id);
      done();
    },
    addDevice: async (hash, d) => {
      m.devices[d.endpoint] = { ...d, session: hash };
      done();
    },
    dropDevice: async (endpoint) => {
      delete m.devices[endpoint];
      done();
    },
    devices: async (now) => Object.values(m.devices).flatMap(({ session, ...d }) => (m.sessions[session]?.expiresAt > now ? [{ ...d, who: m.sessions[session].who }] : [])),
    setting: async (key, initial) => {
      m.settings[key] ??= await initial();
      done();
      return m.settings[key];
    },
    session: async (hash) => m.sessions[hash] ?? null,
    dropSession: async (hash) => {
      delete m.sessions[hash];
      done();
    },
    dropSessionsOf: async (who) => {
      for (const [hash, s] of Object.entries(m.sessions)) if (s.who === who) delete m.sessions[hash];
      done();
    },
    fail: async (key, now, windowMs) => {
      const a = m.attempts[key];
      m.attempts[key] = !a || a.since <= now - windowMs ? { fails: 1, since: now } : { ...a, fails: a.fails + 1 };
      done();
    },
    attempts: async (key) => m.attempts[key] ?? null,
    tidy: async (now, windowMs) => {
      for (const [k, s] of Object.entries(m.sessions)) if (s.expiresAt <= now) delete m.sessions[k];
      for (const [k, a] of Object.entries(m.attempts)) if (a.since <= now - windowMs) delete m.attempts[k];
      done();
    },
  };
}
