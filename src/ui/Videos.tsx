import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { GAME_VIDEOS, lasts, MATCH_VIDEO, ROLE_VIDEOS, seconds, TUTORIAL, VIDEOS, type Pop, type Video } from '../content/videos';
import type { RoleId } from '../content/game';
import { Figure } from './Figure';
import { isStill } from './motion';
import { ROLE_SOUND, SCENE_SOUND } from './scores';
import { EFFECTS, play, type Draw, type Effect } from './sound';

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d={d} /></svg>;
const PLAY = 'M7 4l13 8-13 8z', PAUSE = 'M6 4h4v16H6zM14 4h4v16h-4z', AGAIN = 'M12 5V1L6 6.500 12 12V8a5 5 0 1 1-5 5H4a8 8 0 1 0 8-8z';

/** Una scena: disegno, frase, un cartellino e, se serve, un colore suo. */
export type Step = { text: string; art: ReactNode; field?: string; light?: boolean; sound?: Effect | Draw; pop?: Pop };
const CUTS = ['slash', 'iris', 'doors', 'stripes'];
const CUT = 340;
const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;

/** Un video a tutto schermo. Il tempo è uno solo e scorre di continuo: le scene, i tagli e i cartellini lo seguono, e trascinando la barra si va dove si vuole. Con le animazioni spente si va avanti a mano. */
export function Cinema({ id, title, steps, field, light, next, onClose }: { id: string; title: string; steps: Step[]; field?: string; light?: boolean; /** Il pulsante alla fine. */ next: { label: string; go: () => void }; onClose: () => void }) {
  const still = isStill();
  const [at, setAt] = useState(0);
  const [take, setTake] = useState(0);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const [bare, setBare] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLInputElement>(null);
  const told = useRef<HTMLSpanElement>(null);
  const time = useRef(0);
  /** Da che punto della scena si riparte dopo un salto. */
  const from = useRef(0);
  const last = at === steps.length - 1;
  const starts = steps.reduce<number[]>((list, s) => [...list, list[list.length - 1] + lasts(s)], [0]);
  const total = starts[steps.length];
  const sceneAt = (ms: number) => Math.min(steps.length - 1, starts.filter((x) => x <= ms).length - 1);

  const show = () => {
    box.current?.style.setProperty('--part', String(time.current / total));
    if (bar.current) {
      bar.current.value = String(Math.round(time.current / 1000));
      bar.current.setAttribute('aria-valuetext', `${clock(time.current)} di ${clock(total)}`);
    }
    if (told.current) told.current.textContent = clock(time.current);
  };
  const seek = (ms: number) => {
    time.current = Math.min(Math.max(0, ms), total - 1);
    const n = sceneAt(time.current);
    from.current = time.current - starts[n];
    setAt(n);
    setTake((x) => x + 1);
    setDone(false);
    show();
  };
  const go = (n: number) => { seek(starts[n]); setPaused(false); };

  // L'orologio del video.
  useEffect(() => {
    if (still || paused || done) return;
    let frame = 0, before = performance.now();
    const tick = (now: number) => {
      const old = sceneAt(time.current);
      time.current += Math.min(100, Math.max(0, now - before));
      before = now;
      if (time.current >= total) {
        time.current = total;
        show();
        return setDone(true);
      }
      const n = sceneAt(time.current);
      if (n !== old) {
        from.current = 0;
        setAt(n);
        setTake((x) => x + 1);
      }
      show();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [id, still, paused, done]);
  // Un altro video comincia da capo.
  useLayoutEffect(() => { seek(0); setPaused(false); setBare(false); }, [id]);
  // Dopo un salto anche i disegni si portano a quel punto.
  useLayoutEffect(() => {
    if (from.current > 0) screen.current?.getAnimations?.({ subtree: true }).forEach((a) => { a.currentTime = from.current; });
  }, [take]);
  // I comandi si fanno da parte mentre si guarda.
  useEffect(() => {
    if (still || paused || done || bare) return;
    const timer = setTimeout(() => setBare(true), 2800);
    return () => clearTimeout(timer);
  }, [still, paused, done, bare, take]);

  useLayoutEffect(() => {
    const d = box.current!;
    d.showModal();
    d.focus();
    return () => d.close();
  }, []);
  // Il palco misura 300: si ingrandisce quanto lo schermo permette.
  useLayoutEffect(() => {
    const fit = () => {
      const art = screen.current!.querySelector('.film-art')!;
      screen.current!.style.setProperty('--fit', String((art.clientWidth || 300) / 316));
    };
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, []);

  const step = steps[at];
  useEffect(() => {
    if (step.sound && from.current === 0) return play(step.sound);
  }, [take]);
  const pale = step.light ?? (step.field ? false : light);
  const words = step.text.split(' ');
  const over = done || (still && last);
  return (
    <dialog ref={box} tabIndex={-1} className={`video${pale ? ' light' : ''}${paused ? ' is-paused' : ''}${bare && !over ? ' is-bare' : ''}`} style={{ ['--field' as string]: step.field ?? field }} aria-label={`Video: ${title}`}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={(e) => {
        if ((e.target as Element).tagName === 'INPUT') return;
        if (e.key === 'ArrowRight' && !last) go(at + 1);
        if (e.key === 'ArrowLeft' && at) go(at - 1);
        if (e.key === ' ' && (e.target === box.current || e.target === screen.current) && !still && !done) { e.preventDefault(); setPaused(!paused); }
      }}>
      <div ref={screen} className="film-screen" tabIndex={0} role="group" aria-label="Scena" onClick={() => !over && setBare(!bare)}>
        <div className="film-back" aria-hidden="true"><i /><i /><i /></div>
        <div key={`${id}-${take}`} className={`film-scene cam-${at % 4}`} style={{ ['--long' as string]: `${lasts(step)}ms` }}>
          <div className="film-top">{step.pop && <p className={`film-pop${at % 2 ? ' is-right' : ''}`}><b>{step.pop[0]}</b><span>{step.pop[1]}</span></p>}</div>
          <div className="film-art" aria-hidden="true"><div className="film-cam"><div className="tale-set">{step.art}</div></div></div>
          <p className="video-text"><span className="sr" aria-live="polite">{step.text}</span><span aria-hidden="true">{words.map((w, i) => <span key={i} style={{ ['--n' as string]: i }}>{w} </span>)}</span></p>
          {!still && <>{at > 0 && <Cut kind={CUTS[(at - 1) % 4]} way="out" />}{!last && <Cut kind={CUTS[at % 4]} way="in" wait={lasts(step) - CUT} />}</>}
        </div>
      </div>
      <header className="film-head"><h2>{title}</h2><button type="button" className="round" aria-label="Chiudi il video" onClick={onClose}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></header>
      <div className="film-bar">
        <div className="film-time"><span ref={told}>0:00</span><input ref={bar} type="range" min={0} max={Math.floor(total / 1000)} step={1} defaultValue={0} aria-label="Punto del video" onChange={(e) => seek(Number(e.target.value) * 1000)} /><span>{clock(total)}</span></div>
        <div className="video-keys">
          <button type="button" className="round" aria-label="Scena precedente" disabled={!at} onClick={() => go(at - 1)}><Icon d="M19 4 8 12l11 8zM4 4h3v16H4z" /></button>
          {over ? <button type="button" className="round is-big" aria-label="Rivedi il video" onClick={() => go(0)}><Icon d={AGAIN} /></button>
            : !still && <button type="button" className="round is-big" aria-label={paused ? 'Riprendi' : 'Pausa'} onClick={() => setPaused(!paused)}><Icon d={paused ? PLAY : PAUSE} /></button>}
          <button type="button" className="round" aria-label="Scena successiva" disabled={last} onClick={() => go(at + 1)}><Icon d="M5 4l11 8-11 8zM17 4h3v16h-3z" /></button>
        </div>
        {over && <button type="button" className="btn btn-cream film-next" onClick={() => { next.go(); go(0); }}>{next.label}</button>}
      </div>
      <i className="film-line" aria-hidden="true" />
    </dialog>
  );
}

/** Il taglio tra due scene: la prima si copre, la seconda si scopre. */
const Cut = ({ kind, way, wait = 0 }: { kind: string; way: 'in' | 'out'; wait?: number }) => (
  <div className={`cut is-${kind} goes-${way}`} style={{ ['--wait' as string]: `${wait}ms` }} aria-hidden="true">{Array.from({ length: kind === 'stripes' ? 5 : kind === 'doors' ? 2 : 1 }, (_, i) => <i key={i} style={{ ['--i' as string]: i }} />)}</div>
);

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

/** Il video da guardare per primo. */
export const TutorialPoster = ({ onPlay }: { onPlay: () => void }) => (
  <button type="button" className="film-poster tutorial-poster" onClick={onPlay}>
    <span className="film-frame" aria-hidden="true"><Figure id="spia" /><Figure id="maniac" /><Figure id="sceriffo" /><i><svg viewBox="0 0 24 24" width="38" height="38" fill="currentColor"><path d={PLAY} /></svg></i><em>{clock(VIDEOS[0].steps.reduce((n, x) => n + lasts(x), 0))}</em></span>
    <span className="film-title">Come si gioca</span><span className="film-note">Guarda il video</span>
  </button>
);

export function Videos() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <section className="videos wrap" aria-labelledby="i-video" data-quiet>
      <h2 id="i-video">Altri video</h2>
      <Row title="Nel dettaglio" list={GAME_VIDEOS.filter((v) => v.id !== TUTORIAL)} onOpen={setOpen} />
      <Row title="I ruoli" list={ROLE_VIDEOS} onOpen={setOpen} />
      <h3>Per finire</h3>
      <button type="button" className="video-last" style={{ ['--field' as string]: MATCH_VIDEO.field }} onClick={() => setOpen(MATCH_VIDEO.id)}>
        <span className="video-thumb" aria-hidden="true">{MATCH_VIDEO.thumb}<i><Icon d={PLAY} /></i></span><span><b>{MATCH_VIDEO.title}</b><small>Cinque amici, un Maniac: la simulazione dall’inizio alla fine. {Math.round(seconds(MATCH_VIDEO) / 60)} minuti</small></span>
      </button>
      {open && <VideoPlayer id={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
