import type { RoleId } from './game';

/** Testi privati del fascicolo: obiettivo e consigli. */
export const GUIDE: Record<RoleId, { goal: string; tips: string[] }> = {
  sceriffo: {
    goal: 'Trova i Maniac ed eliminali prima che finiscano la città.',
    tips: ['Non rivelare subito chi sei: ti colpirebbero per primo.', 'Confronta l’ora dei delitti con gli alibi prima di sparare.', 'Spari da questo fascicolo: scegli il nome, il luogo e l’ora.'],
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
    goal: 'Fai arrivare a tutti la notizia giusta, al momento giusto.',
    tips: ['Hai un articolo solo: aspetta un indizio vero.', 'Nessuno sa chi scrive. Nemmeno i Maniac.', 'Durante un Blackout non puoi pubblicare.'],
  },
  sensitiva: {
    goal: 'Scopri chi sta con chi, un legame alla volta.',
    tips: ['Metti in coppia un sospetto con qualcuno di cui ti fidi.', '“Fazioni diverse” vuol dire che almeno uno dei due mente.', 'Il Giullare sta da solo: con lui la risposta è sempre no.'],
  },
  gatto: {
    goal: 'Sfrutta la tua seconda vita per incastrare i Maniac.',
    tips: ['Dopo l’agguato fallito sai chi ti ha attaccato: raccontalo bene.', 'La seconda vita vale una volta sola.', 'Il Tribunale e lo Sceriffo ti eliminano come chiunque.'],
  },
  ventriloquo: {
    goal: 'Elimina i Superstiti e fai litigare quelli che restano.',
    tips: ['Imita il modo di scrivere della persona che scegli.', 'Usa la voce di chi non sta guardando il telefono.', 'Il Mastermind sa sempre che sei stato tu.'],
  },
  sabotatore: {
    goal: 'Elimina i Superstiti e spegni chi può fermarvi.',
    tips: ['Prima capisci chi ha un potere, poi colpisci.', 'Chi viene sabotato lo scopre, ma non sa da chi.', 'Sulla Celebrità e sul Miracolato funziona anche in segreto.'],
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
