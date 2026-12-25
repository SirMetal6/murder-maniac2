import { burst, tone } from './sound';

/** Il sito ha il tema intero; la partita solo passi, orologio e poche note, più piano. */
export type Mood = 'home' | 'game';

// Il tema: otto battute in La minore, scritte a mano. I numeri sono semitoni sopra il La basso.
const CHORDS = [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-5, -1, 2], [0, 3, 7], [3, 7, 10], [-7, -4, 0], [-5, -1, 2]];
const _ = null;
const TUNE: (number | null)[] = [
  24, _, 27, 24, 31, _, 30, _, 24, _, 27, 24, 32, _, 31, _, 27, _, 24, 20, 24, _, 27, _, 26, _, 23, _, 19, _, 20, 23,
  24, _, 27, 24, 31, _, 36, _, 34, _, 31, 27, 31, _, 27, _, 29, 27, 24, 20, 24, _, 29, _, 28, _, 26, _, 23, _, _, _,
];
const hz = (n: number) => 110 * 2 ** (n / 12);
const SPEED: Record<Mood, number> = { home: 60 / 112 / 2, game: 60 / 72 / 2 };
export const STEPS = TUNE.length;

/** Un ottavo di battuta: basso pizzicato, ticchettio, carillon e un tappeto a ogni battuta. */
export function step(c: BaseAudioContext, out: AudioNode, mood: Mood, i: number, t: number) {
  const s = i % STEPS, beat = s % 8, chord = CHORDS[Math.floor(s / 8)], len = SPEED[mood];
  const loud = mood === 'home' ? 1 : 0.7;
  if (beat === 0) for (const n of chord) tone(c, out, t, len * 9, hz(n + 12), hz(n + 12), 0.016 * loud, 'triangle', len * 3);
  if (mood === 'home') {
    if (beat % 2 === 0) tone(c, out, t, 0.32, hz([chord[0], chord[2], chord[0] + 12, chord[2]][beat / 2]), hz([chord[0], chord[2], chord[0] + 12, chord[2]][beat / 2]) * 0.995, 0.15, 'triangle');
    else burst(c, out, t, 0.035, 'highpass', 7000, 6000, 0.022);
  } else {
    if (beat === 0 || beat === 3) tone(c, out, t, 0.5, hz(chord[0]), hz(chord[0]) * 0.99, 0.15, 'triangle');
    if (beat % 2 === 0) burst(c, out, t, 0.03, 'bandpass', beat % 4 ? 2100 : 2900, 1800, 0.05);
  }
  const note = TUNE[s];
  // In partita il tema si sente a pezzi: una battuta sì e tre no.
  if (note !== null && (mood === 'home' || Math.floor(i / 8) % 4 === 3)) {
    tone(c, out, t, 0.7, hz(note + 12), hz(note + 12), 0.042 * loud);
    tone(c, out, t, 0.25, hz(note + 24), hz(note + 24), 0.012 * loud);
  }
}

let timer = 0, now: Mood | null = null, bus: GainNode | null = null;
export function stopMusic() {
  clearInterval(timer);
  if (bus) {
    const old = bus;
    old.gain.setTargetAtTime(0, old.context.currentTime, 0.12);
    setTimeout(() => old.disconnect(), 900);
  }
  [bus, now] = [null, null];
}
export function startMusic(c: AudioContext, out: AudioNode, mood: Mood) {
  if (now === mood) return;
  stopMusic();
  now = mood;
  bus = c.createGain();
  bus.gain.setValueAtTime(0, c.currentTime);
  bus.gain.setTargetAtTime(1, c.currentTime, 0.6);
  bus.connect(out);
  let i = 0, next = c.currentTime + 0.1;
  const fill = () => {
    // Se il telefono si è addormentato si riparte da adesso, senza recuperare le note perse.
    if (next < c.currentTime) next = c.currentTime + 0.05;
    for (; next < c.currentTime + 0.6; next += SPEED[mood]) step(c, bus!, mood, i++, next);
  };
  fill();
  timer = window.setInterval(fill, 200);
}
