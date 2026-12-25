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
  maniac: {
    goal: 'Elimina i Superstiti senza farti scoprire.',
    tips: ['Dopo il delitto segnalalo subito da qui e costruisciti un alibi.', 'Con più Maniac i poteri si dividono: decidete insieme quando usarli.', 'Se un complice viene scoperto, non difenderlo troppo.'],
  },
};
