import { Choose } from './Choose';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { DECK } from '../content/deck';
import { isStill } from './motion';
import { play } from './sound';

const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d={d} /></svg>;
const CHAPTERS = [...new Set(DECK.map((s) => s.chapter))];
/** Il tempo per leggere con calma una pagina, quando va da sola. */
const reading = (n: number) => 5000 + ((DECK[n].points ?? []).join(' ').split(' ').length || 14) * 330;

/** La presentazione per tutti: parte come un video e si può sfogliare, da mostrare su una TV o un computer. È tutta disegno vettoriale: più lo schermo è grande, più è nitida. */
export function Deck({ onClose }: { onClose: () => void }) {
  const [at, setAt] = useState(0);
  const [auto, setAuto] = useState(() => !isStill());
  const [full, setFull] = useState(false);
  const box = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const slide = DECK[at];
  const last = at === DECK.length - 1;
  const go = (n: number) => setAt(Math.max(0, Math.min(DECK.length - 1, n)));

  useLayoutEffect(() => {
    const d = box.current!;
    d.showModal();
    d.focus();
    const change = () => setFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', change);
    // Mentre si presenta lo schermo non si spegne.
    let lock: { release: () => Promise<void> } | undefined, gone = false;
    const wake = () => {
      const nav = navigator as { wakeLock?: { request: (kind: 'screen') => Promise<{ release: () => Promise<void> }> } };
      if (document.visibilityState === 'visible') nav.wakeLock?.request('screen').then((l) => (gone ? void l.release() : (lock = l)), () => {});
    };
    wake();
    document.addEventListener('visibilitychange', wake);
    return () => {
      gone = true;
      void lock?.release().catch(() => {});
      document.removeEventListener('visibilitychange', wake);
      document.removeEventListener('fullscreenchange', change);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      d.close();
    };
  }, []);
  // Il palco dei disegni misura 300: si ingrandisce quanto serve.
  useLayoutEffect(() => {
    const fit = () => stage.current?.style.setProperty('--fit', String(stage.current.clientWidth / 316));
    fit();
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [at]);
  useEffect(() => {
    box.current!.scrollTop = 0;
    return slide.sound && play(slide.sound);
  }, [at]);
  useEffect(() => {
    if (!auto) return;
    if (last) return setAuto(false);
    const timer = setTimeout(() => go(at + 1), reading(at));
    return () => clearTimeout(timer);
  }, [auto, at]);
  const screen = () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {});

  return (
    <dialog ref={box} tabIndex={-1} className={`deck${slide.light ? ' light' : ''}${/night|ink/.test(slide.field) ? ' is-night' : ''}`} style={{ ['--field' as string]: slide.field }} aria-label="Presentazione di Murder Maniac"
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onKeyDown={(e) => {
        const on = (e.target as Element).closest('button, select');
        if (e.key === 'ArrowRight' || e.key === 'PageDown' || (e.key === ' ' && !on)) { if (e.key !== 'ArrowRight' || !on?.matches('select')) { e.preventDefault(); go(at + 1); } }
        if ((e.key === 'ArrowLeft' && !on?.matches('select')) || e.key === 'PageUp') { e.preventDefault(); go(at - 1); }
        if (e.key === 'f' && !on?.matches('select')) screen();
      }}>
      <div className="deck-in">
        <div className="deck-page" key={at} onClick={() => !isStill() && !getSelection()?.toString() && go(at + 1)}>
          <div className={`deck-text${slide.wide ? ' is-wide' : ''}`} aria-live="polite">
            <p className="kicker">{slide.chapter}</p>
            <h2>{slide.title}</h2>
            {slide.points && <ul>{slide.points.map((p, i) => <li key={p} style={{ ['--n' as string]: i }}>{p}</li>)}</ul>}
            {slide.wide}
          </div>
          {slide.art && <div ref={stage} className="deck-art" aria-hidden="true"><div className="tale-set">{slide.art}</div></div>}
        </div>
        <footer className="deck-keys">
          <button type="button" className="round" aria-label="Chiudi la presentazione" onClick={onClose}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3.500" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
          <Choose bare label="Vai al capitolo" value={slide.chapter} options={CHAPTERS.map((c) => ({ id: c, name: c }))} onChange={(c) => go(DECK.findIndex((s) => s.chapter === c))} />
          <span className="deck-count">{at + 1} di {DECK.length}</span>
          <i className="deck-bar" aria-hidden="true"><i style={{ transform: `scaleX(${(at + 1) / DECK.length})` }} /></i>
          {document.fullscreenEnabled && <button type="button" className="round is-full" aria-label={full ? 'Esci da schermo intero' : 'Schermo intero'} onClick={screen}><Icon d={full ? 'M9 3v6H3V7h4V3zM15 3h2v4h4v2h-6zM3 15h6v6H7v-4H3zM15 15h6v2h-4v4h-2z' : 'M3 3h7v3H6v4H3zM14 3h7v7h-3V6h-4zM3 14h3v4h4v3H3zM18 14h3v7h-7v-3h4z'} /></button>}
          <button type="button" className="round" aria-label={auto ? 'Ferma lo scorrimento' : 'Vai avanti da sola'} onClick={() => setAuto(!auto)} disabled={last}><Icon d={auto ? 'M6 4h4v16H6zM14 4h4v16h-4z' : 'M7 4l13 8-13 8z'} /></button>
          <button type="button" className="round" aria-label="Pagina precedente" disabled={!at} onClick={() => go(at - 1)}><Icon d="M16 3 7 12l9 9 2-2-7-7 7-7z" /></button>
          <button type="button" className="round" aria-label="Pagina successiva" disabled={last} onClick={() => go(at + 1)}><Icon d="M8 3l9 9-9 9-2-2 7-7-7-7z" /></button>
        </footer>
      </div>
    </dialog>
  );
}
