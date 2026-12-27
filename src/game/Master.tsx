import { useEffect, useState } from 'react';
import type { NewCode } from '../../supabase/functions/_shared/api.ts';
import type { MasterView } from '../../supabase/functions/_shared/views.ts';
import { useThreads } from './Chat';
import { AREAS, MasterHero, type Area } from './MasterHero';
import { MasterCourt, MasterCrimes, MasterMessages, MasterSettings } from './MasterAreas';
import { Codes, MasterPlayers } from './MasterPlayers';
import { Finale } from './Finale';
import { Restart } from './Restart';
import { GuideSheet, RolesSheet } from './Handbook';
import { Deck } from '../ui/Deck';
import { left, Panel, Tabs, useConfirm, useNow, useSlide } from './ui';
import type { Act } from './useGame';

export function Master({ view, act, busy, onLogout, onRestore, onChat }: { onRestore: () => Promise<void>; view: MasterView; act: Act; busy: boolean; onLogout: () => void; onChat: (open: boolean) => void }) {
  const [area, setArea] = useState<Area>('people');
  const [codes, setCodes] = useState<NewCode[]>([]);
  const [ignored, setIgnored] = useState<string | null>(null);
  const [sheet, setSheet] = useState<'roles' | 'guide' | 'deck' | null>(null);
  const { ask, dialog } = useConfirm();
  const { game, tribunal, suggest } = view;
  const now = useNow(view.now, game.pausedAt);
  const threads = useThreads(view, area === 'messages');
  useEffect(() => onChat(area === 'messages'), [area]);
  const slide = useSlide(['people', 'crimes', 'court', 'messages', 'settings'].indexOf(area));
  const props = { view, act, busy, ask };
  const status = game.status === 'setup' ? 'In preparazione' : game.status === 'ended' ? (game.winner === 'maniac' ? 'Hanno vinto i Maniac' : 'Hanno vinto i Superstiti') : game.pausedAt !== null ? 'In pausa' : game.endsAt === null ? 'In corso' : left(game.endsAt - now);

  const go = (a: Area) => {
    setArea(a);
    scrollTo(0, 0);
  };

  return (
    <div className="game master" data-area={area} style={{ ['--area' as string]: `var(--role-${AREAS[area].who})` }}>
      <header className="game-top">
        <h1>Mastermind</h1><span className="state">{status}</span>
        {game.status === 'running' && <button type="button" className="mini" disabled={busy} onClick={() => act({ type: game.pausedAt === null ? 'pause' : 'resume' })}>{game.pausedAt === null ? 'Pausa' : 'Riprendi'}</button>}
      </header>
      <div className={`sheet${slide}`} key={area}>
        <MasterHero view={view} area={area} now={now} onGo={go} />
        {view.undo && now - view.undo.at < 12 * 3_600_000 && <div className="undo"><span>{view.undo.label[0].toUpperCase() + view.undo.label.slice(1)}</span><button type="button" className="mini" disabled={busy} onClick={async () => { if (await ask({ title: 'Annullare l’ultima mossa?', text: `Torna indietro: ${view.undo!.label}. Le notifiche già arrivate sui telefoni restano, il resto torna com’era.`, yes: 'Annulla la mossa' })) void act({ type: 'undo' }); }}>Annulla</button></div>}
        {area === 'people' && game.status === 'ended' && <Restart game={game} act={act} busy={busy} ask={ask} />}
        {area === 'people' && <Finale view={view} />}
        {codes.length > 0 && <Codes codes={codes} onClose={() => setCodes([])} />}
        {view.blackout && view.blackout.until > now && <section className="dark-panel"><h2>Blackout</h2><strong role="timer">{left(view.blackout.until - now)}</strong><button type="button" className="btn btn-cream" disabled={busy} onClick={async () => { if (await ask({ title: 'Riaccendere la città?', text: 'Il Blackout finisce per tutti, adesso. I Maniac non potranno usarlo di nuovo.', yes: 'Riaccendi la luce' })) void act({ type: 'endBlackout' }); }}>Termina il Blackout</button></section>}
        {suggest && suggest !== ignored && (
          <Panel title={suggest === 'maniac' ? 'I Maniac hanno in pugno la città' : 'Nessun Maniac è vivo'} tone="red">
            <p>{suggest === 'maniac' ? 'Sono tanti quanti gli altri.' : 'I Superstiti ce l’hanno fatta.'} Vuoi concludere la partita?</p>
            <button type="button" className="btn btn-ink" disabled={busy} onClick={() => act({ type: 'end', winner: suggest })}>Concludi: vincono {suggest === 'maniac' ? 'i Maniac' : 'i Superstiti'}</button>
            <button type="button" className="btn btn-line" onClick={() => setIgnored(suggest)}>Continua a giocare</button>
          </Panel>
        )}
        {area === 'people' && game.status === 'setup' && <Panel title="Spiega il gioco a tutti" tone="red"><p>Una presentazione animata, dal primo delitto alla classifica. Aprila sul computer o sulla TV.</p><button type="button" className="btn btn-ink" onClick={() => setSheet('deck')}>Apri la presentazione</button></Panel>}
        {area === 'people' && <MasterPlayers {...props} onCodes={(c) => { setCodes((old) => [...old.filter((o) => !c.some((x) => x.id === o.id)), ...c]); scrollTo(0, 0); }} />}
        {area === 'crimes' && <MasterCrimes {...props} />}
        {area === 'court' && <MasterCourt {...props} />}
        {area === 'messages' && <MasterMessages {...props} threads={threads} />}
        {area === 'settings' && <MasterSettings {...props} onLogout={onLogout} onRestore={onRestore} onOpen={setSheet} />}
      </div>
      <Tabs value={area} onChange={go} items={[
        { id: 'people', label: 'Giocatori', icon: 'people' },
        { id: 'crimes', label: 'Delitti', icon: 'knife', alert: view.reports.some((r) => r.status === 'waiting') },
        { id: 'court', label: 'Tribunale', icon: 'court', alert: game.status === 'running' && !tribunal.open && tribunal.asked >= tribunal.needed },
        { id: 'messages', label: 'Messaggi', icon: 'mail', alert: threads.alert || view.spy.some((x) => x.kind === 'question' && !x.answer) },
        { id: 'settings', label: 'Regole', icon: 'gear' },
      ]} />
      {sheet === 'roles' && <RolesSheet view={view} onClose={() => setSheet(null)} />}
      {sheet === 'deck' && <Deck onClose={() => setSheet(null)} />}
      {sheet === 'guide' && <GuideSheet onClose={() => setSheet(null)} />}
      {dialog}
    </div>
  );
}
