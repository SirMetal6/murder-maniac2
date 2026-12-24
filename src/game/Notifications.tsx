import { useState } from 'react';
import { useInstall } from '../pwa';
import { disablePush, enablePush, pushState } from './notify';
import { Panel } from './ui';

export function Notifications() {
  const [state, setState] = useState(pushState);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const install = useInstall();
  if (import.meta.env.VITE_DEMO) return <Panel title="Notifiche"><p>Nella demo non arrivano. Sul sito vero si attivano da qui.</p></Panel>;

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await work();
    } catch (e) {
      setError((e as Error).name === 'ApiError' || (e as { status?: number }).status !== undefined ? (e as Error).message : 'Non riesco ad attivarle su questo telefono. Riprova.');
    }
    setState(pushState());
    setBusy(false);
  };

  return (
    <Panel title="Notifiche" side={state === 'on' ? 'Attive' : undefined} tone={state === 'off' || state === 'install' ? 'cream' : undefined}>
      {state === 'off' && <><p>Delitti, Tribunale e novità segrete, anche con l’app chiusa.</p><button type="button" className="btn btn-red" disabled={busy} onClick={() => run(enablePush)}>{busy ? 'Un attimo…' : 'Attiva le notifiche'}</button></>}
      {state === 'on' && <><p>Questo telefono è collegato.</p><button type="button" className="btn btn-quiet" disabled={busy} onClick={() => run(disablePush)}>Disattiva</button></>}
      {state === 'install' && <ol className="steps"><li>Apri il sito con Safari e tocca <b>Condividi</b>.</li><li>Scegli <b>Aggiungi alla schermata Home</b>.</li><li>Apri Maniac da lì, rientra con il tuo codice e attiva le notifiche.</li></ol>}
      {state === 'denied' && <p>Sono bloccate. Riattivale per questo sito nelle impostazioni del telefono o del browser.</p>}
      {state === 'unsupported' && <p>Questo browser non le supporta. Prova con Chrome, Edge, Firefox o Safari aggiornati.</p>}
      {install && <button type="button" className={state === 'off' ? 'btn btn-line dark-line' : 'btn btn-quiet'} onClick={install}>Installa l’app</button>}
      {error && <p role="alert"><b>{error}</b></p>}
    </Panel>
  );
}
