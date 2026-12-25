import { useEffect, useState } from 'react';
import type { NewCode } from '../../supabase/functions/_shared/api.ts';
import type { MasterView } from '../../supabase/functions/_shared/views.ts';
import { useThreads } from './Chat';
import { MasterCourt, MasterCrimes, MasterMessages, MasterSettings } from './MasterAreas';
import { Codes, MasterPlayers } from './MasterPlayers';
import { left, Panel, Tabs, useConfirm, useNow } from './ui';
import type { Act } from './useGame';

type Area = 'people' | 'crimes' | 'court' | 'messages' | 'settings';

export function Master({ view, act, busy, onLogout, onChat }: { view: MasterView; act: Act; busy: boolean; onLogout: () => void; onChat: (open: boolean) => void }) {
  const [area, setArea] = useState<Area>('people');
  const [codes, setCodes] = useState<NewCode[]>([]);
  const [ignored, setIgnored] = useState<string | null>(null);
  const { ask, dialog } = useConfirm();
  const { game, tribunal, suggest } = view;
  const now = useNow(view.now, game.pausedAt);
  const threads = useThreads(view, area === 'messages');
  useEffect(() => onChat(area === 'messages'), [area]);
  const props = { view, act, busy, ask };
  const status = game.status === 'setup' ? 'In preparazione' : game.status === 'ended' ? (game.winner === 'maniac' ? 'Hanno vinto i Maniac' : 'Hanno vinto i Superstiti') : game.pausedAt !== null ? 'In pausa' : game.endsAt === null ? 'In corso' : left(game.endsAt - now);

  return (
    <div className="game master">
      <header className="game-top">
        <h1>Mastermind</h1><span className="state">{status}</span>
        {game.status === 'running' && <button type="button" className="mini" disabled={busy} onClick={() => act({ type: game.pausedAt === null ? 'pause' : 'resume' })}>{game.pausedAt === null ? 'Pausa' : 'Riprendi'}</button>}
      </header>
      <div className="sheet" key={area}>
        {codes.length > 0 && <Codes codes={codes} onClose={() => setCodes([])} />}
        {view.blackout && view.blackout.until > now && <section className="dark-panel"><h2>Blackout</h2><strong role="timer">{left(view.blackout.until - now)}</strong></section>}
        {suggest && suggest !== ignored && (
          <Panel title={suggest === 'maniac' ? 'I Maniac hanno in pugno la città' : 'Nessun Maniac è vivo'} tone="red">
            <p>{suggest === 'maniac' ? 'Sono tanti quanti i Superstiti.' : 'I Superstiti ce l’hanno fatta.'} Vuoi concludere la partita?</p>
            <button type="button" className="btn btn-ink" disabled={busy} onClick={() => act({ type: 'end', winner: suggest })}>Concludi: vincono {suggest === 'maniac' ? 'i Maniac' : 'i Superstiti'}</button>
            <button type="button" className="btn btn-line" onClick={() => setIgnored(suggest)}>Continua a giocare</button>
          </Panel>
        )}
        {area === 'people' && <MasterPlayers {...props} onCodes={(c) => { setCodes((old) => [...old.filter((o) => !c.some((x) => x.id === o.id)), ...c]); scrollTo(0, 0); }} />}
        {area === 'crimes' && <MasterCrimes {...props} />}
        {area === 'court' && <MasterCourt {...props} />}
        {area === 'messages' && <MasterMessages {...props} threads={threads} />}
        {area === 'settings' && <MasterSettings {...props} onLogout={onLogout} />}
      </div>
      <Tabs value={area} onChange={(a) => { setArea(a); scrollTo(0, 0); }} items={[
        { id: 'people', label: 'Giocatori', icon: 'people' },
        { id: 'crimes', label: 'Delitti', icon: 'knife', alert: view.reports.some((r) => r.status === 'waiting') },
        { id: 'court', label: 'Tribunale', icon: 'court', alert: game.status === 'running' && !tribunal.open && tribunal.asked >= tribunal.needed },
        { id: 'messages', label: 'Messaggi', icon: 'mail', alert: threads.alert || view.spy.some((x) => x.kind === 'question' && !x.answer) },
        { id: 'settings', label: 'Regole', icon: 'gear' },
      ]} />
      {dialog}
    </div>
  );
}
