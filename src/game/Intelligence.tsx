import { INTEL } from '../../supabase/functions/_shared/intel.ts';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { IntelArt, Radar } from '../ui/Scenes';
import { left } from './ui';
import type { Act } from './useGame';

export function Intelligence({ view, act, busy, now }: { view: PlayerView; act: Act; busy: boolean; now: number }) {
  const { intel, me, game } = view;
  const missing = Math.max(0, intel.needed - intel.asked);
  return (
    <section className="agency" aria-labelledby="agency">
      <div className="agency-desk">
        <Radar asked={intel.asked} />
        <div>
          <h2 id="agency">Intelligence</h2>
          <p className="count"><b>{intel.asked}</b> su {intel.needed} richieste</p>
        </div>
      </div>
      <p>{missing === 1 ? 'Ne manca una sola' : `Ne mancano ${missing}`} per far scattare una regola a sorpresa.{me.askedIntel && ' La tua richiesta è già partita.'}</p>
      <button type="button" className={`btn btn-signal${me.askedIntel ? ' is-sent' : ''}`} disabled={busy || !me.alive || game.status !== 'running'} onClick={() => act({ type: me.askedIntel ? 'withdrawIntel' : 'askIntel' })}>{me.askedIntel ? 'Ritira la richiesta' : 'Chiedi l’intervento'}</button>
      {intel.active.length > 0 && (
        <ul className="orders" aria-label="Regole attive">
          {intel.active.map((x) => (
            <li key={x.id}><IntelArt id={x.id} /><div><h3>{INTEL[x.id].name}</h3><p>{INTEL[x.id].text}</p>{x.until !== null && <p className="until">Ancora {left(x.until - now)}</p>}</div></li>
          ))}
        </ul>
      )}
    </section>
  );
}
