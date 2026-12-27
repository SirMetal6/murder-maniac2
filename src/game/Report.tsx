import { useState } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { WEAPONS } from '../content/game';
import type { Show } from './Acts';
import type { Act } from './useGame';
import { Choose, faces, texts } from '../ui/Choose';
import { When } from '../ui/When';
import { local, Panel, Switch, useNow, when } from './ui';

const STATUS = { waiting: 'In attesa del Mastermind', done: 'Registrato', refused: 'Rifiutato: parla con il Mastermind' };
const HOUR = 3_600_000;
const ARMS = texts([...WEAPONS.map((w) => [w.title, w.title] as const), ['', 'Altro']]);

/** Sta nel fascicolo aperto, dove nessun altro guarda. Con la Legge Marziale anche in Home, per tutti. */
export function Report({ view, act, busy, onShow }: { view: PlayerView; act: Act; busy: boolean; /** Manca nella pagina aperta a tutti: lì niente deve dire che sei un Maniac. */ onShow?: (show: Show) => void }) {
  const { me, game } = view;
  const now = useNow(view.now, game.pausedAt);
  const [form, setForm] = useState({ victim: '', weapon: WEAPONS[0].title, other: '', place: '', time: '', pollute: false, forge: false, fakeWeapon: WEAPONS[1].title, fakeOther: '', fakeTime: '' });
  const set = (patch: Partial<typeof form>) => setForm({ ...form, ...patch });
  const name = (id: string) => (id === me.id ? 'Tu' : view.players.find((p) => p.id === id)?.name ?? 'Un giocatore uscito');
  const forging = !!onShow && me.canForge && form.forge && !form.pollute;
  const waiting = me.reports.some((r) => !r.shot && r.by === me.id && r.status === 'waiting');
  const mine = me.reports.filter((r) => !r.shot && (onShow || r.by === me.id));
  return (
    <Panel title="Segnala un delitto" tone={waiting ? undefined : 'red'}>
      {waiting ? <p>Il Mastermind ha ricevuto tutto. Nessuno muore finché non conferma.</p> : (
        <form onSubmit={async (e) => {
          e.preventDefault();
          const real = { weapon: form.weapon || form.other, time: form.time ? new Date(form.time).getTime() : Math.round(now) };
          const fake = forging ? { weapon: form.fakeWeapon || form.fakeOther, time: form.fakeTime ? new Date(form.fakeTime).getTime() : Math.round(now) - HOUR } : null;
          const { ok } = await act({ type: 'reportCrime', victim: form.victim, ...real, place: form.place, pollute: form.pollute, ...(fake ? { fake } : {}) });
          if (ok) { setForm({ ...form, victim: '', place: '', time: '', fakeTime: '', pollute: false, forge: false }); if (fake) onShow?.({ kind: 'forge', real, fake }); }
        }}>
          <p>Lo legge solo il Mastermind, che poi lo rende ufficiale.</p>
          <Choose required label="Vittima" value={form.victim} options={faces(view.players.filter((p) => p.alive && p.id !== me.id))} onChange={(victim) => set({ victim })} />
          <Choose label="Arma" value={form.weapon} options={ARMS} onChange={(weapon) => set({ weapon })} />
          {!form.weapon && <label className="field">Quale arma?<input required maxLength={80} value={form.other} onChange={(e) => set({ other: e.target.value })} /></label>}
          <p>Le armi in elenco sono esempi: con “Altro” scrivi la tua.</p>
          <label className="field">Luogo<input required maxLength={120} value={form.place} onChange={(e) => set({ place: e.target.value })} /></label>
          <When label="Quando" value={form.time || local(now)} max={now} onChange={(time) => set({ time })} />
          {onShow && me.powers.includes('conceal') && !me.concealed && <Switch label="Occultamento" hint="Arma, ora e luogo restano sconosciuti. Una volta per partita." on={form.pollute} onChange={(pollute) => set({ pollute })} />}
          {onShow && me.canForge && !form.pollute && <Switch label="Bollettino falso" hint="Tutti leggeranno l’arma e l’ora che scegli tu." on={form.forge} onChange={(forge) => set({ forge })} />}
          {forging && <>
            <Choose label="Arma falsa" value={form.fakeWeapon} options={ARMS} onChange={(fakeWeapon) => set({ fakeWeapon })} />
            {!form.fakeWeapon && <label className="field">Quale arma falsa?<input required maxLength={80} value={form.fakeOther} onChange={(e) => set({ fakeOther: e.target.value })} /></label>}
            <When label="Ora falsa" value={form.fakeTime || local(now - HOUR)} max={now} onChange={(fakeTime) => set({ fakeTime })} />
          </>}
          <button className="btn btn-ink" disabled={busy || game.status !== 'running'}>Invia la segnalazione</button>
        </form>
      )}
      {mine.length > 0 && (
        <ul className="thread">{[...mine].reverse().map((r) => <li key={r.id}><small>{name(r.by)}, {when(r.at)}</small><p><b>{name(r.victim)}</b>, {r.weapon}</p><p className="answer">{STATUS[r.status]}</p></li>)}</ul>
      )}
    </Panel>
  );
}
