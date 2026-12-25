import { useState, type ReactNode } from 'react';
import { romeDay } from '../../supabase/functions/_shared/engine.ts';
import type { Power } from '../../supabase/functions/_shared/types.ts';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { ROLES } from '../content/game';
import { PowerArt, type PowerId } from '../ui/PowerArt';
import type { Act } from './useGame';
import type { Ask } from './ui';

export const POWER: Record<Power, { title: string; text: string }> = {
  blackout: { title: 'Blackout', text: 'Per 30 minuti niente chat e niente richieste, e i delitti restano nascosti. Il vostro canale segreto continua a funzionare.' },
  conceal: { title: 'Occultamento', text: 'Il bollettino di un tuo delitto non dice né l’arma né l’ora, e nessun potere può rivelare il luogo.' },
};

function Card({ art, title, text, state, used = false, children }: { art: PowerId; title: string; text: string; state: string; used?: boolean; children?: ReactNode }) {
  return (
    <section className={`power-card${used ? ' is-used' : ''}`}>
      <PowerArt id={art} used={used} />
      <div className="power-text"><p className="power-state">{state}</p><h3>{title}</h3><p>{text}</p></div>
      {children}
    </section>
  );
}

/** Il potere, nel colore del personaggio, con quello che resta da usare. */
export function Powers({ view, act, busy, ask }: { view: PlayerView; act: Act; busy: boolean; ask: Ask }) {
  const { me, game, tribunal: { last } } = view;
  const [target, setTarget] = useState('');
  const name = (id: string) => (id === me.id ? 'te' : view.players.find((p) => p.id === id)?.name ?? 'il condannato');
  const role = ROLES.find((r) => r.id === me.role)!;
  if (role.id !== 'maniac') {
    const used = me.abilityUsed && (role.id === 'sceriffo' || role.id === 'giudice');
    const asked = me.spy.some((x) => x.kind === 'question' && romeDay(x.at) === romeDay(view.now));
    const state = { sceriffo: used ? 'Colpo sparato' : 'Un colpo in canna', giudice: used ? 'Veto usato' : me.canVeto ? 'Puoi usarlo ora' : 'Veto disponibile', spia: asked ? 'Domanda di oggi fatta' : 'Una domanda oggi', celebrita: 'Sempre attivo', sindaco: me.reserve === 1 ? '1 voto da parte' : `${me.reserve} voti da parte`, superstite: 'Sempre attivo' }[role.id];
    return <div className="powers"><h2 className="sr">Il tuo potere</h2><Card art={role.id} title={role.power} text={role.detail} state={state} used={used}>
      {me.canShoot && (
        <form onSubmit={async (e) => {
          e.preventDefault();
          if (await ask({ title: `Spari a ${name(target)}?`, text: 'Muore subito e tutti sapranno che lo Sceriffo sei tu. Se è innocente, perdi il diritto di voto.', yes: 'Spara' })) if ((await act({ type: 'fire', target })).ok) setTarget('');
        }}>
          <label className="field">Bersaglio
            <select required value={target} onChange={(e) => setTarget(e.target.value)}><option value="">Scegli</option>{view.players.filter((p) => p.alive && p.id !== me.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          </label>
          <button className="btn btn-ink" disabled={busy || !target}>{target ? `Spara a ${name(target)}` : 'Scegli a chi sparare'}</button>
        </form>
      )}
      {role.id === 'giudice' && !used && (me.canVeto && last?.condemned
        ? <button type="button" className="btn btn-ink" disabled={busy} onClick={async () => { if (await ask({ title: last.condemned === me.id ? 'Salvi te stesso?' : `Salvi ${name(last.condemned!)}?`, text: 'La condanna è annullata per sempre. Il veto è uno solo.', yes: 'Usa il veto' })) void act({ type: 'useVeto' }); }}>{last.condemned === me.id ? 'Salvati' : `Salva ${name(last.condemned)}`}</button>
        : me.alive && game.status === 'running' && <p className="power-hint">Dopo una condanna, qui compare il pulsante per annullarla. Vale fino alla seduta successiva.</p>)}
    </Card></div>;
  }
  const off = view.blackout !== null && !me.canBlackout;
  return (
    <div className="powers light"><h2 className="sr">I tuoi poteri</h2>
      {me.powers.includes('blackout') && (
        <Card art="blackout" {...POWER.blackout} state={off ? 'In corso' : me.canBlackout ? 'Una volta per partita' : 'Non disponibile'} used={!me.canBlackout}>
          {me.canBlackout && <button type="button" className="btn btn-ink" disabled={busy} onClick={async () => { if (await ask({ title: 'Spegnere la città?', text: 'Tutti vedranno il Blackout, nessuno saprà chi è stato. Non si può annullare.', yes: 'Spegni tutto' })) void act({ type: 'blackout' }); }}>Spegni la città</button>}
        </Card>
      )}
      {me.powers.includes('conceal') && <Card art="conceal" {...POWER.conceal} state={me.concealed ? 'Già usato' : 'Una volta per partita'} used={me.concealed}>{!me.concealed && game.status === 'running' && <p className="power-hint">Si accende quando segnali un delitto, qui sotto.</p>}</Card>}
      {!me.powers.length && <section className="power-card no-power"><div className="power-text"><p className="power-state">Nessun potere</p><h3>Colpisci e basta</h3><p>Blackout e Occultamento sono andati ai tuoi complici. Mettetevi d’accordo nel canale segreto.</p></div></section>}
    </div>
  );
}
