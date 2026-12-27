import { useState, useSyncExternalStore } from 'react';
import { read, write } from '../storage';
import { startMusic, stopMusic, type Mood } from './music';

export type Effect = 'shot' | 'gavel' | 'thunder' | 'knock' | 'glass' | 'ring' | 'beat' | 'whisper' | 'zap' | 'signal' | 'fanfare';
/** Suoni piccoli: pulsanti e pezzi delle scene. Niente vibrazione. */
export type Tick = 'tap' | 'tab' | 'back' | 'send' | 'pop' | 'stamp' | 'hit' | 'whoosh' | 'clank' | 'stab' | 'flip';
type Key = 'mm-sound' | 'mm-buzz' | 'mm-music';
const PATTERN: Record<Effect, number[]> = { shot: [220], gavel: [90, 110, 90], thunder: [60, 60, 400], knock: [60, 120, 60, 120, 60], glass: [40, 30, 90], ring: [300, 200, 300], beat: [70, 90, 110, 500, 70, 90, 110], whisper: [30, 40, 30], zap: [40, 30, 40, 30, 180], signal: [40, 60, 40], fanfare: [60, 60, 60, 60, 200] };
const isOn = (k: Key) => read(k) !== 'off';

let ctx: AudioContext | null = null;
let effects: GainNode, band: GainNode;
let mood: Mood | null = null;
let noise: AudioBuffer | null = null;
const listeners = new Set<() => void>();

const refresh = () => {
  if (!ctx) return;
  if (mood && isOn('mm-music') && ctx.state === 'running' && document.visibilityState === 'visible') startMusic(ctx, band, mood);
  else stopMusic();
};
/** Che aria tira: il sito, la partita o niente. La musica è uguale per tutti i ruoli. */
export function setMood(next: Mood | null) {
  mood = next;
  refresh();
}

/** I telefoni permettono i suoni solo dopo un tocco: si chiama da lì. */
const wake = () => {
  if ((!isOn('mm-sound') && !isOn('mm-music')) || !('AudioContext' in window)) return;
  if (!ctx) {
    // Su iPhone: tace con il telefono in silenzioso e non ferma la musica di altre app.
    const session = (navigator as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'ambient';
    ctx = new AudioContext();
    const all = ctx.createDynamicsCompressor();
    [effects, band] = [ctx.createGain(), ctx.createGain()];
    effects.connect(all);
    band.connect(all);
    all.connect(ctx.destination);
    ctx.onstatechange = () => {
      refresh();
      if (ready() && queued) {
        if (Date.now() - queued.at < 1500) queued.run();
        queued = null;
      }
      listeners.forEach((f) => f());
    };
  }
  if (ctx.state !== 'running') void ctx.resume().catch(() => {});
  refresh();
};

/** Vero se il tocco in corso è quello che accende l'audio. */
let first = false;
export function startSound() {
  for (const e of ['pointerdown', 'keydown']) document.addEventListener(e, () => { first = ctx?.state !== 'running'; }, true);
  // Il primo tocco, ovunque sia, accende la musica.
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) document.addEventListener(e, wake, true);
  // Si prova anche subito: dove il browser lo permette la musica parte con la pagina.
  wake();
  // Con l'app chiusa o in un'altra scheda non suona niente.
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    void (document.visibilityState === 'hidden' ? ctx.suspend() : ctx.resume()).catch(() => {});
    refresh();
  });
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest?.<HTMLElement>('button, a, summary, select');
    if (!el || (el as HTMLButtonElement).disabled) return;
    const label = el.getAttribute('aria-label') ?? '';
    tick(el.closest('.tabs') ? 'tab' : el.matches('.send') ? 'send' : /^(Chiudi|Indietro|Torna)/.test(label) ? 'back' : 'tap');
  }, true);
  // Le scene disegnate suonano da sole: ogni pezzo fa rumore quando entra.
  document.addEventListener('animationstart', (e) => {
    const sound = SCENE[e.animationName];
    if (sound) tick(sound);
  });
}
const SCENE: Record<string, Tick> = {
  'fx-pop': 'pop', 'fx-up': 'pop', 'fx-rise': 'whoosh', 'fx-left': 'whoosh', 'fx-right': 'whoosh', 'fx-stamp': 'stamp', 'fx-hit': 'hit', 'fx-drop': 'clank', 'fx-turn-in': 'flip', 'fx-sneak': 'whoosh', 'pop-in': 'pop', 'cut-out': 'whoosh', 'pane-in': 'whoosh', 'slam-in': 'stamp',
  'cast-stab': 'stab', 'cast-rise': 'whoosh', 'cast-jail': 'clank', 'cast-say': 'pop', stamp: 'stamp', draw: 'flip', notify: 'pop', 'spin-in': 'whoosh', deliver: 'whoosh', unfold: 'flip',
};

/** Rumore filtrato che si spegne: base di sparo, tuono e vetro. */
export function burst(c: BaseAudioContext, out: AudioNode, at: number, length: number, type: BiquadFilterType, from: number, to: number, gain: number, attack = 0.002) {
  if (!noise || noise.sampleRate !== c.sampleRate) {
    noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const [src, filter, vol] = [c.createBufferSource(), c.createBiquadFilter(), c.createGain()];
  src.buffer = noise;
  src.loop = true;
  filter.type = type;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  vol.gain.setValueAtTime(0.0001, at);
  vol.gain.exponentialRampToValueAtTime(gain, at + attack);
  vol.gain.exponentialRampToValueAtTime(0.0001, at + length);
  src.connect(filter).connect(vol).connect(out);
  src.start(at);
  src.stop(at + length);
}
export function tone(c: BaseAudioContext, out: AudioNode, at: number, length: number, from: number, to: number, gain: number, type: OscillatorType = 'sine', attack = 0) {
  const [osc, vol] = [c.createOscillator(), c.createGain()];
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  vol.gain.setValueAtTime(attack ? 0.0001 : gain, at);
  if (attack) vol.gain.exponentialRampToValueAtTime(gain, at + attack);
  vol.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(vol).connect(out);
  osc.start(at);
  osc.stop(at + length);
}
export type Draw = (c: BaseAudioContext, o: AudioNode, t: number) => void;
const thump = (c: BaseAudioContext, o: AudioNode, at: number, gain: number) => {
  tone(c, o, at, 0.16, 170, 55, gain);
  burst(c, o, at, 0.05, 'lowpass', 1800, 300, gain * 0.7);
};
export const EFFECTS: Record<Effect, Draw> = {
  shot: (c, o, t) => { burst(c, o, t, 0.5, 'lowpass', 7000, 180, 0.5); tone(c, o, t, 0.25, 160, 38, 0.45); },
  gavel: (c, o, t) => [0, 0.28].forEach((d) => thump(c, o, t + d, 0.6)),
  thunder: (c, o, t) => { burst(c, o, t, 0.25, 'highpass', 2500, 700, 0.22); burst(c, o, t + 0.12, 1.9, 'lowpass', 420, 50, 0.8, 0.08); [110, 116.5, 164.8].forEach((f) => tone(c, o, t + 0.5, 2.2, f, f * 0.98, 0.07, 'sawtooth', 0.4)); },
  knock: (c, o, t) => [0, 0.26, 0.52].forEach((d) => thump(c, o, t + d, 0.5)),
  glass: (c, o, t) => { burst(c, o, t, 0.35, 'highpass', 3500, 6500, 0.4); [2300, 3100, 4200].forEach((f, i) => tone(c, o, t + 0.04 * i, 0.4, f, f * 0.96, 0.08)); },
  ring: (c, o, t) => [0, 0.5].forEach((d) => { tone(c, o, t + d, 0.38, 440, 438, 0.16, 'triangle'); tone(c, o, t + d, 0.38, 480, 478, 0.16, 'triangle'); }),
  beat: (c, o, t) => [0, 0.22, 1, 1.22].forEach((d) => tone(c, o, t + d, 0.2, 75, 40, 0.7)),
  zap: (c, o, t) => { [0, 0.09, 0.2].forEach((d) => burst(c, o, t + d, 0.07, 'highpass', 5000, 2200, 0.35)); tone(c, o, t, 0.9, 110, 38, 0.3, 'sawtooth'); },
  whisper: (c, o, t) => burst(c, o, t, 1.2, 'bandpass', 2600, 900, 0.16, 0.5),
  signal: (c, o, t) => [880, 1318.5, 880, 1760].forEach((f, i) => tone(c, o, t + i * 0.13, 0.12, f, f, 0.12, 'square')),
  fanfare: (c, o, t) => ([[0, 440], [0.16, 554.4], [0.32, 659.3], [0.52, 880]] as const).forEach(([d, f]) => { tone(c, o, t + d, d > 0.5 ? 1.1 : 0.22, f, f, 0.16, 'triangle'); tone(c, o, t + d, d > 0.5 ? 1.1 : 0.22, f / 2, f / 2, 0.12, 'sawtooth'); }),
};
export const TICKS: Record<Tick, Draw> = {
  tap: (c, o, t) => { tone(c, o, t, 0.07, 520, 300, 0.16, 'triangle'); burst(c, o, t, 0.02, 'highpass', 3000, 2000, 0.06); },
  tab: (c, o, t) => { tone(c, o, t, 0.06, 660, 640, 0.12, 'triangle'); tone(c, o, t + 0.05, 0.09, 880, 860, 0.12, 'triangle'); },
  back: (c, o, t) => tone(c, o, t, 0.1, 420, 210, 0.15, 'triangle'),
  send: (c, o, t) => { burst(c, o, t, 0.16, 'bandpass', 900, 4200, 0.12, 0.05); tone(c, o, t + 0.08, 0.1, 700, 1050, 0.1); },
  pop: (c, o, t) => tone(c, o, t, 0.09, 260, 620, 0.13),
  stamp: (c, o, t) => thump(c, o, t, 0.4),
  hit: (c, o, t) => [0.15, 0.42].forEach((d) => thump(c, o, t + d, 0.4)),
  whoosh: (c, o, t) => burst(c, o, t, 0.28, 'bandpass', 500, 1900, 0.4, 0.12),
  clank: (c, o, t) => [523, 811, 1307].forEach((f) => tone(c, o, t + 0.2, 0.5, f, f * 0.99, 0.07, 'square')),
  stab: (c, o, t) => { burst(c, o, t, 0.12, 'highpass', 6000, 2500, 0.2, 0.03); thump(c, o, t + 0.1, 0.45); },
  flip: (c, o, t) => burst(c, o, t, 0.12, 'bandpass', 2400, 900, 0.35, 0.02),
};

const ready = () => isOn('mm-sound') && ctx?.state === 'running' && document.visibilityState === 'visible';
let queued: { at: number; run: () => void } | null = null;
/** Chi l'ha chiesto può fermarlo: scena saltata, scena chiusa. */
export function play(effect: Effect | Draw, buzz: number[] | undefined = typeof effect === 'string' ? PATTERN[effect] : undefined): () => void {
  if (buzz && isOn('mm-buzz')) navigator.vibrate?.(buzz);
  let out: GainNode | null = null;
  const run = () => {
    const t = ctx!.currentTime + 0.02;
    // La musica si fa da parte durante le scene.
    band.gain.cancelScheduledValues(t);
    band.gain.setTargetAtTime(0.15, t, 0.08);
    band.gain.setTargetAtTime(1, t + 3.5, 0.8);
    out = ctx!.createGain();
    out.connect(effects);
    (typeof effect === 'string' ? EFFECTS[effect] : effect)(ctx!, out, t);
  };
  // Il primo tocco sveglia l'audio, ma ci mette un attimo.
  const mine = { at: Date.now(), run };
  if (ready()) run();
  else if (isOn('mm-sound')) queued = mine;
  return () => {
    if (queued === mine) queued = null;
    const old = out;
    if (!old) return;
    old.gain.setTargetAtTime(0, old.context.currentTime, 0.04);
    setTimeout(() => old.disconnect(), 400);
  };
}
/** Falso finché il telefono non lascia suonare: serve un tocco. Senza suoni non c'è niente da aspettare. */
const canHear = () => !isOn('mm-sound') || !('AudioContext' in window) || ctx?.state === 'running';
/** Da vero non torna più falso. */
export function useAwake(): [boolean, () => void] {
  const awake = useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, canHear);
  const [open, setOpen] = useState(awake);
  if (awake && !open) setOpen(true);
  return [open || awake, () => setOpen(true)];
}
let lastTick = 0;
export function tick(kind: Tick) {
  // Tanti pezzi insieme fanno un suono solo.
  if (!ready() || ctx!.currentTime - lastTick < 0.05) return;
  lastTick = ctx!.currentTime;
  TICKS[kind](ctx!, effects, ctx!.currentTime + 0.005);
}

export const canBuzz = () => typeof navigator.vibrate === 'function';
export function useSwitch(key: Key) {
  const on = useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => isOn(key));
  return [on, (next: boolean) => {
    write(key, next ? null : 'off');
    if (next) wake();
    refresh();
    listeners.forEach((f) => f());
  }] as const;
}
/** Un pulsante solo per tutto: musica e suoni. */
export function useMute(): [boolean, () => void] {
  const [music, setMusic] = useSwitch('mm-music');
  const [sound, setSound] = useSwitch('mm-sound');
  const on = music || sound;
  // Chi tocca l'altoparlante per sentire la musica non deve spegnerla.
  return [on, () => {
    if (on && first) return wake();
    setMusic(!on);
    setSound(!on);
  }];
}
