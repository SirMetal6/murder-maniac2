import type { RoleId } from './game';

/** Testi privati del fascicolo: obiettivo e consigli. */
export const GUIDE: Record<RoleId, { goal: string; tips: string[] }> = {
  sceriffo: {
    goal: 'Trova i Maniac ed eliminali prima che finiscano la città.',
    tips: ['Non rivelare subito chi sei: ti colpirebbero per primo.', 'Confronta l’ora dei delitti con gli alibi prima di sparare.', 'Spari da questo fascicolo: scegli il nome, il luogo e l’ora. Il Mastermind conferma.'],
  },
  giudice: {
    goal: 'Proteggi gli innocenti dalle condanne affrettate.',
    tips: ['Dopo ogni condanna apri il fascicolo: il veto si usa da qui.', 'Risparmia il veto per chi conta davvero, come lo Sceriffo o la Spia.', 'Vota sempre: in parità decide la tua scelta.'],
  },
  spia: {
    goal: 'Interroga il Mastermind e smaschera chi mente.',
    tips: ['Fai domande precise sugli alibi, non sui ruoli.', 'Torna qui spesso: il Mastermind può mandarti un indizio.', 'Usa le risposte senza dire da dove arrivano.'],
  },
  celebrita: {
    goal: 'Unisci i Superstiti e fatti vedere sempre in compagnia.',
    tips: ['Più testimoni hai, più è difficile colpirti.', 'Usa la tua fama per convincere gli indecisi.', 'Tieni d’occhio chi si allontana quando arrivi.'],
  },
  sindaco: {
    goal: 'Metti da parte i voti e usali quando possono decidere.',
    tips: ['Nelle prime sedute, con pochi indizi, conviene astenersi.', 'Non dire quanti voti hai da parte.', 'Quando un Maniac è allo scoperto, usali tutti.'],
  },
  superstite: {
    goal: 'Raccogli indizi, resta in vita e fai condannare i Maniac.',
    tips: ['Muoviti in coppia o in gruppo.', 'Fatti vedere: gli altri devono poter confermare il tuo alibi.', 'Non sprecare mai un voto.'],
  },
  medico: {
    goal: 'Tieni in vita chi conta, senza farti notare.',
    tips: ['Proteggi chi si è esposto: di solito è il prossimo.', 'La protezione dura 12 ore: usala prima delle ore rischiose.', 'Se un agguato fallisce, lo saprete tutti. Chi hai salvato no.'],
  },
  becchino: {
    goal: 'Scopri chi erano i morti e restringi il cerchio.',
    tips: ['Aspetta che la morte sia annunciata.', 'Controlla chi è stato condannato: era davvero un Maniac?', 'Se dici quello che sai, diventi un bersaglio.'],
  },
  giornalista: {
    goal: 'Scopri dove è successo davvero, e fallo sapere al momento giusto.',
    tips: ['Confronta il luogo che scopri con gli alibi di tutti.', 'Se il bollettino mentiva, in città c’è un Falsario: scrivilo.', 'Nessuno sa chi firma gli articoli. Se racconti il luogo, però, capiranno che sei tu.'],
  },
  sensitiva: {
    goal: 'Scopri chi sta con chi, un legame alla volta.',
    tips: ['Metti in coppia un sospetto con qualcuno di cui ti fidi.', '“Fazioni diverse” vuol dire che almeno uno dei due mente.', 'I neutrali stanno da soli: con loro la risposta è sempre no.'],
  },
  avvocato: {
    goal: 'Salva gli innocenti dal Tribunale, un cliente alla volta.',
    tips: ['Aspetta di capire dove vanno i voti, poi scegli il cliente.', 'La difesa si vede nel verdetto: chi hai salvato farà domande.', 'Attento a chi difendi: anche un Maniac sa piangere bene.'],
  },
  barista: {
    goal: 'Offri da bere al Maniac prima che colpisca.',
    tips: ['Scegli chi sospetti, non chi vuoi proteggere.', 'Se un agguato fallisce nelle 12 ore dopo il tuo giro, forse hai trovato il Maniac.', 'Anche il Medico fa fallire gli agguati: non saltare alle conclusioni.'],
  },
  portinaia: {
    goal: 'Tieni d’occhio il palazzo e scopri chi si muove di nascosto.',
    tips: ['Anche i Superstiti usano i loro poteri: muoversi non vuol dire colpire.', 'Chi dice di essere un Superstite semplice non dovrebbe muoversi mai.', 'Confronta il tuo turno di guardia con l’ora dei delitti.'],
  },
  notaio: {
    goal: 'Raccogli indizi. Se ti uccidono, sarà il testamento a parlare.',
    tips: ['Non dire chi sei: un Maniac furbo userà l’Occultamento.', 'Oppure dillo a voce alta: potrebbero aver paura di colpirti.', 'Il Tribunale e lo Sceriffo non aprono il testamento.'],
  },
  ventriloquo: {
    goal: 'Elimina i Superstiti e fai litigare quelli che restano.',
    tips: ['Imita il modo di scrivere della persona che scegli.', 'Usa la voce di chi non sta guardando il telefono.', 'Il Mastermind sa sempre che sei stato tu.'],
  },
  sabotatore: {
    goal: 'Elimina i Superstiti e spegni chi può fermarvi.',
    tips: ['Prima capisci chi ha un potere, poi colpisci.', 'Chi viene sabotato lo scopre, ma non sa da chi.', 'Sulla Celebrità e sul Notaio funziona prima di un delitto: niente luogo, niente testamento.'],
  },
  falsario: {
    goal: 'Elimina i Superstiti e fai combaciare il tuo alibi con l’ora che vuoi.',
    tips: ['Scegli un’ora in cui eri in mezzo a tanta gente.', 'Un’ora impossibile ti smaschera: la vittima era viva?', 'Il Giornalista può scoprire che il bollettino mente.'],
  },
  cacciatore: {
    goal: 'Fai condannare il tuo bersaglio dal Tribunale. Solo così vinci.',
    tips: ['Il bersaglio è innocente: servono buone bugie.', 'Devi essere vivo quando lo condannano.', 'Non insistere troppo sullo stesso nome: qualcuno capirà.'],
  },
  giullare: {
    goal: 'Fatti condannare dal Tribunale. Solo così vinci.',
    tips: ['Sembra colpevole, ma non troppo: nessuno deve capire il gioco.', 'Alibi confusi e voti strani aiutano.', 'Evita lo Sceriffo: se ti spara, hai perso.'],
  },
  maniac: {
    goal: 'Elimina i Superstiti senza farti scoprire.',
    tips: ['Dopo il delitto segnalalo subito da qui e costruisciti un alibi.', 'Con più Maniac i poteri si dividono: decidete insieme quando usarli.', 'Se un complice viene scoperto, non difenderlo troppo.'],
  },
};
