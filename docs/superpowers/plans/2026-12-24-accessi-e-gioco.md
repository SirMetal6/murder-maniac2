# Accessi e schermate di gioco: piano di lavoro

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Partita completa giocabile: accessi, ruoli, delitti, Tribunale, Intelligence, timer. Notifiche, archivio, classifica e aggiornamenti restano alla parte successiva.

**Architecture:** Le regole sono funzioni pure su un unico stato di partita, condivise da server, test e demo. Una funzione Supabase le espone; lo stato sta in una riga con numero di versione, così due azioni contemporanee non si sovrascrivono. Il sito riceve solo la vista permessa a chi chiede.

**Tech Stack:** TypeScript, React, Supabase Edge Functions, Postgres. PGlite nei test per provare il vero SQL.

**Spec:** `docs/superpowers/specs/2026-12-24-murder-maniac-design.md`

## Global Constraints
- Codici di 6 cifre, mostrati solo alla creazione; nel database solo impronte.
- 5 errori: attesa di 15 minuti. Sessioni di 30 giorni al massimo.
- Mai inviare a un giocatore ruoli altrui, delitti non pubblicati, numero di Maniac o appunti.
- Le scadenze si applicano a ogni lettura. Il controllo a orario arriva con le notifiche, che ne hanno bisogno.
- La maggioranza dell'Intelligence si calcola su tutti i giocatori che risultano vivi: contare solo i Superstiti rivelerebbe quanti sono i Maniac.

- Le tabelle le crea la funzione al primo avvio: chi pubblica non deve gestire anche la password del database.

## Review Focus
- Vittima non ancora annunciata che viene condannata: il bollettino esce subito e nessun altro muore.
- Pausa durante un Tribunale aperto: tutte le scadenze slittano.
- Due azioni nello stesso istante: contano entrambe.
- Nomi uguali con maiuscole o spazi diversi: rifiutati.
- Codice rigenerato: la vecchia sessione smette di funzionare.

### Task 1: Regole
**Files:** `supabase/functions/_shared/{types,engine,views}.ts`; test `tests/engine.test.ts`, `tests/views.test.ts`

**Produces:** `newGame(): Game`, `apply(game, actor, action, ctx): Game`, `settle(game, now): Game`, `suggestRoles(n): Record<RoleId, number>`, `playerView(game, id, now)`, `masterView(game, now)`

- [ ] Test di ogni regola del progetto, poi codice.

### Task 2: Server e accessi
**Files:** `supabase/functions/_shared/{api,store}.ts`, `supabase/functions/api/index.ts`, `supabase/functions/_shared/schema.ts`, `supabase/config.toml`; test `tests/api.test.ts`

**Produces:** `createApi({ store, masterPassword, pepper }): (req: Request) => Promise<Response>`, `sqlStore(query)`, `memoryStore()`

- [ ] Test su accesso, blocco, sessioni, concorrenza e doppio invio, con lo stesso SQL usato in produzione.

### Task 3: Schermate
**Files:** `src/game/*`, `src/styles/game.css`; test `scripts/check-game.cjs`

- [ ] Partita completa nel browser con Mastermind e giocatori; accessibilità su ogni schermata a 320, 390 e 1280px.

### Task 4: Demo e pubblicazione
**Files:** `src/demo.ts`, `.github/workflows/pages.yml`, `.github/workflows/server.yml`, `docs/supabase.md`

- [ ] Demo in un solo file, con dati finti sul telefono. Guida per collegare Supabase.
