import { useEffect, useId, useRef, useState } from 'react';

const two = (n: number) => String(n).padStart(2, '0');
const DAYS = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const stamp = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
const say = (d: Date, how: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('it', how).format(d);
/** "Oggi, 21:40": come lo direbbe una persona. */
export function told(value: string, now = Date.now()) {
  const [day, time] = value.split('T');
  const near = [['Oggi', 0], ['Ieri', 1]] as const;
  const at = new Date(now);
  const hit = near.find(([, back]) => stamp(new Date(at.getFullYear(), at.getMonth(), at.getDate() - back)) === day);
  return `${hit ? hit[0] : say(new Date(`${day}T12:00`), { weekday: 'short', day: 'numeric', month: 'long' })}, ${time}`;
}

function Dial({ label, value, top, step, onChange }: { label: string; value: number; top: number; step: number; onChange: (n: number) => void }) {
  const [typing, setTyping] = useState<string | null>(null);
  const turn = (by: 1 | -1) => {
    setTyping(null);
    // Al multiplo successivo: da 42 a 45, non a 47.
    const next = by > 0 ? Math.floor(value / step) * step + step : Math.ceil(value / step) * step - step;
    onChange((next + top) % top);
  };
  const arrow = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
  return (
    <div className="dial" role="group" aria-label={label}>
      <button type="button" aria-label={`${label}: avanti`} onClick={() => turn(1)}>{arrow('M5 15l7-7 7 7')}</button>
      <input inputMode="numeric" autoComplete="off" maxLength={2} aria-label={label} value={typing ?? two(value)}
        onFocus={(e) => e.target.select()} onBlur={() => setTyping(null)}
        onKeyDown={(e) => { if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); turn(e.key === 'ArrowUp' ? 1 : -1); } }}
        onChange={(e) => { const text = e.target.value.replace(/\D/g, ''); setTyping(text); if (text && Number(text) < top) onChange(Number(text)); }} />
      <button type="button" aria-label={`${label}: indietro`} onClick={() => turn(-1)}>{arrow('M5 9l7 7 7-7')}</button>
    </div>
  );
}

/** Data e ora scelte dentro il sito, uguali su ogni telefono. Con "clock" solo l'ora. Il valore è "2026-12-27T21:40" o "21:40", nell'ora del telefono. */
export function When({ label, value, onChange, clock, max, id }: { label: string; value: string; onChange: (value: string) => void; clock?: boolean; /** Niente oltre questo momento. */ max?: number; id?: string }) {
  const name = useId();
  const [open, setOpen] = useState(false);
  return (
    <div className="field when">
      <span id={name}>{label}</span>
      <button type="button" id={id} className="when-open" aria-haspopup="dialog" aria-describedby={name} onClick={() => setOpen(true)}>
        <span>{clock ? value : told(value, max)}</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={clock ? 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l4 2' : 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'} /></svg>
      </button>
      {open && <Chooser label={label} value={value} clock={clock} max={max} onPick={(v) => { onChange(v); setOpen(false); }} onClose={() => setOpen(false)} />}
    </div>
  );
}

function Chooser({ label, value, clock, max, onPick, onClose }: { label: string; value: string; clock?: boolean; max?: number; onPick: (value: string) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const start = clock ? ['', value] : value.split('T');
  const [day, setDay] = useState(start[0]);
  const [hour, setHour] = useState(Number(start[1].slice(0, 2)));
  const [minute, setMinute] = useState(Number(start[1].slice(3, 5)));
  const [month, setMonth] = useState(() => (clock ? '' : start[0].slice(0, 7)));
  useEffect(() => {
    box.current!.showModal();
    box.current!.focus();
  }, []);
  const time = `${two(hour)}:${two(minute)}`;
  const limit = max === undefined ? null : new Date(max);
  const today = limit ? stamp(limit) : '';
  const late = !clock && !!limit && new Date(`${day}T${time}`).getTime() > limit.getTime() + 60_000;
  const [year, m] = month.split('-').map(Number);
  const first = clock ? 0 : (new Date(year, m - 1, 1).getDay() + 6) % 7;
  const count = clock ? 0 : new Date(year, m, 0).getDate();
  const move = (by: number) => setMonth(stamp(new Date(year, m - 1 + by, 1)).slice(0, 7));
  const back = (min: number) => {
    const d = new Date(limit!.getTime() - min * 60_000);
    setDay(stamp(d));
    setMonth(stamp(d).slice(0, 7));
    setHour(d.getHours());
    setMinute(d.getMinutes());
  };
  const done = () => !late && onPick(clock ? time : `${day}T${time}`);
  return (
    <dialog ref={box} tabIndex={-1} className="chooser" aria-label={label} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); onClose(); }} onClick={(e) => e.target === box.current && onClose()}
      onKeyDown={(e) => { if (e.key === 'Enter' && (e.target as Element).tagName === 'INPUT') { e.preventDefault(); done(); } }}>
      <div className="chooser-in">
        <h2>{label}</h2>
        {limit && <div className="chooser-quick">{([['Adesso', 0], ['15 minuti fa', 15], ['Un’ora fa', 60]] as const).map(([text, min]) => <button key={min} type="button" onClick={() => back(min)}>{text}</button>)}</div>}
        {!clock && (
          <div className="month">
            <div className="month-head"><button type="button" aria-label="Mese prima" onClick={() => move(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg></button><b aria-live="polite">{say(new Date(year, m - 1, 1), { month: 'long', year: 'numeric' })}</b><button type="button" aria-label="Mese dopo" disabled={!!limit && month >= today.slice(0, 7)} onClick={() => move(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button></div>
            <div className="month-names" aria-hidden="true">{DAYS.map((d) => <span key={d}>{d}</span>)}</div>
            <div className="month-days">{Array.from({ length: count }, (_, i) => {
              const d = `${month}-${two(i + 1)}`;
              return <button key={d} type="button" style={i ? undefined : { gridColumnStart: first + 1 }} aria-label={say(new Date(`${d}T12:00`), { weekday: 'long', day: 'numeric', month: 'long' })} aria-pressed={d === day} className={d === today ? 'is-today' : undefined} disabled={!!limit && d > today} onClick={() => setDay(d)}>{i + 1}</button>;
            })}</div>
          </div>
        )}
        <div className="dials"><Dial label="Ore" value={hour} top={24} step={1} onChange={setHour} /><b aria-hidden="true">:</b><Dial label="Minuti" value={minute} top={60} step={5} onChange={setMinute} /></div>
        <p className="chooser-late" role="alert">{late && 'Quest’ora deve ancora arrivare.'}</p>
        <div className="chooser-keys"><button type="button" className="btn btn-quiet" onClick={onClose}>Annulla</button><button type="button" className="btn btn-red" disabled={late} onClick={done}>Va bene</button></div>
      </div>
    </dialog>
  );
}
