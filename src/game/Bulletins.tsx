import { useState } from 'react';
import type { Reaction } from '../../supabase/functions/_shared/types.ts';
import type { PublicBulletin } from '../../supabase/functions/_shared/views.ts';
import { Panel, when } from './ui';

const REACTIONS: { id: Reaction; sign: string; label: string }[] = [{ id: 'shock', sign: '😱', label: 'Sotto shock' }, { id: 'liar', sign: '🤥', label: 'Qualcuno mente' }, { id: 'eyes', sign: '👀', label: 'Sto guardando' }];

export function Bulletins({ list, onReact, latest = 1 }: { list: PublicBulletin[]; latest?: number; /** Assente per chi può solo guardare. */ onReact?: (id: string, value: Reaction | null) => void }) {
  const [all, setAll] = useState(false);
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
            {(onReact || REACTIONS.some((r) => b.reactions[r.id])) && <div className="reactions" role="group" aria-label={`Reazioni a ${b.title}`}>{REACTIONS.filter((r) => onReact || b.reactions[r.id]).map((r) => <button key={r.id} type="button" aria-pressed={b.mine === r.id} aria-label={`${r.label}: ${b.reactions[r.id]}`} disabled={!onReact} onClick={() => onReact?.(b.id, b.mine === r.id ? null : r.id)}><span aria-hidden="true">{r.sign}</span>{b.reactions[r.id] > 0 && <b aria-hidden="true">{b.reactions[r.id]}</b>}</button>)}</div>}
          </li>
        ))}
      </ol>
      {list.length > latest && <button type="button" className="btn btn-quiet" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Mostra solo l’ultima' : `Tutte le notizie (${list.length})`}</button>}
    </section>
  );
}
