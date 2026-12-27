import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { RoleId } from '../content/game';
import { Figure } from '../ui/Figure';

/** Ora del server, aggiornata ogni secondo. */
export function useNow(serverNow: number, frozenAt: number | null = null) {
  const base = useRef(serverNow - Date.now());
  useEffect(() => {
    base.current = serverNow - Date.now();
  }, [serverNow]);
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);
  return frozenAt ?? Date.now() + base.current;
}

export function left(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const [d, h, m] = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60];
  const two = (n: number) => String(n).padStart(2, '0');
  return d > 0 ? `${d}g ${two(h)}h ${two(m)}m` : `${two(h)}:${two(m)}:${two(s % 60)}`;
}

/** Valore per un campo data e ora, nell'ora del telefono. */
export const local = (at: number) => new Date(at - new Date(at).getTimezoneOffset() * 60_000).toISOString().slice(0, 16);

export const when = (at: number) => {
  const sameDay = new Date(at).toDateString() === new Date().toDateString();
  return new Intl.DateTimeFormat('it', sameDay ? { timeStyle: 'short' } : { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(at);
};

type PanelProps = { title: string; side?: ReactNode; children: ReactNode; tone?: 'red' | 'cream'; role?: RoleId; /** Blocco apribile: dice se parte aperto. */ fold?: 'open' | 'closed'; className?: string };
export function Panel({ title, side, children, tone, role, fold, className }: PanelProps) {
  const looks = `panel${tone ? ` ${tone}` : ''}${role ? ' bright' : ''}${className ? ` ${className}` : ''}`;
  const [open, setOpen] = useState(fold === 'open');
  if (fold) return (
    <section className={`${looks} folds${open ? ' is-open' : ''}`} style={role && { ['--field' as string]: `var(--role-${role})` }}>
      <h2><button type="button" className="fold" aria-expanded={open} onClick={() => setOpen(!open)}><span>{title}</span>{side && <span className="side">{side}</span>}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" /></svg></button></h2>
      <div className="fold-body" hidden={!open}>{children}</div>
    </section>
  );
  return (
    <section className={looks} style={role && { ['--field' as string]: `var(--role-${role})` }}>
      <header><h2>{title}</h2>{side && <span className="side">{side}</span>}</header>
      {children}
    </section>
  );
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div className="meter" role="img" aria-label={`${label}: ${value} su ${max}`}>
      {Array.from({ length: Math.min(max, 24) }, (_, i) => <i key={i} className={i < value ? 'on' : undefined} />)}
      <span>{value} su {max}</span>
    </div>
  );
}

export const Face = ({ role, dead }: { role: RoleId; dead?: boolean }) => (
  <span className="face" style={{ ['--field' as string]: `var(--role-${role})` }}><Figure id={role} dead={dead} /></span>
);

export const icons = {
  game: 'M12 3 2 11h3v9h5v-6h4v6h5v-9h3z',
  me: 'M12 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10M3 21q0-7 9-7t9 7z',
  role: 'M5 3h9l5 5v13H5zM8 12h8v2H8zm0 4h6v2H8z',
  court: 'm14 3 7 7-2 2-7-7zM9 8l7 7-2 2-7-7zM10 12l2 2-8 8-2-2zM13 20h9v2h-9z',
  notes: 'M4 3h16v18H4zM8 7h8v2H8zm0 4h8v2H8zm0 4h5v2H8z',
  chat: 'M3 3h18v13H11l-6 5v-5H3zM7 8h10v2H7zm0 3h7v2H7z',
  people: 'M8 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M1 20c0-4 3-6 7-6s7 2 7 6zM17 6a3 3 0 1 0 0 6 3 3 0 0 0 0-6M17 14q6 0 6 6h-6q0-4-3-5.500z',
  knife: 'M19 2q3 8-6 14l-3-3zM9 12l3 3-1 1-3-3zM7 14l3 3-5 5-3-3z',
  mail: 'M2 5h20v2l-10 6L2 7zM2 9.500l10 6 10-6V19H2z',
  gear: 'M10 2h4l.6 3 2.400 1 2.600-1.700 2.700 2.700L20.700 9.600l1 2.400-1 2.400 1.600 2.600-2.700 2.700L17 18l-2.400 1-.6 3h-4l-.6-3L7 18l-2.600 1.700L1.700 17l1.600-2.600-1-2.400 1-2.400L1.700 7l2.700-2.700L7 6l2.400-1zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7',
};
/** Da che parte entra la pagina nuova: da destra andando avanti nella barra, da sinistra tornando indietro, da sotto se è una pagina dentro un'altra. */
export function useSlide(place: number, deep = false) {
  const seen = useRef({ place, deep, slide: '' });
  if (seen.current.place !== place || seen.current.deep !== deep) seen.current = { place, deep, slide: seen.current.deep !== deep ? (deep ? ' goes-in' : ' goes-out') : place > seen.current.place ? ' goes-next' : ' goes-back' };
  return seen.current.slide;
}
export type IconName = keyof typeof icons;

export function Tabs<T extends string>({ items, value, onChange }: { items: { id: T; label: string; icon: IconName; alert?: boolean }[]; value: T; onChange: (id: T) => void }) {
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    nav.current?.querySelector('[aria-current]')?.scrollIntoView?.({ inline: 'center', block: 'nearest' });
  }, [value]);
  // La pillola rossa scivola sotto la voce scelta.
  useLayoutEffect(() => {
    const place = () => {
      const on = nav.current?.querySelector<HTMLElement>('[aria-current]');
      if (on) for (const [k, v] of Object.entries({ x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight })) nav.current!.style.setProperty(`--${k}`, `${v}px`);
    };
    place();
    if (!('ResizeObserver' in window)) return;
    const watch = new ResizeObserver(place);
    watch.observe(nav.current!);
    for (const el of nav.current!.querySelectorAll('button')) watch.observe(el);
    return () => watch.disconnect();
  }, [value]);
  return (
    <nav ref={nav} className="tabs" aria-label="Sezioni">
      <span className="tab-pill" aria-hidden="true" />
      {items.map((x) => (
        <button key={x.id} type="button" aria-current={x.id === value ? 'page' : undefined} onClick={() => onChange(x.id)}>
          <svg viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" aria-hidden="true"><path d={icons[x.icon]} /></svg>
          <span>{x.label}</span>
          {x.alert && <><i aria-hidden="true" /><span className="sr">, c’è qualcosa da fare</span></>}
        </button>
      ))}
    </nav>
  );
}

export type Question = { title: string; text: string; yes: string; match?: string };

/** Conferma prima delle azioni che non si annullano. */
export function useConfirm() {
  const [question, setQuestion] = useState<Question | null>(null);
  const [typed, setTyped] = useState('');
  const answer = useRef<(ok: boolean) => void>(() => {});
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!question || box.current!.open) return;
    box.current!.showModal();
    // Niente contorno acceso sul pulsante che conferma.
    box.current!.focus();
  }, [question]);
  const close = (ok: boolean) => {
    answer.current(ok);
    answer.current = () => {};
    box.current?.close();
    setQuestion(null);
  };
  const ask = (q: Question) =>
    new Promise<boolean>((resolve) => {
      answer.current = resolve;
      setTyped('');
      setQuestion(q);
    });
  const match = question?.match;
  const dialog = question && (
    <dialog ref={box} tabIndex={-1} className="ask" aria-labelledby="ask-title" onCancel={(e) => { e.preventDefault(); close(false); }}>
      <h2 id="ask-title">{question.title}</h2>
      <p>{question.text}</p>
      {match && (
        <label className="field">Scrivi “{match}” per confermare
          <input value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
        </label>
      )}
      <button type="button" className="btn btn-red" disabled={!!match && typed.trim().toLowerCase() !== match.toLowerCase()} onClick={() => close(true)}>{question.yes}</button>
      <button type="button" className="btn btn-quiet" onClick={() => close(false)}>Annulla</button>
    </dialog>
  );
  return { ask, dialog };
}
export type Ask = (q: Question) => Promise<boolean>;

export const Switch = ({ label, hint, on, onChange, disabled }: { label: string; hint?: string; on: boolean; onChange: (on: boolean) => void; disabled?: boolean }) => (
  <button type="button" role="switch" aria-checked={on} className="switch" disabled={disabled} onClick={() => onChange(!on)}>
    <span><b>{label}</b>{hint && <small>{hint}</small>}</span><i aria-hidden="true" />
  </button>
);

/** Riga da toccare: un disegno, un titolo e a che punto siamo. */
export const Row = ({ title, text, field, art, onClick, href, fresh }: { title: string; text?: string; field?: string; art: ReactNode; onClick?: () => void; href?: string; fresh?: boolean }) => {
  const inside = <><span className="row-art" style={{ ['--field' as string]: field }} aria-hidden="true">{art}</span><span className="row-text"><b>{title}</b>{text && <small>{text}</small>}</span><svg className="row-go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></>;
  const looks = `row contact${fresh ? ' fresh' : ''}`;
  return <li>{href ? <a className={looks} href={href}>{inside}</a> : <button type="button" className={looks} onClick={onClick}>{inside}</button>}</li>;
};

/** Riquadro colorato, come le azioni sulla pagina di una persona. */
export const Tile = ({ title, text, field, art, onClick, light }: { title: string; text?: string; field: string; art: ReactNode; onClick: () => void; light?: boolean }) => (
  <button type="button" className={`tile contact${light ? ' light' : ''}`} style={{ ['--field' as string]: field }} onClick={onClick}><span className="tile-art" aria-hidden="true">{art}</span><b>{title}</b>{text && <small>{text}</small>}</button>
);
