import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { INTEL } from '../../supabase/functions/_shared/intel.ts';
import type { IntelId } from '../../supabase/functions/_shared/types.ts';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { Bang, Chalk, Gavel, Hall, IntelArt, Radar, Skyline, Suspect, Tape } from '../ui/Scenes';
import { Figure } from '../ui/Figure';
import { play } from '../ui/sound';
import { Letters, longest } from './Reveal';
import type { Seen } from './seen';
import { when } from './ui';

export type Moment =
  | { kind: 'crime' | 'shot' | 'verdict'; ids: string[]; names: string[]; text: string; words: string | null; weapon: string | null; time: number | null; place: string | null }
  | { kind: 'blackout'; ids: string[] }
  | { kind: 'saved'; ids: string[]; by: 'medico' | 'gatto' }
  | { kind: 'intel'; ids: string[]; id: IntelId }
  | { kind: 'court'; ids: string[]; openVote: boolean };

/** Cosa è successo che questo telefono non ha ancora mostrato, in ordine di scena. */
export function moments(view: PlayerView, seen: Seen['has']): Moment[] {
  if (view.game.status !== 'running' || view.game.pausedAt !== null) return [];
  const out: Moment[] = [];
  const fresh = view.bulletins.filter((b) => !seen(b.id));
  const gone = (id: string) => view.players.some((p) => p.id === id && !p.alive);
  // Chi muore ha già la sua scena; chi è stato salvato dal Giudice non è una notizia.
  const all = fresh.filter((b) => b.victim && b.victim.id !== view.me.id && gone(b.victim.id));
  // Chi è tornato in vita ed è morto di nuovo conta una volta: vale la notizia più recente.
  const dead = all.filter((b, i) => all.findIndex((x) => x.victim!.id === b.victim!.id) === i);
  if (dead.length) {
    const [last] = dead;
    const one = dead.length === 1;
    out.push({ kind: last.kind as 'crime', ids: all.map((b) => b.id), names: dead.map((b) => b.victim!.name).reverse(), text: one ? last.text : '', words: one ? last.victim!.words : null, weapon: one ? last.weapon : null, time: one ? last.time : null, place: one ? last.place : null });
  }
  const { saved } = view.me;
  if (saved && view.me.alive && !seen(saved.id)) out.unshift({ kind: 'saved', ids: [saved.id], by: saved.by });
  const { blackout } = view;
  if (blackout && !seen(`dark${blackout.at}`)) out.push({ kind: 'blackout', ids: [`dark${blackout.at}`] });
  const rules = fresh.filter((b) => b.kind === 'intel');
  const id = (Object.keys(INTEL) as IntelId[]).find((k) => INTEL[k].name === rules[0]?.title);
  if (id && view.intel.active.some((x) => x.id === id)) out.push({ kind: 'intel', ids: rules.map((b) => b.id), id });
  const { open, openedAt, openVote } = view.tribunal;
  if (open && openedAt !== null && !view.me.vote && !seen(`court${openedAt}`)) out.push({ kind: 'court', ids: [`court${openedAt}`], openVote });
  return out;
}

/** Ogni scena si vede una volta sola: è già vista appena parte, anche se si chiude l'app a metà. */
export function useMoments(view: PlayerView, seen: Seen, busy: boolean) {
  const [current, setCurrent] = useState<Moment>();
  const [next] = current || busy ? [] : moments(view, seen.has);
  useLayoutEffect(() => {
    if (!next) return;
    setCurrent(next);
    seen.mark(next.ids);
  }, [next?.ids.join()]);
  return { next: current, done: () => setCurrent(undefined) };
}

const list = (names: string[]) => new Intl.ListFormat('it').format(names);
const KICKER = { crime: 'Hanno ucciso', shot: 'Lo Sceriffo ha colpito', verdict: 'Il Tribunale condanna' };
const AFTER = { crime: 'Uno di voi sa già com’è andata.', shot: 'Un solo sparo, davanti a tutti.', verdict: 'Era davvero il Maniac?' };

export function MomentScene({ moment: m, canVote, onDone, onCourt }: { moment: Moment; canVote: boolean; onDone: () => void; onCourt: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [skip, setSkip] = useState(false);
  useEffect(() => {
    box.current!.showModal();
    box.current!.focus();
    if (m.kind !== 'intel') play(m.kind === 'shot' ? 'shot' : m.kind === 'verdict' || m.kind === 'court' ? 'gavel' : m.kind === 'saved' ? 'beat' : 'thunder');
  }, []);
  const death = m.kind !== 'intel' && m.kind !== 'court' && m.kind !== 'blackout' && m.kind !== 'saved';
  const many = death && m.names.length > 1;
  const title = death ? list(m.names) : m.kind === 'intel' ? INTEL[m.id].name : m.kind === 'blackout' ? 'Blackout' : m.kind === 'saved' ? 'Sei ancora qui' : 'Il Tribunale è aperto';
  const kicker = death ? (many ? 'Mentre non c’eri' : KICKER[m.kind]) : m.kind === 'intel' ? 'Nuova regola in città' : m.kind === 'blackout' ? 'Qualcuno ha spento la città' : m.kind === 'saved' ? 'Ti hanno colpito' : 'In piedi!';
  const after = death ? (many ? `Sono ${m.names.length} fantasmi in più.` : (m.kind === 'shot' && m.text) || AFTER[m.kind]) : m.kind === 'intel' ? INTEL[m.id].text : m.kind === 'blackout' ? 'Per 30 minuti niente chat e niente richieste. Restate vicini.' : m.kind === 'saved' ? (m.by === 'medico' ? 'Il Medico ti stava proteggendo. Sei in vita: tutti sanno che un agguato è fallito, non che eri tu.' : 'Hai usato la tua seconda vita. Tutti sanno che un agguato è fallito, non che eri tu.') : m.openVote ? 'Il voto è palese: tutti vedranno la tua scelta.' : 'Il voto è segreto. Chi è il Maniac?';
  return (
    <dialog ref={box} tabIndex={-1} className={`event play by-${m.kind}${skip ? ' skip' : ''}`} aria-labelledby="event-title" onCancel={(e) => { e.preventDefault(); onDone(); }}>
      <div className="show-text">
        <p className="kicker">{kicker}</p>
        <h2 id="event-title" style={{ ['--len' as string]: longest(title) }}><Letters text={title} /></h2>
        {death && m.words ? <blockquote className="quote after">{m.words}</blockquote> : <p className="after">{after}</p>}
        {death && (m.weapon || m.time || m.place) && <p className="after clue">{[m.weapon, m.time && `ore ${when(m.time)}`, m.place].filter(Boolean).join(', ')}</p>}
        {m.kind === 'court' ? (
          <><button type="button" className="btn btn-ink" onClick={onCourt}>{canVote ? 'Vai al voto' : 'Entra in aula'}</button><button type="button" className="btn btn-line dark-line" onClick={onDone}>Più tardi</button></>
        ) : <button type="button" className={`btn ${m.kind === 'crime' || m.kind === 'blackout' ? 'btn-red' : 'btn-ink'}`} onClick={onDone}>{m.kind === 'intel' ? 'Ricevuto' : 'Continua'}</button>}
      </div>
      <div className="event-art" aria-hidden="true">
        {(m.kind === 'crime' || m.kind === 'shot') && <><Chalk /><Tape /><Tape className="two" /></>}
        {m.kind === 'verdict' && <Suspect bars />}
        {m.kind === 'intel' && <IntelArt id={m.id} />}
        {m.kind === 'court' && <Hall />}
        {m.kind === 'blackout' && <Skyline />}
        {m.kind === 'saved' && <Figure id={m.by} />}
      </div>
      <div className="cover scene" aria-hidden="true">
        {m.kind === 'crime' && <div className="photo"><Chalk /><i /></div>}
        {m.kind === 'shot' && <Bang />}
        {m.kind === 'verdict' && <Gavel />}
        {m.kind === 'intel' && <div className="signal"><Radar asked={5} /><b>Messaggio in arrivo</b></div>}
        {m.kind === 'court' && <><i className="curtain" /><i className="curtain right" /></>}
      </div>
      <button type="button" className="skip-btn" onClick={() => setSkip(true)}>Salta</button>
    </dialog>
  );
}
