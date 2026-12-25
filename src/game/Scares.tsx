import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { SCARE_IDS, SCARES, type ScareId } from '../../supabase/functions/_shared/scares.ts';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { Figure } from '../ui/Figure';
import { play, type Effect } from '../ui/sound';
import { left, Panel, useNow } from './ui';
import type { Act } from './useGame';

const SOUND: Record<ScareId, Effect> = { sguardo: 'whisper', chiamata: 'ring', vetro: 'glass', occhio: 'whisper', conto: 'beat', porta: 'knock', mano: 'thunder', lapide: 'thunder', scrive: 'whisper', respiro: 'beat' };
const NOTE: Record<ScareId, [title: string, text: string, close: string]> = {
  sguardo: ['Dietro di te.', 'Non girarti.', 'Mi giro'],
  chiamata: ['Numero sconosciuto', 'Chiamata in arrivo…', 'Rifiuta'],
  vetro: ['Crac.', 'Ci sono arrivato vicino.', 'Togli i cocci'],
  occhio: ['Ti vedo.', 'Tocca dove vuoi. Ti vedo lo stesso.', 'Chiudi gli occhi'],
  conto: ['Manca poco.', 'A cosa? Lo scoprirai.', 'Resta calmo'],
  porta: ['Toc toc.', 'Non è il vicino.', 'Chiudi la porta'],
  mano: ['C’ero quasi.', 'La prossima volta non scivolo.', 'Pulisci lo schermo'],
  lapide: ['Qui riposa', 'Manca solo la data.', 'Non oggi'],
  scrive: ['Il Maniac', 'sta scrivendo…', 'Blocca il numero'],
  respiro: ['Sei da solo?', 'Lo senti anche tu, questo respiro.', 'Accendi la luce'],
};
const v = (o: Record<string, number>) => Object.fromEntries(Object.entries(o).map(([k, x]) => [`--${k}`, x])) as CSSProperties;

function Art({ kind, name }: { kind: ScareId; name: string }) {
  switch (kind) {
    case 'sguardo': return <div className="sc-stare"><Figure id="maniac" /></div>;
    case 'chiamata': return <div className="sc-call"><i /><i /><i /><b>?</b></div>;
    case 'vetro': return <svg className="sc-glass" viewBox="0 0 400 400"><path d="M200 190 168 120 96 74 30-20M200 190 232 98 226 40 270-30M200 190 292 132 330 148 440 96M200 190 306 214 350 262 450 270M200 190 236 288 300 350 310 440M200 190 176 268 190 330 140 440M200 190 116 236 76 300-20 340M200 190 98 174 40 190-40 150" /><path className="thin" d="M168 120 184 112 232 98 250 108 292 132M306 214 284 252 236 288M176 268 140 262 116 236 98 174 128 150 168 120M96 74 160 66 226 40M330 148 344 204 350 262M190 330 246 334 300 350M76 300 52 250 40 190M176 268 206 276 236 288M226 40 300 74 330 148M96 74 58 130 40 190" /><path className="hit" d="M200 172 212 182 218 196 206 204 192 208 184 194 188 180Z" /></svg>;
    case 'occhio': return <svg className="sc-eye" viewBox="0 0 300 200"><path className="white" d="M6 100Q150-60 294 100 150 260 6 100Z" /><g className="iris"><circle cx="150" cy="100" r="62" /><circle className="hole" cx="150" cy="100" r="28" /><circle className="glint" cx="170" cy="80" r="9" /></g><path className="lid" d="M0-60H300V100Q150-60 0 100Z" /></svg>;
    case 'conto': return <div className="sc-count">{[5, 4, 3, 2, 1].map((n, i) => <b key={n} style={v({ i })}>{n}</b>)}<b className="boo" style={v({ i: 5 })}>Bu.</b></div>;
    case 'porta': return <div className="sc-door"><div className="sc-dark"><Figure id="maniac" /></div><i /></div>;
    case 'mano': return <svg className="sc-hand" viewBox="0 0 240 330"><path d="M70 330V250Q20 210 14 164 14 146 28 146 40 148 56 184L50 60Q52 44 66 44 78 46 80 60L90 140 92 30Q94 14 108 14 122 16 122 30L126 140 144 44Q148 30 162 34 172 38 170 52L160 152 186 90Q194 78 206 84 214 92 210 104L184 214Q180 246 170 256V330Z" /><path className="drip" d="M78 320H92V420Q85 432 78 420ZM128 320H138V390Q133 400 128 390ZM154 320H166V450Q160 462 154 450Z" /></svg>;
    case 'lapide': return <svg className="sc-grave" viewBox="0 0 300 320"><path className="stone" d="M40 320V130Q40 20 150 20T260 130V320Z" /><path className="line" d="M150 50V96M130 66H170" /><text x="150" y="170" textAnchor="middle" textLength={name.length > 9 ? 190 : undefined} lengthAdjust="spacingAndGlyphs">{name}</text><text className="small" x="150" y="212" textAnchor="middle">{new Intl.DateTimeFormat('it', { day: 'numeric', month: 'long', year: 'numeric' }).format(Date.now())}</text><path className="soil" d="M0 320Q80 286 150 302T300 320Z" /></svg>;
    case 'scrive': return <div className="sc-type"><p><i /><i /><i /></p><p className="late">So dove dormi</p><p className="late gone">Scusa, chat sbagliata</p></div>;
    case 'respiro': return <div className="sc-breath"><i /><i /><i /></div>;
  }
}

/** Il falso avviso: identico per ogni spavento, finché non lo tocchi. */
export const FalseAlarm = ({ kind, onOpen }: { kind: ScareId; onOpen: () => void }) => {
  const [title, body] = SCARES[kind].push;
  return <div className="false-alarm" role="status"><button type="button" onClick={onOpen}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M17 1Q31 13 28 31H4Q1 13 17 1Z" fill="var(--ink)" /><path d="M14 20Q9 17 6 14Q6 22 10 22T14 20ZM18 20Q23 17 26 14Q26 22 22 22T18 20Z" fill="var(--cream)" /></svg><small>Murder Maniac, adesso</small><b>{title}</b><span>{body}</span></button></div>;
};

/** A tutto schermo, all'improvviso. Si chiude quando si vuole. */
export function ScareScene({ kind, name, onDone }: { kind: ScareId; name: string; onDone: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [title, text, close] = NOTE[kind];
  useEffect(() => {
    box.current!.showModal();
    box.current!.focus();
    play(SOUND[kind]);
  }, []);
  const look = (e: PointerEvent) => {
    box.current!.style.setProperty('--lx', String((e.clientX / innerWidth) * 2 - 1));
    box.current!.style.setProperty('--ly', String((e.clientY / innerHeight) * 2 - 1));
  };
  return (
    <dialog ref={box} tabIndex={-1} className={`scare is-${kind}`} aria-labelledby="scare-title" onPointerMove={look} onPointerDown={look} onCancel={(e) => { e.preventDefault(); onDone(); }}>
      <div className="scare-art" aria-hidden="true"><Art kind={kind} name={name} /></div>
      <div className="scare-text"><h2 id="scare-title">{title}</h2><p>{text}</p><button type="button" className="btn btn-red" onClick={onDone}>{close}</button></div>
    </dialog>
  );
}

/** Nel fascicolo dei Maniac: dieci modi per far venire i brividi a una persona. */
export function ScarePanel({ view, act, busy }: { view: PlayerView; act: Act; busy: boolean }) {
  const { me } = view;
  const now = useNow(view.now, view.game.pausedAt);
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState('');
  const [sent, setSent] = useState('');
  const [trial, setTrial] = useState<ScareId | null>(null);
  if (!me.canScare) return null;
  const wait = me.scareAt === null ? 0 : me.scareAt - now;
  const victims = view.players.filter((p) => p.alive && p.id !== me.id && !me.mates.some((m) => m.id === p.id));
  return (
    <Panel title="Spaventi" side={wait > 0 ? `Tra ${left(wait)}` : 'Pronti'}>
      <p>Stai braccando qualcuno? Riceve un avviso che sembra normale: quando lo apre, si spaventa. Non saprà chi è stato.</p>
      <p role="status">{sent && <b>{sent}</b>}</p>
      {!open ? <button type="button" className="btn btn-red" onClick={() => setOpen(true)}>Spaventa qualcuno</button> : (
        <>
          <label className="field">Chi vuoi spaventare<select value={target} onChange={(e) => setTarget(e.target.value)}><option value="">Scegli</option>{victims.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <ul className="scare-list">{SCARE_IDS.map((id) => (
            <li key={id}><b>{SCARES[id].name}</b><p>{SCARES[id].hint} L’avviso dice: “{SCARES[id].push[0]}”.</p><div className="buttons">
              <button type="button" className="mini" aria-label={`Prova ${SCARES[id].name}`} onClick={() => setTrial(id)}>Prova</button>
              <button type="button" className="mini is-red" aria-label={`Manda ${SCARES[id].name}`} disabled={busy || !target || wait > 0} onClick={async () => { if ((await act({ type: 'scare', target, kind: id })).ok) { setSent(`${SCARES[id].name}: consegnato.`); setOpen(false); } }}>Manda</button>
            </div></li>
          ))}</ul>
          <p>{wait > 0 ? `Potrai mandarne un altro tra ${left(wait)}.` : !target ? 'Prima scegli una persona.' : 'Dopo l’invio aspetti 10 minuti.'}</p>
          <button type="button" className="btn btn-quiet" onClick={() => setOpen(false)}>Chiudi gli Spaventi</button>
        </>
      )}
      {trial && <ScareScene kind={trial} name={victims.find((p) => p.id === target)?.name ?? me.name} onDone={() => setTrial(null)} />}
    </Panel>
  );
}
