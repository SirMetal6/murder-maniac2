import { useEffect, useState } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { FACTIONS, ROLES } from '../content/game';
import { GUIDE } from '../content/guide';
import { Figure } from '../ui/Figure';
import { VideoPlayer } from '../ui/Videos';
import { ActScene, secrets, type Show } from './Acts';
import { Report } from './Report';
import { Reveal } from './Reveal';
import { RolesSheet } from './Handbook';
import { ScarePanel } from './Scares';
import { Avatar } from '../ui/Avatar';
import { POWER, Powers } from './Powers';
import type { Seen } from './seen';
import type { Act } from './useGame';
import { Panel, useConfirm, when } from './ui';

/** Il ruolo entra nella pagina solo quando il fascicolo è aperto, e si richiude quando si cambia schermata. */
export function RoleFile({ view, act, busy, seen, secret, onSecret, onOpen }: { view: PlayerView; act: Act; busy: boolean; seen: Seen; secret: number; onSecret: () => void; onOpen: (open: boolean) => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => onOpen(open), [open]);
  const [question, setQuestion] = useState('');
  const { me } = view;
  const mark = `role-${me.role}`;
  const [scene, setScene] = useState(false);
  const [show, setShow] = useState<Show | null>(null);
  const [roles, setRoles] = useState(false);
  const [film, setFilm] = useState(false);
  const { ask, dialog } = useConfirm();
  const reveal = () => {
    if (!seen.has(mark)) {
      setScene(true);
      seen.mark([mark]);
    }
    setOpen(true);
  };
  const role = ROLES.find((r) => r.id === me.role);
  // Le novità segrete aspettano il fascicolo aperto; di quelle arretrate conta solo la più recente di ogni tipo.
  const [next] = open && !scene && !show ? secrets(view, seen.has) : [];
  useEffect(() => {
    if (!next) return;
    setShow(next.show);
    seen.mark(secrets(view, seen.has).filter((x) => x.show.kind === next.show.kind).flatMap((x) => x.ids));
  }, [next?.ids[0]]);

  if (!role) return <Panel title="Il tuo ruolo"><p>Il Mastermind non ha ancora assegnato i ruoli.</p></Panel>;
  if (!open) {
    return (
      <button type="button" className="file" onClick={reveal}>
        <span className="file-tab">Fascicolo di {me.name}</span>
        <span className="file-stamp">Top secret</span>
        <span className="file-hint">Premi in segreto per {seen.has(mark) ? 'rivedere' : 'scoprire'} il tuo ruolo</span>
      </button>
    );
  }

  return (
    <div className="role-open" style={{ ['--field' as string]: `var(--role-${role.id})` }}>
      {scene && <Reveal role={role.id} onDone={() => setScene(false)} />}
      {show && <ActScene show={show} view={view} onDone={() => setShow(null)} />}
      <article className={`role-card${role.faction === 'maniac' ? ' light' : ''}`}>
        <h2>{role.name}</h2>
        <p className="faction"><span>La tua fazione</span><b>{FACTIONS[role.faction].name}</b>{FACTIONS[role.faction].goal}</p>
        <p className="goal">{GUIDE[role.id].goal}</p>
        <div className="role-stage"><i className="rays" aria-hidden="true" /><Figure id={role.id} /></div>
      </article>
      <div className="role-buttons"><button type="button" className="btn btn-red" onClick={() => setOpen(false)}>Chiudi il fascicolo</button><button type="button" className="btn btn-cream" onClick={() => setFilm(true)}>Guarda il video del ruolo</button><button type="button" className="btn btn-quiet" onClick={() => setScene(true)}>Rivedi la scena</button><button type="button" className="btn btn-quiet" onClick={() => setRoles(true)}>Tutti i ruoli</button></div>
      {film && <VideoPlayer id={role.id} back="Torna al fascicolo" onClose={() => setFilm(false)} />}
      {roles && <RolesSheet view={view} onClose={() => setRoles(false)} />}
      <Powers view={view} act={act} busy={busy} ask={ask} onShow={setShow} />
      {dialog}
      <ScarePanel view={view} act={act} busy={busy} />
      {role.faction === 'maniac' && (
        <Panel title="I tuoi complici">
          {me.mates.length ? <ul className="mates">{me.mates.map((m) => <li key={m.id} className={m.alive ? undefined : 'gone'}><Avatar look={view.players.find((p) => p.id === m.id)!.avatar} dead={!m.alive} /><b>{m.name}</b><small>{!m.alive ? 'Fantasma' : m.role !== 'maniac' ? ROLES.find((r) => r.id === m.role)!.name : m.powers.length ? m.powers.map((p) => POWER[p].title).join(' e ') : 'Senza poteri'}</small></li>)}</ul> : <p>Nessun complice: fai tutto tu.</p>}
          <button type="button" className="btn btn-cream" onClick={onSecret}>Apri il canale segreto{secret > 0 && `: ${secret} da leggere`}</button>
        </Panel>
      )}
      {me.canReport && view.game.status === 'running' && <Report view={view} act={act} busy={busy} onShow={setShow} />}
      {role.id === 'spia' && (
        <Panel title="Linea con il Mastermind" role="spia">
          <form onSubmit={async (e) => { e.preventDefault(); if ((await act({ type: 'askMaster', text: question })).ok) setQuestion(''); }}>
            <label className="field">La domanda di oggi
              <textarea rows={3} maxLength={500} required value={question} onChange={(e) => setQuestion(e.target.value)} />
            </label>
            <button className="btn btn-ink" disabled={busy || !me.alive || view.game.status !== 'running'}>Invia la domanda</button>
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
