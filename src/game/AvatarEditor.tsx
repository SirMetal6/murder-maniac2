import { useState } from 'react';
import { AVATAR, PARTS, type Avatar as Look, type AvatarPart } from '../../supabase/functions/_shared/avatar.ts';
import { Avatar, COLORS, LABELS } from '../ui/Avatar';
import { Sheet } from './Sheet';
import type { Act } from './useGame';

export function AvatarEditor({ look: saved, act, busy, onClose }: { look: Look; act: Act; busy: boolean; onClose: () => void }) {
  const [look, setLook] = useState(saved);
  const [part, setPart] = useState<AvatarPart>('hat');
  const { title, names } = LABELS[part];
  const shuffle = () => setLook(Object.fromEntries(PARTS.map((k) => [k, Math.floor(Math.random() * AVATAR[k])])) as Look);
  return (
    <Sheet title="Il tuo avatar" onClose={onClose} foot={<><button type="button" className="btn btn-quiet" onClick={shuffle}>A caso</button><button type="button" className="btn btn-red" disabled={busy} onClick={async () => { if ((await act({ type: 'avatar', avatar: look })).ok) onClose(); }}>Salva</button></>}>
      <div className="mirror"><Avatar look={look} />
        <div className="parts" role="group" aria-label="Cosa cambiare">{PARTS.map((k) => <button key={k} type="button" className="chip" aria-pressed={k === part} onClick={(e) => { setPart(k); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' }); e.currentTarget.closest('dialog')!.scrollTop = 0; }}>{LABELS[k].title}</button>)}</div>
      </div>
      <p className="lead">Lo vedono tutti. Non dice niente del tuo ruolo.</p>
      <h3 className="sr">{title}</h3>
      <ul className="variants">{names.map((name, i) => (
        <li key={name}><button type="button" aria-pressed={look[part] === i} aria-label={`${title}: ${name}`} onClick={() => setLook({ ...look, [part]: i })}>
          {part === 'color' ? <span className="portrait" style={{ ['--field' as string]: COLORS[i][1] }} /> : <Avatar look={{ ...look, [part]: i }} />}<span aria-hidden="true">{name}</span>
        </button></li>
      ))}</ul>
    </Sheet>
  );
}
