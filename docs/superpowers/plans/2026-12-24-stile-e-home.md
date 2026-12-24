# Stile e home: piano di lavoro

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Home pubblica nuova, con lo stile comune di tutta l'app, pubblicabile su GitHub Pages.

**Architecture:** Sito statico React. Testi in `src/content`, componenti riutilizzabili in `src/ui`, pagine in `src/pages`, colori e misure in `src/styles/tokens.css`. Nessuna chiamata a server in questa parte.

**Tech Stack:** Vite, React, TypeScript, Vitest, Testing Library, axe-core, Playwright già installato nell'ambiente.

**Spec:** `docs/superpowers/specs/2026-12-24-murder-maniac-design.md`

## Global Constraints
- Testi di lettura da 16px, minimo assoluto 14px. Contrasto almeno 4,5:1.
- Pulsanti a pillola alti almeno 48px, schede con angoli da 20px, un solo pulsante principale visibile.
- Rosso solo per l'azione principale; colori dei ruoli solo su icona ed etichetta.
- Animazioni da 150 a 500 ms, assenti con "riduci movimento"; al massimo una continua per schermata.
- Nessuno scorrimento orizzontale a 320px. Zoom libero. Caratteri inclusi nel sito.
- Percorsi relativi: il sito vive in `/murder-maniac2/`.

## Review Focus
- Testo ingrandito al 200%: niente testo tagliato o coperto (Task 3).
- Solo tastiera: fascicolo e ruoli si aprono con Invio e Spazio (Task 2).
- "Riduci movimento": nessuna animazione attiva (Task 3).
- Indirizzo con `#` sconosciuto: mostra la home (Task 2).
- Schermo da 320px: nessuno scorrimento orizzontale (Task 3).

### Task 1: Base, testi e colori
**Files:** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/content/game.ts`, `src/styles/tokens.css`; test `tests/content.test.ts`, `tests/contrast.test.ts`

**Produces:** `type Role = { id: RoleId; name: string; faction: 'superstiti' | 'maniac'; power: string; detail: string }`, `ROLES: Role[]`, `RULES`, `WEAPONS: { title: string; text: string }[]`

- [x] Test: 7 ruoli con id unici, uno solo `maniac`; 3 regole; 3 armi.
- [x] Test: ogni coppia testo/fondo dei token supera 4,5:1.
- [x] Verificare che falliscano, implementare, `npm test` verde, commit.

### Task 2: Componenti e home
**Files:** `src/ui/{Dossier,RoleCard,Stamp,Icon}.tsx`, `src/pages/{Home,Enter}.tsx`, `src/App.tsx`, `src/styles/app.css`, `src/styles/motion.css`; test `tests/home.test.tsx`

**Produces:** `Dossier({ role, open, onToggle })`, `RoleCard({ role })`, `routeFrom(hash: string): 'home' | 'enter'`

- [x] Test: `routeFrom('#/entra')` è `enter`, ogni altro valore è `home`.
- [x] Test: il ruolo nel fascicolo non è nel documento finché è chiuso; `aria-expanded` cambia con Invio.
- [x] Test: una scheda ruolo si apre con Spazio; esiste un solo `h1`.
- [x] Verificare che falliscano, implementare, `npm test` verde, commit.

`Enter` in questa parte dice che l'accesso non è ancora attivo: arriva con la seconda parte.

### Task 3: Prova nel browser e pubblicazione
**Files:** `scripts/check-home.cjs`, `.github/workflows/pages.yml`, `README.md`, `.gitignore`

- [x] Script su 320, 390 e 1280px: axe senza violazioni, nessuno scorrimento orizzontale, controlli alti almeno 44px, testi da 14px in su, nessuna animazione con "riduci movimento", nessun errore in console, testo al 200% senza tagli.
- [x] Workflow: su `main` esegue `npm ci`, `npm test`, `npm run build` e pubblica `dist`.
- [x] `npm run build` e script verdi, commit, push sul ramo di lavoro.

## Revisione della home
Dopo la prima prova il proprietario ha chiesto un aspetto più iconico e animato. `Dossier`, `RoleCard` e `Stamp` sono usciti dalla home, sostituiti da `Wordmark`, `Figure`, `Lineup` e dalle carte dei ruoli. Lo stile aggiornato è nel progetto e prevale sui vincoli di colore scritti sopra.
