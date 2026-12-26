import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { GAME_VIDEOS, lasts, MATCH_VIDEO, ROLE_VIDEOS, seconds, VIDEOS, type Video } from '../content/videos';
import type { RoleId } from '../content/game';
import { isStill } from './motion';
import { ROLE_SOUND, SCENE_SOUND } from './scores';
import { EFFECTS, play, type Draw, type Effect } from './sound';

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d={d} /></svg>;
const PLAY = 'M7 4l13 8-13 8z', PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z', AGAIN = 'M12 5V1L6 6.500 12 12V8a5 5 0 1 1-5 5H4a8 8 0 1 0 8-8z';

/** Una scena: disegno, frase e, se serve, un colore suo. */
export type Step = { text: string; art: ReactNode; field?: string; light?: boolean; sound?: Effect | Draw };

/** Un video a tutto schermo. Il tempo lo tiene la barra in alto: se si ferma lei, si ferma tutto. Con le animazioni spente si va avanti a mano. */
export function Cinema({ id, title, steps, field, light, next, onClose }: { id: string; title: string; steps: Step[]; field?: string; light?: boolean; /** Il pulsante in fondo. */ next: { label: string; go: () => void }; onClose: () => void }) {
  const [at, setAt] = useState(0);
  const [take, setTake] = useState(0);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const still = isStill();
  const last = at === steps.length - 1;
  const go = (n: number) => { setAt(n); setTake(take + 1); setDone(false); setPaused(false); };

  useLayoutEffect(() => {
    const d = box.current!;
    d.showModal();
    d.focus();
    return () => d.close();
  }, []);
  // Il palco misura 300: si ingrandisce quanto lo schermo permette.
  useLayoutEffect(() => {
    const fit = () => screen.current!.style.setProperty('--fit', String((screen.current!.clientWidth || 300) / 316));
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);

  const step = steps[at];
  useEffect(() => {
    if (step.sound) return play(step.sound);
  }, [take]);
  const pale = step.light ?? (step.field ? false : light);
  return (
    <dialog ref={box} tabIndex={-1} className={`video${pale ? ' light' : ''}${paused ? ' is-paused' : ''}`} style={{ ['--field' as string]: step.field ?? field }} aria-label={`Video: ${title}`}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight' && !last) go(at + 1); if (e.key === 'ArrowLeft' && at) go(at - 1); }}>
      <div className="video-in">
        <div className="video-time" aria-hidden="true">{steps.map((s, i) => <span key={i} className={i < at || done || (still && i === at) ? 'is-done' : ''}>{i === at && !done && <i key={take} style={{ animationDuration: `${lasts(s)}ms` }} onAnimationEnd={() => (last ? setDone(true) : go(at + 1))} />}</span>)}</div>
        <header><h2>{title}</h2><button type="button" className="round" aria-label="Chiudi il video" onClick={onClose}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></header>
        <div ref={screen} className="video-art" aria-hidden="true"><div key={`${id}-${take}`} className="tale-set">{step.art}</div></div>
        <p className="video-text" aria-live="polite">{step.text}</p>
        <div className="video-keys">
          <button type="button" className="round" aria-label="Scena precedente" disabled={!at} onClick={() => go(at - 1)}><Icon d="M19 4 8 12l11 8zM4 4h3v16H4z" /></button>
          {(done || (still && last)) ? <button type="button" className="round is-big" aria-label="Rivedi il video" onClick={() => go(0)}><Icon d={AGAIN} /></button>
            : !still && <button type="button" className="round is-big" aria-label={paused ? 'Riprendi' : 'Pausa'} onClick={() => setPaused(!paused)}><Icon d={paused ? PLAY : PAUSE} /></button>}
          <button type="button" className="round" aria-label="Scena successiva" disabled={last} onClick={() => go(at + 1)}><Icon d="M5 4l11 8-11 8zM17 4h3v16h-3z" /></button>
        </div>
        <button type="button" className="btn btn-ink" onClick={() => { next.go(); go(0); }}>{next.label}</button>
      </div>
    </dialog>
  );
}

/** Ogni video comincia con il suo suono; quelli dei ruoli con il motivo del ruolo. */
const OPENING: Record<string, Draw> = { gioco: EFFECTS.knock, delitto: EFFECTS.thunder, armi: EFFECTS.glass, indagini: SCENE_SOUND.photo, tribunale: EFFECTS.gavel, intelligence: EFFECTS.signal, fantasma: SCENE_SOUND.bell, partita: SCENE_SOUND.stab, trucchi: EFFECTS.zap, punti: EFFECTS.fanfare };

export function VideoPlayer({ id, onChange, onClose }: { id: string; onChange: (id: string) => void; onClose: () => void }) {
  const video = VIDEOS.find((v) => v.id === id)!;
  const steps = video.steps.map((x, i) => (i ? x : { ...x, sound: OPENING[id] ?? ROLE_SOUND[id as RoleId] }));
  const next = VIDEOS[(VIDEOS.indexOf(video) + 1) % VIDEOS.length];
  return <Cinema id={id} title={video.title} steps={steps} field={video.field} light={video.light} next={{ label: `Prossimo: ${next.title}`, go: () => onChange(next.id) }} onClose={onClose} />;
}

const Row = ({ title, list, onOpen }: { title: string; list: Video[]; onOpen: (id: string) => void }) => (
  <>
    <h3>{title}</h3>
    <ul className="video-row" tabIndex={0} aria-label={title}>{list.map((v) => (
      <li key={v.id}><button type="button" className={v.light ? 'light' : undefined} style={{ ['--field' as string]: v.field }} onClick={() => onOpen(v.id)}>
        <span className="video-thumb" aria-hidden="true">{v.thumb}<i><Icon d={PLAY} /></i></span><b>{v.title}</b><small>{seconds(v)} secondi</small>
      </button></li>
    ))}</ul>
  </>
);

export function Videos() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="videos wrap" aria-labelledby="i-video" data-quiet>
      <h2 id="i-video">I video</h2>
      <Row title="Come funziona" list={GAME_VIDEOS} onOpen={setOpen} />
      <Row title="I ruoli" list={ROLE_VIDEOS} onOpen={setOpen} />
      <h3>Per finire</h3>
      <button type="button" className="video-last" style={{ ['--field' as string]: MATCH_VIDEO.field }} onClick={() => setOpen(MATCH_VIDEO.id)}>
        <span className="video-thumb" aria-hidden="true">{MATCH_VIDEO.thumb}<i><Icon d={PLAY} /></i></span><span><b>{MATCH_VIDEO.title}</b><small>Cinque amici, un Maniac: la simulazione dall’inizio alla fine. {Math.round(seconds(MATCH_VIDEO) / 60)} minuti</small></span>
      </button>
      {open && <VideoPlayer id={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
