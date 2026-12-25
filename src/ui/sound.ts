import { useState } from 'react';
import { read, write } from '../storage';

export type Effect = 'shot' | 'gavel' | 'thunder' | 'knock' | 'glass' | 'ring' | 'beat' | 'whisper' | 'zap';
const PATTERN: Record<Effect, number[]> = { shot: [220], gavel: [90, 110, 90], thunder: [60, 60, 400], knock: [60, 120, 60, 120, 60], glass: [40, 30, 90], ring: [300, 200, 300], beat: [70, 90, 110, 500, 70, 90, 110], whisper: [30, 40, 30], zap: [40, 30, 40, 30, 180] };
const isOn = (k: string) => read(k) !== 'off';

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

/** I telefoni permettono i suoni solo dopo un tocco. */
export function startSound() {
  const wake = () => {
    if (!isOn('mm-sound') || !('AudioContext' in window)) return;
    ctx ??= new AudioContext();
    if (ctx.state !== 'running') void ctx.resume().catch(() => {});
  };
  document.addEventListener('pointerdown', wake);
  document.addEventListener('keydown', wake);
}

/** Rumore filtrato che si spegne: base di sparo, tuono e vetro. */
function burst(c: AudioContext, at: number, length: number, type: BiquadFilterType, from: number, to: number, gain: number, attack = 0.002) {
  if (!noise) {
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
  src.connect(filter).connect(vol).connect(c.destination);
  src.start(at);
  src.stop(at + length);
}
function tone(c: AudioContext, at: number, length: number, from: number, to: number, gain: number, type: OscillatorType = 'sine') {
  const [osc, vol] = [c.createOscillator(), c.createGain()];
  osc.type = type;
  osc.frequency.setValueAtTime(from, at);
  osc.frequency.exponentialRampToValueAtTime(to, at + length);
  vol.gain.setValueAtTime(gain, at);
  vol.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(vol).connect(c.destination);
  osc.start(at);
  osc.stop(at + length);
}
const thump = (c: AudioContext, at: number, gain: number) => {
  tone(c, at, 0.16, 170, 55, gain);
  burst(c, at, 0.05, 'lowpass', 1800, 300, gain * 0.7);
};
const EFFECTS: Record<Effect, (c: AudioContext, t: number) => void> = {
  shot: (c, t) => { burst(c, t, 0.5, 'lowpass', 7000, 180, 0.7); tone(c, t, 0.25, 160, 38, 0.7); },
  gavel: (c, t) => [0, 0.28].forEach((d) => thump(c, t + d, 0.6)),
  thunder: (c, t) => { burst(c, t, 0.25, 'highpass', 2500, 700, 0.22); burst(c, t + 0.12, 1.9, 'lowpass', 420, 50, 0.8, 0.08); },
  knock: (c, t) => [0, 0.26, 0.52].forEach((d) => thump(c, t + d, 0.5)),
  glass: (c, t) => { burst(c, t, 0.35, 'highpass', 3500, 6500, 0.4); [2300, 3100, 4200].forEach((f, i) => tone(c, t + 0.04 * i, 0.4, f, f * 0.96, 0.08)); },
  ring: (c, t) => [0, 0.5].forEach((d) => { tone(c, t + d, 0.38, 440, 438, 0.16, 'triangle'); tone(c, t + d, 0.38, 480, 478, 0.16, 'triangle'); }),
  beat: (c, t) => [0, 0.22, 1, 1.22].forEach((d) => tone(c, t + d, 0.2, 75, 40, 0.7)),
  zap: (c, t) => { [0, 0.09, 0.2].forEach((d) => burst(c, t + d, 0.07, 'highpass', 5000, 2200, 0.35)); tone(c, t, 0.9, 110, 38, 0.3, 'sawtooth'); },
  whisper: (c, t) => burst(c, t, 1.2, 'bandpass', 2600, 900, 0.16, 0.5),
};

export function play(effect: Effect) {
  if (isOn('mm-buzz')) navigator.vibrate?.(PATTERN[effect]);
  if (isOn('mm-sound') && ctx?.state === 'running') EFFECTS[effect](ctx, ctx.currentTime + 0.02);
}

export const canBuzz = () => typeof navigator.vibrate === 'function';
export function useSwitch(key: 'mm-sound' | 'mm-buzz') {
  const [on, set] = useState(() => isOn(key));
  return [on, (next: boolean) => {
    write(key, next ? null : 'off');
    set(next);
  }] as const;
}
