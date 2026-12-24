import { useEffect, useState } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { ROLES } from '../content/game';
import { GUIDE } from '../content/guide';
import { Figure } from '../ui/Figure';
import { Report } from './Report';
import { markRole, Reveal, roleSeen } from './Reveal';
import type { Act } from './useGame';
import { Panel, useConfirm, when } from './ui';

const CLOSE_AFTER = 30_000;

/** Il ruolo entra nella pagina solo quando il fascicolo è aperto, e si richiude da solo. */
export function RoleFile({ view, act, busy }: { view: PlayerView; act: Act; busy: boolean }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [draft, setDraft] = useState('');
  const { me } = view;
  const mark = `${me.id}:${view.game.id}:${me.role}`;
  const [scene, setScene] = useState(false);
  const { ask, dialog } = useConfirm();
  const reveal = () => {
    if (!roleSeen(mark)) setScene(true);
    setOpen(true);
  };
  const close = () => {
    markRole(mark);
    setScene(false);
  };
  const role = ROLES.find((r) => r.id === me.role);

  useEffect(() => {
    if (!open || scene) return;
    // Chi sta scrivendo non viene interrotto.
    const timer = setTimeout(() => setOpen(false), question || draft ? CLOSE_AFTER * 4 : CLOSE_AFTER);
    const hide = () => document.visibilityState === 'hidden' && setOpen(false);
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [open, question, draft, scene]);

  if (!role) return <Panel title="Il tuo ruolo"><p>Il Mastermind non ha ancora assegnato i ruoli.</p></Panel>;
  if (!open) {
    return (
      <button type="button" className="file" onClick={reveal}>
        <span className="file-tab">Fascicolo di {me.name}</span>
        <span className="file-stamp">Top secret</span>
        <span className="file-hint">Assicurati che nessuno guardi, poi tocca per aprire</span>
      </button>
    );
  }

  const used = me.abilityUsed && ['sceriffo', 'giudice', 'maniac'].includes(role.id);
  return (
    <div className="role-open">
      {scene && <Reveal role={role.id} onDone={close} />}
      <article className={`role-card${role.id === 'maniac' ? ' light' : ''}`} style={{ ['--field' as string]: `var(--role-${role.id})` }}>
        <h2>{role.name}</h2>
        <p className="goal">{GUIDE[role.id].goal}</p>
        <Figure id={role.id} />
      </article>
      <button type="button" className="btn btn-red" onClick={() => setOpen(false)}>Chiudi il fascicolo</button>
      <button type="button" className="btn btn-quiet" onClick={() => setScene(true)}>Rivedi la scena</button>
      {me.canReport && view.game.status === 'running' && <Report view={view} act={act} busy={busy} onEdit={setDraft} />}
      {role.id === 'maniac' && view.game.status === 'running' && (view.me.canBlackout || view.blackout) && (
        <section className="dark-panel power"><h2>Blackout</h2>
          <p>{me.canBlackout ? 'Per 30 minuti la chat tace, nessuno può chiedere Tribunale o Intelligence e i delitti restano nascosti. Vale una volta sola per tutta la squadra.' : 'La città è al buio. Approfittane.'}</p>
          {me.canBlackout && <button type="button" className="btn btn-red" disabled={busy} onClick={async () => { if (await ask({ title: 'Spegnere la città?', text: 'Tutti vedranno il Blackout, nessuno saprà chi è stato. Non si può annullare.', yes: 'Spegni tutto' })) void act({ type: 'blackout' }); }}>Spegni la città</button>}
        </section>
      )}
      {dialog}
      <Panel title="Il tuo potere" side={used ? 'Già usato' : role.id === 'sindaco' ? `${me.reserve} voti da parte` : undefined}>
        <p>{role.detail}</p>
      </Panel>
      {role.id === 'maniac' && (
        <Panel title="I tuoi complici">
          {me.mates.length ? <ul className="names">{me.mates.map((m) => <li key={m.id} className={m.alive ? undefined : 'gone'}>{m.name}{!m.alive && ', fantasma'}</li>)}</ul> : <p>Nessun complice: fai tutto tu.</p>}
        </Panel>
      )}
      {role.id === 'spia' && (
        <Panel title="Linea con il Mastermind">
          <form onSubmit={async (e) => { e.preventDefault(); if ((await act({ type: 'askMaster', text: question })).ok) setQuestion(''); }}>
            <label className="field">La domanda di oggi
              <textarea rows={3} maxLength={500} required value={question} onChange={(e) => setQuestion(e.target.value)} />
            </label>
            <button className="btn btn-cream" disabled={busy || !me.alive || view.game.status !== 'running'}>Invia la domanda</button>
          </form>
          <ul className="thread">
            {[...me.spy].reverse().map((x) => (
              <li key={x.id}><small>{x.kind === 'hint' ? 'Indizio' : 'La tua domanda'}, {when(x.at)}</small><p>{x.text}</p>{x.kind === 'question' && <p className="answer">{x.answer ?? 'In attesa di risposta.'}</p>}</li>
            ))}
          </ul>
        </Panel>
      )}
      <Panel title="Consigli"><ul className="tips">{GUIDE[role.id].tips.map((t) => <li key={t}>{t}</li>)}</ul></Panel>
    </div>
  );
}
