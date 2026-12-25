/** Eseguito a ogni avvio della funzione: crea ciò che manca e non tocca ciò che c'è. */
export const SCHEMA = `
-- Un avvio alla volta.
select pg_advisory_xact_lock(72656);

-- Schema privato: il sito non può leggerlo, ci arriva solo la funzione "api".
create schema if not exists murder;

create table if not exists murder.game (
  id smallint primary key default 1 check (id = 1),
  version integer not null default 1,
  state jsonb not null
);

create table if not exists murder.sessions (
  token_hash text primary key,
  who text not null,
  expires_at bigint not null
);
create index if not exists sessions_who on murder.sessions (who);

create table if not exists murder.attempts (
  key text primary key,
  fails integer not null,
  since bigint not null
);

-- Telefoni che ricevono le notifiche: spariscono insieme alla sessione.
create table if not exists murder.devices (
  endpoint text primary key,
  session text not null references murder.sessions (token_hash) on delete cascade,
  p256dh text not null,
  auth text not null
);

-- Partite concluse, per classifica e archivio.
create table if not exists murder.matches (
  id text primary key,
  ended_at bigint not null,
  data jsonb not null
);

-- Chiave con cui il server firma le notifiche, creata al primo uso.
create table if not exists murder.settings (
  key text primary key,
  value text not null
);

-- Foto mandate dal Mastermind: l'identificativo non si può indovinare.
create table if not exists murder.photos (
  id text primary key,
  at bigint not null,
  data text not null
);

alter table murder.photos enable row level security;
alter table murder.devices enable row level security;
alter table murder.matches enable row level security;
alter table murder.settings enable row level security;
alter table murder.game enable row level security;
alter table murder.sessions enable row level security;
alter table murder.attempts enable row level security;
`;
