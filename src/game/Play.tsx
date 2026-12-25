import { useState } from 'react';
import { Master } from './Master';
import { Player } from './Player';
import { useGame } from './useGame';
import { wantsWelcome, Welcome } from './Welcome';

export function Play({ onExit }: { onExit: () => void }) {
  const { view, error, offline, busy, act, logout, reload, setFast, clearError } = useGame(onExit);
  const [welcome, setWelcome] = useState(wantsWelcome);
  if (view && welcome) return <Welcome onDone={() => { setWelcome(false); scrollTo(0, 0); }} />;
  return (
    <>
      {view?.kind === 'player' && <Player onChat={setFast} view={view} act={act} busy={busy} onLogout={logout} />}
      {view?.kind === 'master' && <Master onRestore={reload} onChat={setFast} view={view} act={act} busy={busy} onLogout={logout} />}
      {!view && !offline && <p className="loading" role="status">Apro la partita…</p>}
      <div className="alerts">
        {offline && <p role="status">Sei senza connessione. Vedi l’ultima situazione ricevuta.</p>}
        <div role="alert">{error && <p className="bad">{error}<button type="button" onClick={clearError}>Chiudi</button></p>}</div>
      </div>
    </>
  );
}
