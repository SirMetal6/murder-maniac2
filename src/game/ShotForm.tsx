import { useRef, useState } from 'react';
import type { Act } from './useGame';
import { local, type Ask } from './ui';

type Person = { id: string; name: string };
type Shot = { target: string; place: string; time: number };

/** Il colpo dello Sceriffo, uguale per chi spara e per il Mastermind. Il pulsante risponde sempre: se manca qualcosa, lo dice. */
export function ShotForm({ targets, warning, busy, ask, now, onShot }: { targets: Person[]; warning: string; busy: boolean; ask: Ask; now: number; onShot: (shot: Shot) => ReturnType<Act> }) {
  const [target, setTarget] = useState('');
  const [place, setPlace] = useState('');
  // Vuoto vale "adesso": l'ora giusta è quella in cui si preme.
  const [time, setTime] = useState('');
  const [error, setError] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const name = targets.find((p) => p.id === target)?.name;

  const fire = async () => {
    const at = time ? new Date(time).getTime() : Math.round(now);
    const missing = !name ? ['shot-target', 'Scegli a chi sparare.'] : !place.trim() ? ['shot-place', 'Scrivi dove è successo.'] : !(at <= now + 5 * 60_000) ? ['shot-time', 'L’ora non può essere nel futuro.'] : null;
    setError(missing?.[1] ?? '');
    if (missing) return form.current!.querySelector<HTMLElement>(`#${missing[0]}`)!.focus();
    if (!(await ask({ title: `Sparare a ${name}?`, text: warning, yes: 'Spara' }))) return;
    const { ok, error: why } = await onShot({ target, place: place.trim(), time: at });
    if (!ok) return setError(why ?? 'Il colpo non è partito. Riprova.');
    setTarget('');
    setPlace('');
    setTime('');
  };

  return (
    <form ref={form} className="shot" noValidate onSubmit={(e) => { e.preventDefault(); void fire(); }}>
      <label className="field">Bersaglio
        <select id="shot-target" value={target} onChange={(e) => { setTarget(e.target.value); setError(''); }}><option value="">Scegli</option>{targets.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
      </label>
      <label className="field">Luogo dello sparo<input id="shot-place" maxLength={120} value={place} onChange={(e) => { setPlace(e.target.value); setError(''); }} /></label>
      <label className="field">Data e ora<input id="shot-time" type="datetime-local" value={time || local(now)} onChange={(e) => { setTime(e.target.value); setError(''); }} /></label>
      <p className="shot-error" role="alert">{error}</p>
      <button className="btn btn-ink" disabled={busy}>{busy ? 'Un attimo…' : name ? `Spara a ${name}` : 'Spara'}</button>
    </form>
  );
}
