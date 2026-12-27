import { Fragment, useId, useRef, useState, type ReactNode } from 'react';
import type { Avatar as Look } from '../../supabase/functions/_shared/avatar.ts';
import { ROLES, type RoleId } from '../content/game';
import { Avatar } from './Avatar';
import { Figure } from './Figure';
import { Popup } from './Popup';

export type Option = { id: string; name: string; note?: string; art?: ReactNode; /** Titolo sopra la prima voce di ogni gruppo. */ group?: string };
/** I giocatori, ognuno con la sua faccia. */
export const faces = (list: { id: string; name: string; avatar?: Look; alive?: boolean }[]): Option[] => list.map((p) => ({ id: p.id, name: p.name, art: p.avatar && <Avatar look={p.avatar} dead={p.alive === false} /> }));
export const roleOptions = (ids: RoleId[]): Option[] => ROLES.filter((r) => ids.includes(r.id)).map((r) => ({ id: r.id, name: r.name, art: <span className="face" style={{ ['--field' as string]: `var(--role-${r.id})` }}><Figure id={r.id} /></span> }));
export const texts = (list: readonly (readonly [id: string, name: string])[]): Option[] => list.map(([id, name]) => ({ id, name }));

/** Una scelta fatta dentro il gioco, uguale su ogni telefono: mai l'elenco del dispositivo. */
export function Choose({ label, value, options, onChange, required, id, bare }: { label: string; value: string; options: Option[]; onChange: (id: string) => void; required?: boolean; id?: string; /** Il nome lo sente solo chi ascolta. */ bare?: boolean }) {
  const name = useId(), shown = useId();
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const now = options.find((o) => o.id === value);
  const pictures = options.some((o) => o.art);
  return (
    <div className="field when">
      <span id={name} className={bare ? 'sr' : undefined}>{label}</span>
      <div className="when-box">
        {/* Se manca, il modulo si ferma qui come per ogni altro campo. */}
        {required && !value && <input className="when-check" required value="" onChange={() => {}} onFocus={() => button.current!.focus()} tabIndex={-1} aria-hidden="true" />}
        <button ref={button} type="button" id={id} className={`when-open${now ? '' : ' is-empty'}`} aria-haspopup="dialog" aria-labelledby={`${name} ${shown}`} onClick={() => setOpen(true)}>
          {now?.art}<span id={shown}>{now?.name ?? 'Scegli'}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg>
        </button>
      </div>
      {open && (
        <Popup label={label} onClose={() => setOpen(false)}>
          {!options.length && <p>Non c’è nessuno da scegliere.</p>}
          <div className={`choice${pictures ? ' has-art' : ''}`}>
            {options.map((o, i) => (
              <Fragment key={o.id}>
                {o.group && o.group !== options[i - 1]?.group && <h3>{o.group}</h3>}
                <button type="button" aria-pressed={o.id === value} onClick={() => { onChange(o.id); setOpen(false); }}>{o.art}<b>{o.name}</b>{o.note && <small>{o.note}</small>}</button>
              </Fragment>
            ))}
          </div>
          <div className="chooser-keys"><button type="button" className="btn btn-quiet" onClick={() => setOpen(false)}>Annulla</button></div>
        </Popup>
      )}
    </div>
  );
}
