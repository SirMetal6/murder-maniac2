import { useState } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { WEAPONS } from '../content/game';
import type { Show } from './Acts';
import type { Act } from './useGame';
import { Panel, Switch, useNow, when } from './ui';

const STATUS = { waiting: 'In attesa del Mastermind', done: 'Registrato', refused: 'Rifiutato: parla con il Mastermind' };
const AGO = [[0, 'Adesso'], [5, '5 minuti fa'], [15, '15 minuti fa'], [30, 'Mezz’ora fa'], [60, 'Un’ora fa'], [180, 'Tre ore fa']] as const;

/** Sta nel fascicolo aperto, dove nessun altro guarda. */
export function Report({ view, act, busy, onShow }: { view: PlayerView; act: Act; busy: boolean; onShow: (show: Show) => void }) {
  const { me, game } = view;
  const now = useNow(view.now, game.pausedAt);
  const [form, setForm] = useState({ victim: '', weapon: WEAPONS[0].title, other: '', place: '', ago: 0, pollute: false, forge: false, fakeWeapon: WEAPONS[1].title, fakeOther: '', fakeAgo: 60 });
  const set = (patch: Partial<typeof form>) => setForm({ ...form, ...patch });
  const name = (id: string) => (id === me.id ? 'Tu' : view.players.find((p) => p.id === id)?.name ?? 'Un giocatore uscito');
  const forging = me.canForge && form.forge && !form.pollute;
  const waiting = me.reports.some((r) => r.by === me.id && r.status === 'waiting');
  return (
    <Panel title="Segnala un delitto" tone={waiting ? undefined : 'red'}>
      {waiting ? <p>Il Mastermind ha ricevuto tutto. Nessuno muore finché non conferma.</p> : (
        <form onSubmit={async (e) => {
          e.preventDefault();
          const real = { weapon: form.weapon || form.other, time: Math.round(now) - form.ago * 60_000 };
          const fake = forging ? { weapon: form.fakeWeapon || form.fakeOther, time: Math.round(now) - form.fakeAgo * 60_000 } : null;
          const { ok } = await act({ type: 'reportCrime', victim: form.victim, ...real, place: form.place, pollute: form.pollute, ...(fake ? { fake } : {}) });
          if (ok) { setForm({ ...form, victim: '', place: '', ago: 0, pollute: false, forge: false }); if (fake) onShow({ kind: 'forge', real, fake }); }
        }}>
          <p>Lo legge solo il Mastermind, che poi lo rende ufficiale.</p>
          <label className="field">Vittima
            <select required value={form.victim} onChange={(e) => set({ victim: e.target.value })}><option value="">Scegli</option>{view.players.filter((p) => p.alive && p.id !== me.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          </label>
          <label className="field">Arma
            <select value={form.weapon} onChange={(e) => set({ weapon: e.target.value })}>{WEAPONS.map((w) => <option key={w.title}>{w.title}</option>)}<option value="">Altro</option></select>
          </label>
          {!form.weapon && <label className="field">Quale arma?<input required maxLength={80} value={form.other} onChange={(e) => set({ other: e.target.value })} /></label>}
          <p>Le armi in elenco sono esempi: con “Altro” scrivi la tua.</p>
          <label className="field">Luogo<input required maxLength={120} value={form.place} onChange={(e) => set({ place: e.target.value })} /></label>
          <label className="field">Quando
            <select value={form.ago} onChange={(e) => set({ ago: Number(e.target.value) })}>{AGO.map(([m, label]) => <option key={m} value={m}>{label}</option>)}</select>
          </label>
          {me.powers.includes('conceal') && !me.concealed && <Switch label="Occultamento" hint="Arma, ora e luogo restano sconosciuti. Una volta per partita." on={form.pollute} onChange={(pollute) => set({ pollute })} />}
          {me.canForge && !form.pollute && <Switch label="Bollettino falso" hint="Tutti leggeranno l’arma e l’ora che scegli tu." on={form.forge} onChange={(forge) => set({ forge })} />}
          {forging && <>
            <label className="field">Arma falsa<select value={form.fakeWeapon} onChange={(e) => set({ fakeWeapon: e.target.value })}>{WEAPONS.map((w) => <option key={w.title}>{w.title}</option>)}<option value="">Altro</option></select></label>
            {!form.fakeWeapon && <label className="field">Quale arma falsa?<input required maxLength={80} value={form.fakeOther} onChange={(e) => set({ fakeOther: e.target.value })} /></label>}
            <label className="field">Ora falsa<select value={form.fakeAgo} onChange={(e) => set({ fakeAgo: Number(e.target.value) })}>{AGO.map(([m, label]) => <option key={m} value={m}>{label}</option>)}</select></label>
          </>}
          <button className="btn btn-ink" disabled={busy || game.status !== 'running'}>Invia la segnalazione</button>
        </form>
      )}
      {me.reports.length > 0 && (
        <ul className="thread">{[...me.reports].reverse().map((r) => <li key={r.id}><small>{name(r.by)}, {when(r.at)}</small><p><b>{name(r.victim)}</b>, {r.weapon}</p><p className="answer">{STATUS[r.status]}</p></li>)}</ul>
      )}
    </Panel>
  );
}
