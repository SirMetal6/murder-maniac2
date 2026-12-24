# Collegare il server

Si fa una volta sola, da computer. Il piano gratuito basta.

## 1. Crea il progetto su Supabase
1. Entra su [supabase.com](https://supabase.com) con il tuo account GitHub.
2. Crea un nuovo progetto. Come regione scegli Francoforte o un'altra in Europa. La password del database puoi farla generare: non servirà qui.
3. In **Project Settings → General** copia il codice del progetto (Project ID, circa 20 lettere).
4. In [Account → Access Tokens](https://supabase.com/dashboard/account/tokens) crea un token e copialo. Vale per tutto l'account: trattalo come una password.

## 2. Dai i dati a GitHub
Nel repository apri **Settings → Secrets and variables → Actions**.

| Scheda | Nome | Valore |
|---|---|---|
| Secrets | `SUPABASE_ACCESS_TOKEN` | il token |
| Secrets | `MASTER_PASSWORD` | una password nuova per il Mastermind, almeno 12 caratteri |
| Variables | `PROGETTO_SUPABASE` | il codice del progetto |

Non scriverli in chat né nei file.

## 3. Accendi il sito
1. GitHub Pages gratuito richiede un repository pubblico: **Settings → General → Change visibility**. Il codice sarà visibile, i segreti no.
2. In **Settings → Pages**, alla voce Source, scegli **GitHub Actions**.

Quando il lavoro arriva su `main`, sito e server si pubblicano da soli.

## 4. Metti l'app sui telefoni
Indirizzo: `https://sirmetal6.github.io/murder-maniac2/`
- **iPhone:** aprilo con Safari, **Condividi → Aggiungi alla schermata Home**, poi apri Maniac da lì ed entra. Su iPhone le notifiche funzionano solo così.
- **Android:** aprilo con Chrome e usa **Installa l'app**.
- In **Partita** (o in **Regole**, per il Mastermind) tocca **Attiva le notifiche**: ne arriva subito una di prova.

## Da sapere
- La classifica è pubblica: mostra nomi, ruoli e punti delle partite concluse, mai di quella in corso.
- Per cambiare la password del Mastermind: aggiorna `MASTER_PASSWORD`, poi **Actions → Pubblica il server → Run workflow**. Chi era dentro come Mastermind esce.
- Non toccare `CODE_PEPPER` su Supabase: cambiarlo annulla tutti i codici dei giocatori.
- Il piano gratuito mette in pausa i progetti fermi da circa una settimana. Prima di una partita apri Supabase e, se serve, riattivalo.
