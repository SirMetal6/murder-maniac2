import type { IntelId } from '../../supabase/functions/_shared/types.ts';
import type { RoleId } from '../content/game';
import { burst, tone, type Draw } from './sound';

type C = BaseAudioContext;
type O = AudioNode;
/** Semitoni sopra il La sotto il Do centrale. */
const hz = (n: number) => 220 * 2 ** (n / 12);
type Note = [delay: number, pitch: number, length?: number];
const play = (c: C, o: O, t: number, notes: Note[], gain: number, type: OscillatorType = 'triangle', attack = 0) => notes.forEach(([d, n, l = 0.25]) => tone(c, o, t + d, l, hz(n), hz(n), gain, type, attack));
const drum = (c: C, o: O, t: number, gain = 0.45) => { tone(c, o, t, 0.18, 170, 50, gain); burst(c, o, t, 0.05, 'lowpass', 1800, 300, gain * 0.6); };
const click = (c: C, o: O, t: number, gain = 0.25) => burst(c, o, t, 0.03, 'highpass', 3200, 2200, gain);
const swish = (c: C, o: O, t: number, length: number, from: number, to: number, gain = 0.35) => burst(c, o, t, length, 'bandpass', from, to, gain, length * 0.4);
const bell = (c: C, o: O, t: number, n: number, gain = 0.14, length = 1.4) => [1, 2.76, 5.4].forEach((k, i) => tone(c, o, t, length / (i + 1), hz(n) * k, hz(n) * k, gain / (i + 1)));
const metal = (c: C, o: O, t: number, gain = 0.09) => [1320, 2140, 3310].forEach((f) => tone(c, o, t, 0.45, f, f * 0.99, gain));
const gavel = (c: C, o: O, t: number) => { drum(c, o, t, 0.6); click(c, o, t, 0.2); };
const camera = (c: C, o: O, t: number) => { click(c, o, t, 0.35); click(c, o, t + 0.07, 0.25); tone(c, o, t + 0.1, 0.5, 2600, 5200, 0.018); };
const snip = (c: C, o: O, t: number) => { burst(c, o, t, 0.06, 'highpass', 5200, 3000, 0.35); metal(c, o, t + 0.04, 0.05); };
const spark = (c: C, o: O, t: number) => [0, 0.06, 0.17, 0.25].forEach((d) => burst(c, o, t + d, 0.05, 'highpass', 5000, 2600, 0.3));
const rip = (c: C, o: O, t: number) => burst(c, o, t, 0.22, 'bandpass', 1500, 5200, 0.35, 0.03);
const heart = (c: C, o: O, t: number, gain = 0.6) => [0, 0.2].forEach((d) => tone(c, o, t + d, 0.18, 78, 42, gain));

/** Un motivo per ruolo, circa un secondo e mezzo: apre il suo video e accompagna la scoperta. */
export const ROLE_SOUND: Record<RoleId, Draw> = {
  // Fischio da mezzogiorno di fuoco, speroni, cane che si arma.
  sceriffo: (c, o, t) => { play(c, o, t, [[0, 24, 0.13], [0.13, 29, 0.13], [0.26, 24, 0.13], [0.39, 29, 0.13], [0.52, 24, 0.7]], 0.15, 'sine', 0.02); [1.1, 1.4].forEach((d) => metal(c, o, t + d, 0.05)); [1.65, 1.75].forEach((d) => click(c, o, t + d, 0.3)); },
  giudice: (c, o, t) => { [0, 0.3].forEach((d) => gavel(c, o, t + d)); play(c, o, t, [[0.6, -9, 1.4], [0.6, 3, 1.4], [0.6, 7, 1.4], [0.6, 10, 1.4]], 0.08, 'sawtooth', 0.05); },
  // Basso cromatico in punta di piedi.
  spia: (c, o, t) => { play(c, o, t, [[0, -5, 0.2], [0.2, -5, 0.15], [0.4, -4, 0.3], [0.7, -3, 0.3], [1, -4, 0.3]], 0.3); [0.1, 0.3, 0.5, 0.7, 0.9].forEach((d) => click(c, o, t + d, 0.08)); play(c, o, t, [[1.3, 7, 1], [1.3, 10, 1], [1.3, 18, 1]], 0.09, 'triangle'); },
  celebrita: (c, o, t) => { [0, 0.22, 0.36, 0.7].forEach((d) => camera(c, o, t + d)); play(c, o, t, [[0.8, 15], [0.9, 19], [1, 22], [1.1, 27, 0.9]], 0.13); },
  sindaco: (c, o, t) => { play(c, o, t, [[0, 3, 0.28], [0.3, 3, 0.12], [0.42, 8, 0.4], [0.84, 12, 0.18], [1.04, 15, 0.8]], 0.12, 'sawtooth', 0.02); [0, 0.42, 0.84, 1.04].forEach((d) => drum(c, o, t + d, 0.35)); },
  medico: (c, o, t) => { [0, 0.5].forEach((d) => tone(c, o, t + d, 0.13, 988, 988, 0.13)); [0.12, 0.62].forEach((d) => heart(c, o, t + d, 0.4)); play(c, o, t, [[1.05, 3, 1.1], [1.05, 7, 1.1], [1.05, 10, 1.1], [1.05, 15, 1.1]], 0.09, 'triangle', 0.08); },
  becchino: (c, o, t) => { [0, 0.6].forEach((d) => { burst(c, o, t + d, 0.25, 'bandpass', 700, 2200, 0.35, 0.08); drum(c, o, t + d + 0.32, 0.3); }); bell(c, o, t + 1.1, -9, 0.22, 2); },
  giornalista: (c, o, t) => { [0, 0.1, 0.18, 0.31, 0.39, 0.5, 0.57, 0.7].forEach((d) => { click(c, o, t + d, 0.3); tone(c, o, t + d, 0.03, 320, 200, 0.12); }); bell(c, o, t + 0.86, 34, 0.12, 0.8); swish(c, o, t + 1.1, 0.35, 900, 3400); drum(c, o, t + 1.42, 0.25); },
  // Theremin e campanelli.
  sensitiva: (c, o, t) => { [[0, 12, 19], [0.5, 19, 15], [1, 15, 24]].forEach(([d, a, b]) => tone(c, o, t + d, 0.65, hz(a), hz(b), 0.13, 'sine', 0.12)); [0.9, 1.05, 1.2, 1.35].forEach((d, i) => bell(c, o, t + d, 27 + i * 3, 0.05, 0.8)); },
  avvocato: (c, o, t) => { play(c, o, t, [[0, 0, 0.18], [0, 7, 0.18], [0, 12, 0.18], [0.28, 2, 0.9], [0.28, 9, 0.9], [0.28, 14, 0.9], [0.28, 18, 0.9]], 0.12, 'sawtooth'); gavel(c, o, t + 0.28); rip(c, o, t + 1); },
  barista: (c, o, t) => { [0, 0.09, 0.17, 0.27, 0.36, 0.44, 0.53].forEach((d, i) => tone(c, o, t + d, 0.09, 260 + i * 45, 480 + i * 70, 0.16)); [0.85, 1.1].forEach((d) => [2093, 3140, 4420].forEach((f) => tone(c, o, t + d, 0.6, f, f, 0.06))); },
  portinaia: (c, o, t) => { bell(c, o, t, 19, 0.17, 0.9); bell(c, o, t + 0.45, 15, 0.17, 1.1); [1, 1.08, 1.19, 1.26].forEach((d) => metal(c, o, t + d, 0.04)); tone(c, o, t + 1.35, 0.5, 190, 330, 0.06, 'sawtooth', 0.15); },
  notaio: (c, o, t) => { [0, 0.24, 0.42, 0.7].forEach((d, i) => burst(c, o, t + d, 0.17, 'bandpass', 3800, 2600 + i * 500, 0.2, 0.04)); drum(c, o, t + 1.05, 0.6); play(c, o, t, [[1.15, 0, 0.8], [1.15, 7, 0.8]], 0.08); },
  superstite: (c, o, t) => { play(c, o, t, [[0, 12, 0.35], [0.25, 15, 0.35], [0.5, 19, 0.35], [0.75, 24, 1]], 0.15); play(c, o, t, [[0, 0, 0.7], [0.75, 3, 1], [0.75, 7, 1]], 0.09); },
  // La lama si affila, poi gli archi stridono.
  maniac: (c, o, t) => { [0, 0.28].forEach((d) => { burst(c, o, t + d, 0.24, 'highpass', 3000, 7500, 0.2, 0.08); tone(c, o, t + d, 0.3, 2400, 3300, 0.03); }); [0.7, 0.92, 1.14, 1.36].forEach((d) => [31, 32, 38].forEach((n) => tone(c, o, t + d, 0.17, hz(n), hz(n) * 0.97, 0.055, 'sawtooth'))); tone(c, o, t + 0.7, 1.3, 65, 41, 0.45); },
  // Due voci: quella acuta del pupazzo e quella bassa di chi lo muove.
  ventriloquo: (c, o, t) => { [[0, 700, 1000], [0.2, 900, 620], [0.95, 760, 1250]].forEach(([d, a, b]) => tone(c, o, t + d, 0.17, a, b, 0.07, 'square', 0.02)); [[0.48, 130, 170], [0.68, 160, 105]].forEach(([d, a, b]) => tone(c, o, t + d, 0.2, a, b, 0.14, 'sawtooth', 0.02)); [1.25, 1.33, 1.41].forEach((d) => { drum(c, o, t + d, 0.2); click(c, o, t + d, 0.2); }); },
  sabotatore: (c, o, t) => { [0, 0.28, 0.5, 0.67, 0.8, 0.89, 0.96].forEach((d) => { tone(c, o, t + d, 0.05, 1500, 1400, 0.1, 'square'); }); snip(c, o, t + 1.08); spark(c, o, t + 1.16); tone(c, o, t + 1.16, 0.9, 150, 36, 0.28, 'sawtooth'); },
  // Pressa da stampa, e una nota sbagliata che si corregge.
  falsario: (c, o, t) => { [0, 0.3, 0.6].forEach((d) => { drum(c, o, t + d, 0.35); swish(c, o, t + d + 0.1, 0.16, 1200, 2600, 0.25); }); tone(c, o, t + 0.95, 0.35, hz(13), hz(12.500), 0.12, 'triangle'); tone(c, o, t + 1.25, 0.8, hz(12.500), hz(15), 0.12, 'triangle'); },
  giullare: (c, o, t) => { [0, 0.09, 0.2, 0.29].forEach((d, i) => bell(c, o, t + d, 36 + (i % 2) * 4, 0.06, 0.4)); play(c, o, t, [[0.4, 24, 0.12], [0.52, 21, 0.12], [0.64, 23, 0.12], [0.76, 19, 0.12], [0.88, 15, 0.14]], 0.09, 'square'); tone(c, o, t + 1.1, 0.5, 130, 520, 0.2); bell(c, o, t + 1.55, 40, 0.07, 0.6); },
  cacciatore: (c, o, t) => { play(c, o, t, [[0, -4, 0.2], [0.2, 3, 0.2], [0.4, 8, 0.6]], 0.13, 'sawtooth', 0.04); tone(c, o, t + 1.1, 0.12, 240, 120, 0.25, 'triangle'); swish(c, o, t + 1.13, 0.22, 3200, 1200); drum(c, o, t + 1.38, 0.5); },
};

/** La coda di ogni regola dell'Intelligence, quando compare il disegno. */
const RULE: Record<IntelId, Draw> = {
  marziale: (c, o, t) => { for (let i = 0; i < 9; i++) burst(c, o, t + i * 0.07, 0.06, 'highpass', 1800, 1400, 0.1 + i * 0.02); drum(c, o, t + 0.66, 0.6); },
  spettro: (c, o, t) => [[0, 7, 14], [0.4, 14, 5]].forEach(([d, a, b]) => tone(c, o, t + d, 0.7, hz(a), hz(b), 0.13, 'sine', 0.2)),
  seduta: (c, o, t) => { [0, 0.3, 0.6].forEach((d) => drum(c, o, t + d, 0.4)); burst(c, o, t + 0.8, 0.9, 'bandpass', 2600, 900, 0.14, 0.4); },
  satellite: (c, o, t) => [0, 0.45, 0.9].forEach((d, i) => tone(c, o, t + d, 0.4, 1480, 1470, 0.13 / (i + 1))),
  assedio: (c, o, t) => [0, 0.5].forEach((d) => { tone(c, o, t + d, 0.27, 440, 760, 0.1, 'sawtooth', 0.03); tone(c, o, t + d + 0.24, 0.27, 760, 440, 0.1, 'sawtooth', 0.03); }),
  palese: (c, o, t) => [0, 0.12, 0.24, 0.36, 0.48].forEach((d, i) => { swish(c, o, t + d, 0.1, 1500, 2600); tone(c, o, t + d, 0.14, hz(12 + i * 3), hz(12 + i * 3), 0.1); }),
  silenzio: (c, o, t) => { burst(c, o, t, 0.9, 'bandpass', 1800, 2400, 0.25, 0.05); tone(c, o, t + 0.8, 0.12, 900, 300, 0.14); },
  tregua: (c, o, t) => { bell(c, o, t, 15, 0.12, 1.6); play(c, o, t, [[0.3, 3, 1.3], [0.3, 7, 1.3], [0.3, 10, 1.3]], 0.08, 'triangle', 0.15); },
  lampo: (c, o, t) => { for (let i = 0; i < 6; i++) click(c, o, t + i * 0.1, 0.25); burst(c, o, t + 0.65, 0.7, 'lowpass', 5000, 120, 0.5); },
  autopsia: (c, o, t) => { [0, 0.3].forEach((d) => tone(c, o, t + d, 0.1, 988, 988, 0.12)); tone(c, o, t + 0.6, 1.1, 988, 988, 0.1, 'sine', 0.02); },
  intercettazioni: (c, o, t) => [[697, 1209], [770, 1336], [852, 1477], [697, 1336], [941, 1209]].forEach((p, i) => p.forEach((f) => tone(c, o, t + i * 0.16, 0.12, f, f, 0.08))),
  taglia: (c, o, t) => [0, 0.11, 0.2, 0.33, 0.4, 0.55].forEach((d, i) => bell(c, o, t + d, 34 + (i % 3) * 4, 0.07, 0.4)),
};

/** Scene a tutto schermo: ogni colpo cade quando si vede. I tempi sono quelli dei fogli di stile. */
export const SCENE_SOUND = {
  // Due scatti della polizia, poi il buio.
  crime: (c, o, t) => { [0.5, 1.35].forEach((d) => camera(c, o, t + d)); burst(c, o, t + 2.05, 1.6, 'lowpass', 420, 50, 0.7, 0.05); [0, 1, 6].forEach((n) => tone(c, o, t + 2.1, 1.9, hz(n - 12), hz(n - 12) * 0.98, 0.07, 'sawtooth', 0.1)); heart(c, o, t + 2.9, 0.5); },
  shot: (c, o, t) => { [0.1, 0.24].forEach((d) => click(c, o, t + d, 0.3)); burst(c, o, t + 0.62, 0.5, 'lowpass', 7000, 180, 0.5); tone(c, o, t + 0.62, 0.25, 160, 38, 0.45); [1.2, 1.36, 1.46].forEach((d) => metal(c, o, t + d, 0.04)); tone(c, o, t + 0.75, 1.6, 3100, 3080, 0.012); },
  verdict: (c, o, t) => { [0.74, 1.49].forEach((d) => gavel(c, o, t + d)); [2.55, 2.6].forEach((d) => { metal(c, o, t + d); drum(c, o, t + d, 0.4); }); play(c, o, t, [[2.1, -12, 1.6], [2.1, -5, 1.6], [2.1, -9, 1.6]], 0.08, 'sawtooth', 0.05); },
  // Tre colpi di bastone, sipario, martello.
  court: (c, o, t) => { [0, 0.2, 0.4].forEach((d) => drum(c, o, t + d, 0.45)); swish(c, o, t + 0.6, 0.8, 400, 1600, 0.3); play(c, o, t, [[1.3, -9, 1.2], [1.3, 3, 1.2], [1.3, 7, 1.2], [1.3, 12, 1.2]], 0.07, 'sawtooth', 0.08); [2.24, 2.99].forEach((d) => gavel(c, o, t + d)); },
  defense: (c, o, t) => { drum(c, o, t + 0.5, 0.6); play(c, o, t, [[0.5, 2, 0.6], [0.5, 9, 0.6], [0.5, 14, 0.6], [0.5, 18, 0.6]], 0.11, 'sawtooth'); [1, 1.12, 1.24, 1.36].forEach((d) => rip(c, o, t + d)); },
  // La lama arriva, lo scudo la ferma, il cuore riparte.
  medico: (c, o, t) => { swish(c, o, t, 0.25, 3200, 6500, 0.3); metal(c, o, t + 0.26, 0.14); drum(c, o, t + 0.26, 0.5); [0.9, 1.6].forEach((d) => heart(c, o, t + d)); play(c, o, t, [[2.1, 3, 1.2], [2.1, 10, 1.2], [2.1, 15, 1.2]], 0.09, 'triangle', 0.08); },
  // Colpo a vuoto, un singhiozzo, bicchieri.
  barista: (c, o, t) => { swish(c, o, t, 0.3, 3200, 900, 0.35); [0.6, 1.5].forEach((d) => { tone(c, o, t + d, 0.09, 380, 900, 0.2); }); tone(c, o, t + 0.85, 0.6, 330, 210, 0.13, 'triangle', 0.1); [1.9, 2.05].forEach((d) => [2093, 3140].forEach((f) => tone(c, o, t + d, 0.5, f, f, 0.07))); },
  // Le finestre si spengono una a una, poi qualcuno apre gli occhi.
  blackout: (c, o, t) => { for (let i = 0; i < 10; i++) { click(c, o, t + 0.4 + i * 0.13, 0.25); tone(c, o, t + 0.4 + i * 0.13, 0.08, 500 - i * 38, 300 - i * 22, 0.12, 'triangle'); } tone(c, o, t + 0.4, 1.6, 220, 34, 0.2, 'sawtooth'); [0, 1].forEach((n) => tone(c, o, t + 2.5, 1.4, hz(n - 12), hz(n - 12), 0.1, 'sawtooth', 0.2)); },
  jam: (c, o, t) => { [0, 0.4].forEach((d) => click(c, o, t + d, 0.15)); snip(c, o, t + 0.76); [0.8, 1.3].forEach((d) => spark(c, o, t + d)); tone(c, o, t + 0.8, 1.2, 150, 32, 0.3, 'sawtooth'); },
  will: (c, o, t) => { burst(c, o, t + 0.3, 0.7, 'bandpass', 900, 2600, 0.25, 0.3); [0.9, 1.25, 1.6].forEach((d) => { [0, 0.15, 0.28].forEach((e) => burst(c, o, t + d + e, 0.12, 'bandpass', 3800, 2900, 0.16, 0.03)); }); drum(c, o, t + 2.45, 0.6); bell(c, o, t + 2.5, -5, 0.12, 1.4); },
  // La mia morte: due lame nel buio e una campana.
  stab: (c, o, t) => { [0.3, 1.1].forEach((d) => heart(c, o, t + d)); [1.95, 2.15].forEach((d) => { burst(c, o, t + d, 0.14, 'highpass', 6500, 2500, 0.3, 0.03); drum(c, o, t + d + 0.08, 0.5); }); bell(c, o, t + 2.7, -9, 0.2, 2.2); },
  bell: (c, o, t) => [0.3, 1.4].forEach((d) => bell(c, o, t + d, -9, 0.22, 2)),
  photo: (c, o, t) => { camera(c, o, t); burst(c, o, t + 0.35, 0.7, 'bandpass', 500, 900, 0.2, 0.1); },
  lost: (c, o, t) => { play(c, o, t, [[0, 0, 0.3], [0.3, -1, 0.3], [0.6, -2, 0.3], [0.9, -3, 1.4], [0.9, 3, 1.4], [0.9, 9, 1.4]], 0.12, 'sawtooth', 0.02); drum(c, o, t + 0.9, 0.6); },
} satisfies Record<string, Draw>;
export type SceneSound = keyof typeof SCENE_SOUND;

/** L'intro: battiti nel buio, il respiro che sale, la lama, il titolo che cade a pezzi, la campana. */
export const introSound: Draw = (c, o, t) => {
  [0.35, 1.15, 1.75].forEach((d, i) => heart(c, o, t + d, 0.45 + i * 0.12));
  burst(c, o, t + 0.9, 1.35, 'bandpass', 300, 2600, 0.16, 1.2);
  burst(c, o, t + 2.2, 0.18, 'highpass', 7000, 2600, 0.35, 0.03);
  metal(c, o, t + 2.24, 0.08);
  drum(c, o, t + 2.36, 0.75);
  for (let i = 0; i < 12; i++) drum(c, o, t + 2.45 + i * 0.055, 0.16);
  play(c, o, t, [[2.4, -12, 1.8], [2.4, -5, 1.8], [2.4, 0, 1.8], [2.4, 3, 1.8]], 0.07, 'sawtooth', 0.03);
  bell(c, o, t + 3.2, -9, 0.16, 1.6);
};
/** Radar e telescrivente per tutte, poi la regola. */
export const intelSound = (id: IntelId): Draw => (c, o, t) => {
  tone(c, o, t, 0.5, 1180, 1170, 0.12);
  for (let i = 0; i < 12; i++) if (i % 4 !== 3) tone(c, o, t + 0.5 + i * 0.09, 0.05, 880, 880, 0.08, 'square');
  RULE[id](c, o, t + 2.2);
};
/** Il sigillo trema, si squarcia, il cuore batte. Fino al colore è uguale per tutti; poi entra il motivo del ruolo. */
export const revealSound = (id: RoleId): Draw => (c, o, t) => {
  drum(c, o, t, 0.5);
  [0.45, 0.57, 0.69, 0.81].forEach((d) => click(c, o, t + d, 0.12));
  swish(c, o, t + 0.85, 0.22, 2600, 6500, 0.3);
  rip(c, o, t + 1.08);
  [1.6, 2.2].forEach((d) => heart(c, o, t + d));
  swish(c, o, t + 2.7, 0.6, 400, 3200, 0.3);
  ROLE_SOUND[id](c, o, t + 3.3);
};
