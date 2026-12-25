import { useState } from 'react';
import { Figure } from '../ui/Figure';
import { read, write } from '../storage';
import { entry, pretty } from './invite';
import { InstallSteps, usePush } from './Notifications';
import { pushState } from './notify';

const KEY = 'mm-welcome';
/** Una volta sola per telefono, e solo se c'è qualcosa da attivare. */
export const wantsWelcome = () => !import.meta.env.VITE_DEMO && read(KEY) === null && ['off', 'install'].includes(pushState());

export function Welcome({ onDone }: { onDone: () => void }) {
  const { state, busy, error, enable } = usePush();
  const [me] = useState(() => entry.current);
  const done = () => {
    write(KEY, 'done');
    onDone();
  };
  return (
    <section className="welcome">
      <div className="welcome-art" aria-hidden="true"><i /><Figure id="celebrita" /><b>1</b></div>
      <h1>{state === 'on' ? 'Sei dei nostri.' : 'Vuoi saperlo subito?'}</h1>
      {state === 'off' && <p>Un delitto, il Tribunale che apre, un messaggio: ti avvisiamo anche con l’app chiusa. Mai un segreto sullo schermo.</p>}
      {state === 'on' && <p>Le notifiche sono attive su questo telefono.</p>}
      {state === 'denied' && <p>Le notifiche sono bloccate. Puoi riattivarle quando vuoi nelle impostazioni del telefono.</p>}
      {state === 'install' && <><p>Su iPhone le notifiche arrivano solo se Maniac è tra le tue app. Bastano tre passi:</p><InstallSteps />{me && <p className="welcome-code"><span>Per rientrare ti servono</span><b>{me.name}</b><code>{pretty(me.code)}</code></p>}</>}
      {error && <p role="alert"><b>{error}</b></p>}
      {state === 'off' && <button type="button" className="btn btn-ink" disabled={busy} onClick={enable}>{busy ? 'Un attimo…' : 'Attiva le notifiche'}</button>}
      <button type="button" className={`btn ${state === 'off' ? 'btn-line dark-line' : 'btn-ink'}`} onClick={done}>{state === 'on' ? 'Entra in partita' : state === 'off' ? 'Più tardi' : 'Continua'}</button>
    </section>
  );
}
