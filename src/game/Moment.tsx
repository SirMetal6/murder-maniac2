import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { INTEL } from '../../supabase/functions/_shared/intel.ts';
import type { IntelId } from '../../supabase/functions/_shared/types.ts';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { Bang, Chalk, Gavel, Hall, IntelArt, Radar, Skyline, Suspect, Tape } from '../ui/Scenes';
import { Cut, Dizzy, Objection, Will } from '../ui/ActArt';
import { Aura } from '../ui/Aura';
import { Figure } from '../ui/Figure';
import { intelSound, SCENE_SOUND } from '../ui/scores';
import { play } from '../ui/sound';
import { Letters, longest } from './Reveal';
import type { Seen } from './seen';
import { when } from './ui';

type Dead = { kind: 'crime' | 'shot' | 'verdict'; ids: string[]; names: string[]; text: string; words: string | null; weapon: string | null; time: number | null; place: string | null };
export type Moment =
  | Dead
  | { kind: 'blackout'; ids: string[] }
  | { kind: 'jam'; ids: string[] }
  | { kind: 'will'; ids: string[]; names: string[] }
  | { kind: 'defense'; ids: string[]; name: string }
  | { kind: 'saved'; ids: string[]; by: 'medico' | 'barista' }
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
  // L'obiezione dell'Avvocato viene prima della condanna.
  const [plea] = view.bulletins.filter((b) => b.kind === 'verdict');
  const client = plea && /Un Avvocato ha dimezzato i voti contro (.+)\.$/.exec(plea.text)?.[1];
  if (client && !seen(`def-${plea.id}`)) out.push({ kind: 'defense', ids: [`def-${plea.id}`], name: client });
  if (dead.length) {
    const [last] = dead;
    const one = dead.length === 1;
    out.push({ kind: last.kind as 'crime', ids: all.map((b) => b.id), names: dead.map((b) => b.victim!.name).reverse(), text: one && last.kind !== 'crime' ? last.text : '', words: one ? last.victim!.words : null, weapon: one ? last.weapon : null, time: one ? last.time : null, place: one ? last.place : null });
  }
  const paper = view.bulletins.find((b) => b.kind === 'crime' && b.text.startsWith('Dal testamento: '));
  if (paper && !seen(`will-${paper.id}`)) {
    const line = paper.text.slice(16, paper.text.lastIndexOf('. Uno'));
    const names = line.split(/, | e /);
    // Un nome può contenere una "e": in quel caso la frase resta intera.
    out.push({ kind: 'will', ids: [`will-${paper.id}`], names: names.every((x) => view.players.some((p) => p.name === x)) ? names : [line] });
  }
  const { saved, blockedUntil } = view.me;
  // Non dice quale potere: la scena parte da sola, e qualcuno può guardare.
  if (blockedUntil && view.me.alive && !seen(`jam${blockedUntil}`)) out.push({ kind: 'jam', ids: [`jam${blockedUntil}`] });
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
const isDead = (m: Moment): m is Dead => m.kind === 'crime' || m.kind === 'shot' || m.kind === 'verdict';
/** Notizie senza un morto: sopra, titolo e testo. */
const note = (m: Exclude<Moment, Dead>): [string, string, string] => {
  switch (m.kind) {
    case 'intel': return ['Nuova regola in città', INTEL[m.id].name, INTEL[m.id].text];
    case 'blackout': return ['Qualcuno ha spento la città', 'Blackout', 'Per 30 minuti niente chat e niente richieste. Restate vicini.'];
    case 'jam': return ['Zac.', 'Sabotaggio', 'Per 24 ore il tuo potere è fuori uso. Chi ha tagliato i fili? Bella domanda.'];
    case 'will': return ['Si apre la busta', 'Il testamento', 'Il Notaio lascia tre nomi. Uno è un Maniac, ma non dice quale.'];
    case 'defense': return ['In aula', 'Obiezione!', `Un Avvocato ha dimezzato i voti contro ${m.name}.`];
    case 'saved': return ['Ti hanno colpito', 'Sei ancora qui', m.by === 'medico' ? 'Il Medico ti stava proteggendo. Sei in vita: tutti sanno che un agguato è fallito, non che eri tu.' : 'Chi ti ha colpito aveva bevuto troppo: il Barista ti ha fatto un favore. Tutti sanno che un agguato è fallito, non che eri tu.'];
    case 'court': return ['In piedi!', 'Il Tribunale è aperto', m.openVote ? 'Il voto è palese: tutti vedranno la tua scelta.' : 'Il voto è segreto. Chi è il Maniac?'];
  }
};
const sound = (m: Moment) => (m.kind === 'intel' ? intelSound(m.id) : SCENE_SOUND[m.kind === 'saved' ? m.by : m.kind]);
const BUZZ: Record<Moment['kind'], number[]> = { crime: [0, 500, 60, 790, 60, 640, 400], shot: [0, 620, 220], verdict: [0, 740, 110, 640, 110], court: [60, 140, 60, 140, 60], defense: [0, 500, 180], saved: [60, 500, 110, 90, 110], blackout: [0, 400, 1200], jam: [0, 760, 40, 60, 180], will: [0, 2450, 120], intel: [40, 60, 40] };
const KICKER = { crime: 'Hanno ucciso', shot: 'Lo Sceriffo ha colpito', verdict: 'Il Tribunale condanna' };
const AFTER = { crime: 'Uno di voi sa già com’è andata.', shot: 'Un solo sparo, davanti a tutti.', verdict: 'Era davvero il Maniac?' };

/** Aprendo l'app i telefoni non fanno suonare niente prima di un tocco: la busta resta chiusa finché non arriva. Non dice cosa è successo. */
export function Knock({ onOpen }: { onOpen: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    box.current!.showModal();
    box.current!.focus();
  }, []);
  return (
    <dialog ref={box} tabIndex={-1} className="event by-knock" aria-labelledby="knock-title" onCancel={(e) => { e.preventDefault(); onOpen(); }}>
      <Aura />
      <div className="show-text">
        <p className="kicker">Mentre non c’eri</p>
        <h2 id="knock-title" style={{ ['--len' as string]: 8 }}>È successo qualcosa</h2>
        <button type="button" className="btn btn-red" onClick={onOpen}>Guarda</button>
      </div>
      <div className="event-art" aria-hidden="true"><Figure id="maniac" /></div>
    </dialog>
  );
}

export function MomentScene({ moment: m, canVote, onDone, onCourt }: { moment: Moment; canVote: boolean; onDone: () => void; onCourt: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [skip, setSkip] = useState(false);
  useEffect(() => {
    box.current!.showModal();
    box.current!.focus();
  }, []);
  useEffect(() => (skip ? undefined : play(sound(m), BUZZ[m.kind])), [skip]);
  const dead = isDead(m) ? m : null;
  const calm = isDead(m) ? null : note(m);
  const many = !!dead && dead.names.length > 1;
  const [kicker, title, after] = calm ?? [
    many ? 'Mentre non c’eri' : KICKER[dead!.kind],
    list(dead!.names),
    many ? `Sono ${dead!.names.length} fantasmi in più.` : (dead!.kind === 'shot' && dead!.text) || AFTER[dead!.kind],
  ];
  return (
    <dialog ref={box} tabIndex={-1} className={`event play by-${m.kind}${skip ? ' skip' : ''}`} aria-labelledby="event-title" onCancel={(e) => { e.preventDefault(); onDone(); }}>
      <Aura />
      <div className="show-text">
        <p className="kicker">{kicker}</p>
        <h2 id="event-title" style={{ ['--len' as string]: longest(title) }}><Letters text={title} /></h2>
        {dead?.words ? <blockquote className="quote after">{dead.words}</blockquote> : <p className="after">{after}</p>}
        {dead && (dead.weapon || dead.time || dead.place) && <p className="after clue">{[dead.weapon, dead.time && `ore ${when(dead.time)}`, dead.place].filter(Boolean).join(', ')}</p>}
        {m.kind === 'court' ? (
          <><button type="button" className="btn btn-ink" onClick={onCourt}>{canVote ? 'Vai al voto' : 'Entra in aula'}</button><button type="button" className="btn btn-line dark-line" onClick={onDone}>Più tardi</button></>
        ) : <button type="button" className={`btn ${m.kind === 'crime' || m.kind === 'blackout' || m.kind === 'jam' ? 'btn-red' : 'btn-ink'}`} onClick={onDone}>{m.kind === 'intel' ? 'Ricevuto' : 'Continua'}</button>}
      </div>
      <div className="event-art" aria-hidden="true">
        {(m.kind === 'crime' || m.kind === 'shot') && <><Chalk /><Tape /><Tape className="two" /></>}
        {m.kind === 'verdict' && <Suspect bars />}
        {m.kind === 'intel' && <IntelArt id={m.id} />}
        {m.kind === 'court' && <Hall />}
        {m.kind === 'blackout' && <Skyline />}
        {m.kind === 'saved' && (m.by === 'barista' ? <Dizzy /> : <Figure id={m.by} />)}
        {m.kind === 'jam' && <Cut />}
        {m.kind === 'will' && <Will names={m.names} />}
        {m.kind === 'defense' && <Objection />}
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
