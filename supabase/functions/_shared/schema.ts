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

alter table murder.game enable row level security;
alter table murder.sessions enable row level security;
alter table murder.attempts enable row level security;
`;
