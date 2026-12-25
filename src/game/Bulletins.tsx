import { useState } from 'react';
import { isEmoji } from '../../supabase/functions/_shared/engine.ts';
import type { Reaction } from '../../supabase/functions/_shared/types.ts';
import type { PublicBulletin } from '../../supabase/functions/_shared/views.ts';
import { Panel, when } from './ui';
import { Sheet } from './Sheet';

const REACTIONS: { id: Reaction; sign: string; label: string }[] = [{ id: 'shock', sign: '😱', label: 'Sotto shock' }, { id: 'liar', sign: '🤥', label: 'Qualcuno mente' }, { id: 'eyes', sign: '👀', label: 'Sto guardando' }];

const SIGNS = Object.fromEntries(REACTIONS.map((r) => [r.sign, r.id]));
const IDEAS = ['😂', '💀', '🔪', '🩸', '🕵️', '🤔', '😭', '🤡', '👻', '🙈', '🔥', '❤️', '👏', '🥶', '🤮', '😈', '🐀', '🫣'];

/** Qualche idea pronta e un campo per la tastiera del telefono. La prima emoji valida vale come scelta. */
function EmojiSheet({ onPick, onClose }: { onPick: (value: string) => void; onClose: () => void }) {
  const [wrong, setWrong] = useState(false);
  const pick = (sign: string) => onPick(SIGNS[sign] ?? sign);
  return (
    <Sheet title="La tua reazione" onClose={onClose}>
      <div className="emoji-grid">{IDEAS.map((x) => <button key={x} type="button" aria-label={`Reagisci con ${x}`} onClick={() => pick(x)}>{x}</button>)}</div>
      <label className="field">Oppure un’altra, dalla tastiera
        <input className="emoji-input" autoComplete="off" value="" aria-describedby="emoji-help" onChange={(e) => { const x = e.target.value.trim(); if (isEmoji(x)) pick(x); else setWrong(x !== ''); }} />
      </label>
      <p id="emoji-help" role="status">{wrong ? 'Serve una sola emoji, senza testo.' : 'Apri le emoji sulla tastiera e toccane una.'}</p>
    </Sheet>
  );
}

export function Bulletins({ list, onReact, latest = 1 }: { list: PublicBulletin[]; latest?: number; /** Assente per chi può solo guardare. */ onReact?: (id: string, value: Reaction | null) => void }) {
  const [all, setAll] = useState(false);
  const [picking, setPicking] = useState<string | null>(null);
  if (!list.length) return <Panel title="Ultime notizie"><p>Ancora nessuna notizia. Per ora.</p></Panel>;
  return (
    <section className="news-list" aria-label="Bollettini">
      <h2>Ultime notizie</h2>
      <ol>
        {(all ? list : list.slice(0, latest)).map((b) => (
          <li key={b.id} className={`paper is-${b.kind}`}>
            <time dateTime={new Date(b.at).toISOString()}>{when(b.at)}</time>
            <h3>{b.title}</h3>
            {b.text && <p>{b.text}</p>}
            {(b.weapon || b.time || b.place) && (
              <dl>
                {b.weapon && <div><dt>Arma</dt><dd>{b.weapon}</dd></div>}
                {b.time && <div><dt>Ora</dt><dd>{when(b.time)}</dd></div>}
                {b.place && <div><dt>Luogo</dt><dd>{b.place}</dd></div>}
              </dl>
            )}
            {b.victim?.words && <blockquote className="quote">{b.victim.words}</blockquote>}
            {b.polluted && <p className="flag">Prove occultate</p>}
            {b.curfew && <p className="flag">Delitto durante il coprifuoco</p>}
            {(onReact || Object.values(b.reactions).some(Boolean)) && (
              <div className="reactions" role="group" aria-label={`Reazioni a ${b.title}`}>
                {[...REACTIONS, ...Object.keys(b.reactions).filter((x) => !REACTIONS.some((r) => r.id === x)).map((x) => ({ id: x, sign: x, label: `Reazione ${x}` }))].filter((r) => onReact || b.reactions[r.id]).map((r) => (
                  <button key={r.id} type="button" aria-pressed={b.mine === r.id} aria-label={`${r.label}: ${b.reactions[r.id]}`} disabled={!onReact} onClick={() => onReact?.(b.id, b.mine === r.id ? null : r.id)}><span aria-hidden="true">{r.sign}</span>{b.reactions[r.id] > 0 && <b aria-hidden="true">{b.reactions[r.id]}</b>}</button>
                ))}
                {onReact && <button type="button" className="add-emoji" aria-label="Scegli un’altra emoji" onClick={() => setPicking(b.id)}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true"><path d="M12 4v16M4 12h16" /></svg></button>}
              </div>
            )}
          </li>
        ))}
      </ol>
      {list.length > latest && <button type="button" className="btn btn-quiet" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Mostra solo l’ultima' : `Tutte le notizie (${list.length})`}</button>}
      {picking && onReact && <EmojiSheet onClose={() => setPicking(null)} onPick={(value) => { onReact(picking, value); setPicking(null); }} />}
    </section>
  );
}
