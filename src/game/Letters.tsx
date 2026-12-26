import { useEffect, useRef, useState } from 'react';
import type { Letter } from '../../supabase/functions/_shared/types.ts';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { SCENE_SOUND } from '../ui/scores';
import { play } from '../ui/sound';
import { photoSource } from './client';
import { Panel, when } from './ui';

export function Photo({ id }: { id: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let live = true;
    void photoSource(id).then((s) => live && setSrc(s), () => {});
    return () => void (live = false);
  }, [id]);
  return src ? <img className="photo-clue" src={src} alt="Foto mandata dal Mastermind" onError={() => setSrc('')} /> : null;
}

export function Letters({ view }: { view: PlayerView }) {
  const [all, setAll] = useState(false);
  const { letters } = view;
  if (!letters.length) return null;
  return (
    <Panel title="Dal Mastermind" side={letters.length > 1 ? String(letters.length) : undefined}>
      <ul className="letters">{(all ? letters : letters.slice(0, 1)).map((x) => <li key={x.id}><small>{when(x.at)}{x.to !== 'players' && ', solo per te'}</small><p>{x.text}</p>{x.photo && <Photo id={x.photo} />}</li>)}</ul>
      {letters.length > 1 && <button type="button" className="btn btn-quiet" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Mostra solo l’ultimo' : `Vedi tutti (${letters.length})`}</button>}
    </Panel>
  );
}

/** Una foto indizio si vede subito, in grande. */
export function LetterScene({ letter, onDone }: { letter: Letter; onDone: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    box.current!.showModal();
    box.current!.focus();
    return play(SCENE_SOUND.photo);
  }, []);
  return (
    <dialog ref={box} tabIndex={-1} className="clue-scene" aria-labelledby="clue-title" onCancel={(e) => { e.preventDefault(); onDone(); }}>
      <p className="kicker">{letter.to === 'players' ? 'Il Mastermind a tutti' : 'Il Mastermind, solo per te'}</p>
      <div className="polaroid"><Photo id={letter.photo!} /></div>
      <h2 id="clue-title">{letter.text}</h2>
      <button type="button" className="btn btn-ink" onClick={onDone}>Ho visto</button>
    </dialog>
  );
}
