# Murder Maniac

Gioco dal vivo di deduzione sociale: uno di voi è l'assassino, il telefono custodisce i segreti.

App installabile con accessi, partita completa, 20 ruoli, notifiche, classifica, archivio e [aggiornamenti](src/content/updates.ts). A ogni pubblicazione si aggiunge una voce agli aggiornamenti.

[Collegare il server](docs/supabase.md) · [Progetto](docs/superpowers/specs/2026-12-24-murder-maniac-design.md)

```bash
npm install
npm run dev      # prova in locale
npm test         # test
npm run build    # crea il sito in dist/
```

Con Playwright installato: `scripts/check-home.cjs` controlla la home, `scripts/check-game.cjs` gioca una partita intera nel browser, `scripts/check-sound.cjs` prova i suoni all’apertura, `scripts/check-show.cjs` prova intro, cambi pagina, impostazioni, data e ora e aggiornamento automatico, `scripts/check-deck.cjs` sfoglia la presentazione da telefono a 4K, `scripts/build-demo.cjs demo.html` crea una demo in un solo file.

Password e chiavi non vanno mai nel repository.
