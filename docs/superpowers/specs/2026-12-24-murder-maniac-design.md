# Murder Maniac: progetto della nuova app

**Stato:** approvato il 24 dicembre 2026, con il sito su GitHub al posto di Cloudflare. Supabase confermato per il server.

Le voci segnate **(proposta)** sono scelte di progetto non chieste esplicitamente: vanno controllate in fase di approvazione.

## Perché
Murder Maniac è un gioco dal vivo: indagini e omicidi avvengono di persona, l'app custodisce i segreti e fa da arbitro. Il sito attuale funziona, ma è affollato, poco leggibile sul telefono e protegge male ruoli e password. Il codice originale non è disponibile, quindi si riparte da zero.

**Riuscito se:** un giocatore capisce cosa può fare in pochi secondi, sul telefono, durante la partita; il Mastermind gestisce tutto dal telefono; nessuno può vedere il ruolo di un altro.

## Obiettivi
- Grafica nuova, pulita, accessibile, con pulsanti arrotondati e animazioni curate.
- Stesse regole di gioco di oggi.
- Accessi sicuri e notifiche sul telefono.

## Fuori dal progetto
- Più partite in contemporanea, registrazione libera, chat, altre lingue.
- Importare i dati del vecchio sito: classifica e archivio sono vuoti, i giocatori si reinseriscono.

## Da evitare
- Inviare al telefono di un giocatore dati che non deve conoscere, anche se non mostrati.
- Animazioni che rallentano un'azione o rivelano il ruolo a chi sta vicino.

## Approcci
- **Sito su GitHub Pages, segreti su Supabase (scelta):** codice e sito stanno su GitHub, come MetalGames. GitHub Pages pubblica solo pagine statiche: ruoli, voti e notifiche richiedono un server, affidato a Supabase, che ha un piano gratuito.
- **Tutto su Cloudflare:** un solo servizio, ma scartato dal proprietario, che vuole GitHub.
- **Grafica nuova sul vecchio server:** scartata. Restano i problemi di sicurezza e la dipendenza da Vercel.
- **Solo GitHub, senza server:** scartata. Chiunque potrebbe leggere i ruoli nel codice della pagina, e non ci sarebbero notifiche.

## Tecnica
- TypeScript ovunque. Interfaccia in React con Vite, indirizzi con `#` perché GitHub Pages non gestisce percorsi propri.
- Pubblicazione: un'azione di GitHub esegue i test, costruisce il sito e lo pubblica da `main`. Indirizzo: `sirmetal6.github.io/murder-maniac2`.
- Con il piano gratuito di GitHub, Pages funziona solo se il repository è pubblico.
- Server: una funzione Supabase è l'unico accesso al database. Le tabelle non sono leggibili direttamente dal sito.
- Un'operazione ogni minuto pubblica i bollettini programmati, chiude i Tribunali scaduti e conclude la partita a tempo. Le stesse scadenze sono ricontrollate a ogni lettura e applicate una volta sola.
- Il piano gratuito di Supabase può sospendere un progetto inattivo: tra una partita e l'altra potrebbe servire riattivarlo.
- Con l'app aperta lo stato si aggiorna ogni 10 secondi e dopo ogni azione; in secondo piano si ferma.
- App installabile sulla schermata Home, con notifiche Web Push. Su iPhone le notifiche richiedono l'installazione. I telefoni vanno registrati di nuovo.

## Sicurezza
- Il Mastermind accede con una password scelta alla prima configurazione e salvata tra i segreti di Supabase. Nessuna password predefinita.
- I giocatori accedono con nome e codice casuale di 6 cifre. Il codice si vede quando viene creato, poi si può solo rigenerare **(proposta)**.
- Nel database restano solo impronte dei codici, calcolate con una chiave segreta.
- Ogni accesso crea una sessione casuale, conservata sul telefono e valida al massimo 30 giorni: sito e server hanno indirizzi diversi e i cookie condivisi verrebbero bloccati da Safari. Rigenerare il codice chiude le sessioni di quel giocatore.
- Dopo 5 tentativi errati, attesa di 15 minuti per quel nome e quell'indirizzo di rete.
- È il server a decidere permessi e dati per ogni ruolo. Oggi ogni giocatore riceve anche il numero di Maniac vivi: nella nuova app no.
- Nessuna password o chiave nel repository.

## Regole di gioco

### Ruoli
| Ruolo | Fazione | Potere |
|---|---|---|
| Sceriffo | Superstiti | Un colpo. Se colpisce un innocente perde il diritto di voto |
| Giudice | Superstiti | Un veto su una condanna. A parità di voti decide la sua scelta |
| Spia | Superstiti | Una domanda al giorno al Mastermind, mai sull'identità di qualcuno. Può ricevere indizi |
| Celebrità | Superstiti | Se uccisa da un Maniac, il bollettino esce subito con arma e ora |
| Sindaco | Superstiti | Può astenersi e mettere da parte il voto, poi usare i voti in riserva |
| Superstite semplice | Superstiti | Nessuno |
| Maniac | Maniac | Conosce i complici. Blackout e Occultamento: un Maniac solo li ha entrambi, in due ne hanno uno a testa, dal terzo in poi nessuno |

Il changelog attuale nomina un "Medico Legale" che non esiste tra i ruoli assegnabili: resta fuori **(proposta)**.

### Delitti e bollettini
- Il Maniac segnala il delitto dal suo fascicolo e il Mastermind lo conferma o lo rifiuta. Il Mastermind registra vittima, arma, luogo, ora e ritardo: subito, 15, 30 (predefinito) o 60 minuti.
- Il bollettino mostra vittima, arma e ora. Il luogo resta segreto, tranne quando muore la Celebrità o è attiva la Sorveglianza Satellitare. L'Occultamento nasconde arma, ora e luogo contro ogni potere.
- Fino alla pubblicazione gli altri vedono la vittima ancora viva, anche nei conteggi. La vittima passa subito alla schermata fantasma **(proposta)**.
- Il Mastermind può pubblicare testi liberi, modificare e cancellare bollettini.
- Il coprifuoco, se attivo, avvisa il Mastermind e segna il bollettino. L'attesa di 24 ore tra i delitti è facoltativa e spenta in partenza.

### Tribunale
- I superstiti vivi chiedono la convocazione; la soglia iniziale è 2. Raggiunta la soglia, il Mastermind apre la seduta: 15 minuti, 1, 12 o 24 ore.
- Ogni giocatore vivo con diritto di voto sceglie un sospettato o "Nessun colpevole". Il voto non si cambia dopo l'invio, salvo azzeramento del Mastermind **(proposta)**.
- Il Sindaco che si astiene mette da parte 1 voto. Se usa N voti di riserva, il suo voto vale 1 + N.
- Alla chiusura è condannato chi ha più voti. In parità decide il Giudice, se ha votato una delle scelte pari; altrimenti nessun condannato **(proposta)**.
- Ruolo e fazione del condannato non vengono rivelati.
- Il veto è possibile fino all'apertura della seduta successiva **(proposta)** e riporta in vita il condannato.
- Opzioni: voto segreto o palese; voti mancanti contati come "Nessun colpevole".

### Intelligence
Quando metà + 1 dei superstiti vivi la richiede, si attiva a sorte una regola. Ne vale una sola alla volta: resta almeno 24 ore, poi continua finché un'altra non prende il suo posto. Tra un'attivazione e l'altra passano 24 ore. Il Mastermind può sceglierla, e può toglierla prima per metterne un'altra.
- **Legge Marziale:** tutti i vivi possono uccidere, senza limiti.
- **Rinascita dello Spettro:** per 24 ore i Maniac morti collaborano e possono compiere un omicidio di squadra.
- **Seduta Spiritica:** i fantasmi votano al Tribunale, sempre in segreto.
- **Sorveglianza Satellitare:** i bollettini futuri mostrano il luogo del delitto.
- **Stato d'Assedio:** basta una richiesta per convocare il Tribunale.
- **Scrutinio Palese:** tutte le votazioni future sono palesi. I voti dei fantasmi restano segreti.

### Durata e vittoria
- Durata iniziale 7 giorni, modificabile o infinita. La pausa blocca le azioni e sposta tutte le scadenze.
- A tempo scaduto vincono i Superstiti se non ci sono stati delitti, altrimenti i Maniac.
- Se muoiono tutti i Maniac, o i Maniac vivi eguagliano i superstiti vivi, l'app propone la fine al Mastermind, che conferma o continua **(proposta)**.
- I fantasmi non possono votare, salvo Seduta Spiritica, e sono invitati al silenzio.

## Schermate

### Pubbliche
- **Home:** cos'è il gioco, un solo pulsante "Entra in partita", le 3 regole d'oro, armi simulate, ruoli in schede apribili, classifica e archivio compatti se vuoti.
- **Accesso:** una sola pagina per giocatori e Mastermind.
- **Aggiornamenti:** novità e modifiche alle regole.

### Giocatore
Barra in basso con quattro sezioni:
- **Partita:** stato, tempo rimasto, ultimi bollettini, caduti, notifiche, richiesta all'Intelligence.
- **Ruolo:** fascicolo coperto; si apre al tocco e si richiude solo cambiando schermata. Dentro: obiettivo, potere, consigli, complici per i Maniac, domande per la Spia.
- **Tribunale:** richiesta, voto, risultati.
- **Appunti:** testo privato salvato da solo.

Le azioni urgenti, come un voto aperto, compaiono in cima a Partita. Pausa e morte hanno una schermata dedicata.

### Mastermind
Cinque aree, in basso sul telefono e di lato sul computer:
- **Giocatori:** elenco, codici, modifica completa, assegnazione casuale dei ruoli, gruppi pronti da 6 a 20.
- **Delitti:** nuovo bollettino, elenco, colpo dello Sceriffo, prove inquinate, conteggio e attesa.
- **Tribunale:** richieste, apertura, voti, chiusura, veto.
- **Messaggi:** notifiche con modelli pronti, dispositivi, domande e indizi della Spia.
- **Impostazioni:** pausa, durata, modificatori, Intelligence, registro, classifica, archivio con meme, aggiornamenti, azzeramento.

Le azioni irreversibili chiedono conferma e dicono cosa succederà. Per azzerare la partita bisogna scriverne il nome.

## Stile
Rivisto il 24 dicembre 2026: la prima home era ordinata ma poco riconoscibile.
- **Idea:** un manifesto ritagliato a due colori. Campi pieni di rosso, nero e crema, niente sfumature o bagliori.
- **Nome:** "Murder" e "Maniac" hanno sei lettere ciascuna e formano un blocco unico. La I di Maniac è un coltello.
- **Personaggi:** ogni ruolo è una figura nera con il volto nel colore di fondo e occhi che seguono il dito. Ogni ruolo ha un colore pieno, sempre accompagnato da nome e figura.
- **Luce spenta:** toccando il pulsante restano solo gli occhi; quando la luce torna, una vittima è diventata una sagoma tratteggiata.
- **Schermate di gioco:** stesso linguaggio, ma fondo nero e più calma. Il rosso pieno segnala i momenti forti: voto aperto, verdetto, morte.
- **Testi:** 16px o più per la lettura, 14px il minimo assoluto. Titoli molto pesanti e stretti. Caratteri inclusi nell'app.
- **Pulsanti:** a pillola, alti almeno 48px, uno solo principale visibile.

## Classifica
Rivista il 24 dicembre 2026 su richiesta del proprietario: non si compila più a mano.
- Ogni partita conclusa entra da sola in archivio; se viene riaperta ne esce, perché mostrerebbe i ruoli.
- Punti: squadra vincente 3, colpo dello Sceriffo su un Maniac 2, in vita alla fine 1, voto contro un vero Maniac 1, delitto 1.
- Podio animato, dettagli per persona, titoli automatici, partite giocate. Stesso nome, stessa persona.

## Animazioni
- **Scoperta del ruolo**, una volta per partita: la lama taglia il sigillo, due occhi si aprono al buio, il colore invade lo schermo e il personaggio salta fuori. Si può saltare e rivedere.
- **Morte**, una scena per causa: il Maniac al buio, il martello del Tribunale, lo sparo dello Sceriffo.
- Le lettere del nome cadono una alla volta, il coltello si pianta e il manifesto trema.
- I sospettati spuntano dal basso e battono le palpebre. È l'unica animazione continua.
- Le carte dei ruoli entrano in sequenza; ogni oggetto fa il suo gesto una volta, quando arriva sullo schermo.
- Il fascicolo del ruolo e lo spoglio dei voti avranno la loro animazione nelle schermate di gioco.
- Tutto si ferma con "riduci movimento" o con il pulsante in alto, che il telefono ricorda.

## Accessibilità
- Livello WCAG 2.2 AA: contrasto almeno 4,5:1, zoom libero, uso completo da tastiera, focus visibile.
- Etichette per lettori di schermo; voti, errori e nuovi bollettini annunciati.
- Nessuno scorrimento orizzontale a 320px di larghezza.

## Errori
- Senza rete resta visibile l'ultimo stato, con un avviso; le azioni non vengono messe in coda.
- Un'azione ripetuta per un doppio tocco vale una volta sola.
- Se una notifica non parte, l'evento resta comunque nell'app.

## Verifiche
- Test sulle regole: pareggi, Sindaco, veto, soglie, scadenze, pausa, vittoria.
- Test sui dati inviati: per ogni ruolo, nessun segreto altrui.
- Prova nel browser di una partita completa con Mastermind e giocatori, su telefono e computer.
- Controllo automatico di accessibilità su ogni schermata.

## Ordine dei lavori
1. Base del progetto, stile comune, home e anteprima da approvare.
2. Accessi, giocatori e ruoli.
3. Delitti, bollettini, Tribunale, Intelligence, timer.
4. Notifiche, archivio, classifica, aggiornamenti.
5. Partita di prova completa, poi uso reale.

## Cosa serve dal proprietario
- Repository pubblico, oppure un piano GitHub a pagamento, per attivare Pages.
- Un account Supabase gratuito, prima della seconda parte.
- La scelta della nuova password del Mastermind, da inserire direttamente in Supabase.

## Lasciato a chi costruisce
Struttura dei file, tabelle, nomi interni, icone e testi minori, nel rispetto di quanto scritto sopra.

## Aggiunte: chat, taccuino e Blackout

- **Chat:** generale (tutti e il Mastermind), canale segreto dei Maniac (lo legge anche il Mastermind, e funziona durante il Blackout), messaggi privati tra due giocatori. La riga del canale segreto è uguale per tutti: agli altri nega l'accesso. In partita i fantasmi leggono soltanto. Il Mastermind può chiuderla e cancellare messaggi. Restano gli ultimi 200 messaggi (80 nei privati).
- **Taccuino e alibi:** privati, nemmeno il Mastermind li vede. L'ora dell'alibi è del server; al Tribunale se ne mostra uno per seduta.
- **Ultime parole:** al massimo 140 caratteri, escono con la notizia della morte. Il Mastermind le legge prima e può bloccarle.
- **Blackout:** una volta per partita, per tutta la squadra dei Maniac. Per 30 minuti niente chat e niente richieste; i delitti si annunciano alla fine, tranne quello della Celebrità. Il Mastermind può vietarlo.

## Aggiunte: poteri dall'app e ingresso con link

- **Colpo e veto:** Sceriffo e Giudice li usano dal proprio fascicolo, con effetto immediato. Il Mastermind riceve un avviso e può ancora registrarli a mano. Lo sparo chiede bersaglio, luogo, data e ora, e il bollettino li dice a tutti: è successo in pubblico. Il modulo è lo stesso per entrambi e risponde sempre: se manca qualcosa, dice cosa. Se lo Sceriffo mira a chi è già morto in segreto, esce quel bollettino e il colpo resta.
- **Presentazione in home:** dopo le regole, sei scene animate che spiegano la partita. Avanza da sola finché è sullo schermo, si ferma con un tocco, e senza animazioni si sfoglia a mano.
- **Fine del Blackout:** il Mastermind può interromperlo. I delitti fermi per il buio riprendono il loro orario; il potere resta usato.
- **Link e QR:** nome e codice stanno dopo `#`, quindi non arrivano ai server. Si vedono solo quando il codice viene creato. Si entra con un tocco di conferma e l'indirizzo viene ripulito.
- **Notifiche:** proposte una volta per telefono, al primo ingresso.
- **Mastermind:** ogni sezione ha il colore di un personaggio, con i numeri che contano e le cose da fare.

## Aggiunte: ruoli, fazioni e Spaventi (versione 2.0)

- **Fazioni:** Superstiti, Maniac, Neutrale. La propria è scritta nel fascicolo e nella scena di scoperta. L'elenco dei ruoli in partita, con quantità e poteri, è pubblico; chi li ha no.
- **Superstiti nuovi:** Medico (ogni 24 ore protegge una persona per 12 ore, un colpo solo), Becchino (ogni 24 ore scopre il ruolo di un morto annunciato), Giornalista (un articolo anonimo), Sensitiva (ogni 24 ore: due persone sono nella stessa fazione?), Miracolato (sopravvive al primo agguato).
- **Special Maniac:** Ventriloquo (un messaggio in chat a nome di un altro; il Mastermind vede la verità), Sabotatore (blocca un potere per 24 ore). Contano come Maniac per la vittoria e usano il canale segreto.
- **Giullare:** vince da solo se il Tribunale lo condanna e il Giudice non lo salva. Lo si rivela a fine partita.
- **Spaventi:** dieci scene a tutto schermo per una persona scelta, una ogni 10 minuti per ogni Maniac. Mai lampeggianti, si chiudono con un tocco; con "riduci movimento" sono ferme. Il Mastermind può vietarli.
- **Avatar:** 22 cappelli, 22 capelli, 20 occhi, 20 bocche, 20 vestiti, 8 sfondi. Non cambiano la figura del ruolo.
- **Fantasmi:** una scommessa su chi è un Maniac, un punto se indovinata. Il proprio assassino non vale.
- **Mastermind:** foto indizio nelle notifiche (rimpicciolite sul telefono, quindi senza posizione; indirizzo casuale), annullamento delle ultime dieci mosse, copia di sicurezza cifrata senza foto, blocchi apribili, Intelligence con gli stessi colori dei giocatori.
- **Fine partita:** premi, film dei delitti, chi era chi.
- **Novità immediate:** un canale Supabase Realtime dice solo "guarda", senza contenuti. L'app rallenta il controllo periodico solo dopo aver ricevuto un avviso vero.
- **Versione nuova:** l'app confronta `version.json` e propone di aggiornare.
- **Moduli:** l'invio parte dal tocco e non dal browser, perché i riquadri di anteprima possono bloccare i moduli.

## Aggiunte: ruoli e presentazione (versione 2.1)

- **Miracolato:** tolto. Chi lo era in una partita salvata diventa Superstite semplice; vale anche per classifica, archivio e copie di sicurezza.
- **Giornalista:** ogni 24 ore un'inchiesta su un delitto annunciato (luogo vero, e se arma e ora erano false) e ogni 24 ore un articolo senza firma. L'Occultamento blocca l'inchiesta.
- **Avvocato:** una persona per seduta, voti contro dimezzati per eccesso. Il verdetto dice chi è stato difeso, non da chi.
- **Barista:** ogni 24 ore; se chi beve colpisce entro 12 ore, il primo agguato fallisce. Serve che il Mastermind indichi chi ha colpito.
- **Portinaia:** ogni 24 ore sorveglia una persona per 12 ore e sa se si è mossa (potere o segnalazione), non come.
- **Notaio:** ucciso da un Maniac, il bollettino fa tre nomi, uno è un Maniac. Niente testamento con Occultamento o sabotaggio.
- **Falsario (Special Maniac):** arma e ora false nel bollettino dei delitti che segnala lui. Il Mastermind vede tutto.
- **Cacciatore di taglie (neutrale):** vince se il Tribunale condanna il suo bersaglio, un Superstite, mentre è vivo. Il bersaglio nuovo arriva solo quando la morte del primo è pubblica.
- **Special Maniac:** nessun limite per partita; 6 ore tra un uso e l'altro. Il Sabotatore tiene fuori uso una persona alla volta.
- **Scene dei poteri:** sabotaggio subìto, testamento e obiezione partono da sole; tutte le altre solo nel fascicolo aperto, perché direbbero il ruolo a chi guarda. La scena del sabotaggio subìto non nomina il potere. Ogni scena si vede una volta.
- **Proposta dei ruoli:** il Mastermind può chiederne un'altra; cambiano i ruoli speciali, non l'equilibrio.
- **Presentazione:** sei scene affiancate da scorrere. Non parte mai da sola; i disegni si muovono solo insieme al dito, dove il browser lo permette.

## Versione 2.2: Adesso

Scelta tra tre proposte: struttura di "Adesso", con la persona in grande presa da "Il palazzo". Il design precedente resta nel punto `design-2.1`.

- **Tre schede:** Home (la cosa da fare, poi righe per messaggi, Tribunale, Intelligence, notizie), Profilo (personaggio, fascicolo, strumenti privati, impostazioni), Giocatori (chat di gruppo e tutta la città).
- **Pagine:** Tribunale, Intelligence, sospetti, alibi, ultime parole, appunti, impostazioni, persona e conversazione si aprono sopra le schede. Il tasto Indietro del telefono le chiude e ritrova il punto di prima.
- **Segretezza:** la Home e la pagina di una persona sono uguali per tutti i ruoli. I poteri si usano solo dal fascicolo aperto; il canale segreto non compare tra i messaggi nuovi.
- **Votare contro** una persona dalla sua pagina porta in aula con il nome già scelto: il voto si conferma sempre lì.
- **Sito:** resta la home della 2.1, preferita a quella in una schermata. I sette volti del manifesto sono casuali fra tutti i ruoli; il ruolo pescato arriva al centro dello schermo.
- **Spaventi:** arrivano come falso avviso, con testi uguali o simili a quelli veri ma senza false notizie sulla partita. Con l'app aperta l'avviso si tocca; entrando dalla notifica del telefono lo spavento parte subito.

## Versione 2.3: Il regolamento

- **Home:** copertina, regolamento, ruoli possibili, podio, ultimo aggiornamento. Le sezioni su regole, armi e fantasmi non ci sono più: il contenuto è nella presentazione.
- **Presentazione:** una sola partita, con gli stessi cinque personaggi, in 16 scene e quattro capitoli (Inizio, Delitti, Indagini, Finale), un colore ciascuno. Ogni scena ha il fatto ("tale") e la regola che insegna ("rule"). È l'unico testo delle regole, uguale nella home e dentro la partita. Si cambia scena solo a mano; la scena si anima una volta quando arriva, si può rivedere, e senza animazioni mostra il finale.
- **Avatar:** 24 sfondi e tinte facoltative per cappello, capelli, vestiti e viso. Chi non l'ha mai cambiato tiene quello con cui è nato. In classifica compare l'avatar di adesso per chi è in partita, altrimenti l'ultimo salvato con la partita, altrimenti uno nato dal nome.

## Versione 2.4
- Home: sei riquadri "In breve" tra copertina e regolamento; regolamento, ruoli e podio stanno ciascuno in uno schermo di telefono.
- In partita: barra in basso più vicina al bordo (`--low`), "Attività" al posto di "Poi, con calma", testata piena da bordo a bordo perché iOS non sfochi ciò che scorre sotto l'orologio.
- **Tutorial** (al posto di "Come si gioca"): in breve, presentazione e 29 video. I video sono scene animate disegnate dal sito, non file: 9 sulle dinamiche, 20 sui ruoli (`src/content/videos.tsx`). Si aprono a tutto schermo; il tempo lo tiene la barra, quindi pausa e fine scena coincidono sempre. Con le animazioni spente si va avanti a mano.
- **Armi:** sono esempi di tre tipi (contatto, distanza, veleno). Si può sempre scrivere la propria.

## Dopo la 2.4
- **Diario degli aggiornamenti:** riparte da una sola voce, 1.0, che racconta il sito dopo il rifacimento grafico.
- **Chat con il Mastermind:** una per giocatore (`to: 'master'`), fuori dal gioco. Funziona sempre: da fantasmi, in pausa, durante il Blackout, a chat chiusa. La leggono solo loro due.
- **Reazioni:** tre pronte più una sola emoji a scelta; il server rifiuta qualsiasi testo.
- **Ruoli:** ovunque si elencano è scritto che li sceglie il Mastermind d'accordo con i giocatori.
- **Suoni:** tutto sintetizzato, nessun file. Tema in La minore (`src/ui/music.ts`): intero sul sito, a pezzi in partita, uguale per ogni ruolo. La scoperta del ruolo finisce invece con il motivo del ruolo (`src/ui/scores.ts`), come richiesto: chi è vicino può riconoscerlo. All'apertura i telefoni bloccano l'audio, quindi una scena arretrata aspetta un tocco (`Knock`); con i suoni spenti parte subito. I pezzi delle scene suonano quando parte la loro animazione (`SCENE` in `sound.ts`). Tace con l'app nascosta.
- **Copertina:** scenette casuali (dialogo, delitto, accusa, cambio) solo se si vede e con le animazioni accese.
- **Film:** `story()` sul server racconta la partita finita; `FilmArt.tsx` la disegna.
- **Ricomincia:** stessi giocatori, ruoli rimescolati, stessa durata; a partita in corso si riscrive il nome per conferma.
- **Intelligence:** dodici regole. Silenzio Radio dura 6 ore, Cessate il Fuoco 12, Rinascita dello Spettro 24; le altre fino alla successiva.
- **Audio all'apertura:** si prova subito; dove il browser lo vieta parte al primo tocco, ovunque sia. Niente schermate prima della home: provate e scartate.
- **Presentazione:** è il regolamento, per tutti: in home e nel Tutorial, e proposta al Mastermind mentre prepara la partita (`src/content/deck.tsx`, `src/ui/Deck.tsx`). Sostituisce quella a 16 scene, che ora è l'ultimo video (`MATCH_VIDEO`). Tutta vettoriale e in em, uguale da 720p al 4K; in verticale diventa una colonna. Non dice niente della partita in corso.

## Versione 1.1

- **Aggiornamento**: l'app confronta `version.json` all'apertura e quando torna in primo piano, e si ricarica da sola. Non lo fa se c'è una finestra aperta, un testo a metà o dei codici da copiare; se è in uso aspetta 20 secondi senza tocchi. Il pulsante "Aggiorna" resta solo se il tentativo non riesce.
- **Intro e cambi pagina**: `src/ui/Intro.tsx`, `src/ui/Passage.tsx`. Si spengono dalle Impostazioni e con le animazioni ridotte.
- **Partita in Corso**: `src/game/Idle.tsx`, scene a rotazione. Scene con i giocatori, mai con i ruoli; l'ordine non dipende da chi guarda.
- **Data e ora**: `src/ui/When.tsx`. Mai i selettori del telefono.
- **Video**: un solo orologio guida scene, passaggi, cartellini e barra. Nel passaggio la scena nuova entra sopra la vecchia, senza nero in mezzo. In home c'è solo "Come si gioca"; tutti gli altri e la presentazione stanno nella raccolta `#/video` (`src/ui/Collection.tsx`), che nel gioco si apre dal Tutorial.
- **Archivio Partite**: il film si salva con la partita conclusa (`story` in `murder.matches`) e si vede in home senza accesso (`archive`, `film`). Se la partita si riapre sparisce. Delle partite senza film resta un riassunto. Il Mastermind dà un titolo, nasconde o elimina (`editMatch`, `dropMatch`): nascosta resta in classifica solo con i punti, eliminata perde anche quelli.
- **Statistiche**: `stats(g)` in `film.ts`, salvate con la partita.
- **Film**: i colpevoli compaiono solo nell'ultimo atto; ogni elenco di nomi si divide in più scene, mai "e altri".
- **Scelte**: `src/ui/Choose.tsx`. Mai gli elenchi del telefono, né per le persone né per il resto.
- **Morti validate**: lo sparo dello Sceriffo è una segnalazione (`shot`) come i delitti. Nessuno muore e niente si svela finché il Mastermind non conferma. Il colpo confermato vale anche se intanto lo Sceriffo è morto.
- **Legge Marziale**: il modulo del delitto è in Home per ogni vivo, uguale per tutti.
- **Gara dei fantasmi**: chi è morto indica il ruolo dei vivi (mai dei morti; un Maniac mai dei complici) e può cambiare idea finché quella persona è viva. Alla fine 4, 3 e 2 punti ai primi tre, 1 agli altri; serve almeno un ruolo giusto. In parità sta davanti chi è morto per ultimo.

## Versione 1.2

- **Luci e ombre**: `src/styles/depth.css`, solo `box-shadow`, mai sfumature sotto i testi. Nei disegni le ombre sono forme (`shade`, `glow`, `cheek`), non filtri.
- **Occhi**: `.eyes` sparisce e compare `.lids` con lo stesso ritmo (`--blink`, `--wait`). Occhi e viso comuni in `src/ui/Face.tsx`.
- **Sospetti**: una scheda a testa, colorata dal giudizio; l'ordine non cambia mai.

## Versione 1.3

- **Partita in Corso** (`src/game/Idle.tsx`, `idle.css`): scene con i giocatori (sfilata, chiacchiere, faro, foto di gruppo), fantasmi e Maniac. Nessuna scena sui ruoli. Un tocco passa alla prossima.
- **Cutscene e cambi pagina** (`src/ui/Aura.tsx`, `stage.css`): raggi, onda d'urto, polvere, bande da cinema, ombre. Nella scoperta del ruolo la luce si accende solo insieme al colore.
- **Avatar** (`src/ui/heroes.ts`, `worlds.ts`, `costumes.ts`): pezzi e costumi divisi per mondo. Sono personaggi originali: del genere si riprende l'atmosfera, mai nomi, simboli o combinazioni di colori di personaggi esistenti. Aggiungendo pezzi si aggiornano i numeri in `_shared/avatar.ts`, e va pubblicato anche il server.
