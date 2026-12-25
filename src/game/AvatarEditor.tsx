import { useState } from 'react';
import { AVATAR, INK, INKS, PARTS, type Avatar as Look, type AvatarPart, type InkPart } from '../../supabase/functions/_shared/avatar.ts';
import { Avatar, COLORS, LABELS, PALETTES } from '../ui/Avatar';
import { Sheet } from './Sheet';
import type { Act } from './useGame';

/** Ogni scheda cambia una forma, una tinta o entrambe. */
const TABS: { title: string; part?: AvatarPart; ink?: InkPart }[] = [
  { title: 'Cappello', part: 'hat', ink: 'hatInk' },
  { title: 'Capelli', part: 'hair', ink: 'hairInk' },
  { title: 'Viso', ink: 'face' },
  { title: 'Occhi', part: 'eyes' },
  { title: 'Bocca', part: 'mouth' },
  { title: 'Vestiti', part: 'wear', ink: 'wearInk' },
  { title: 'Sfondo', part: 'color' },
];
const any = (n: number) => Math.floor(Math.random() * n);

function Swatches({ title, colors, value, onPick }: { title: string; colors: readonly (readonly [string, string])[]; value: number; onPick: (i: number) => void }) {
  return (
    <div className="swatches" role="group" aria-label={title}>
      <p aria-hidden="true"><b>{title}</b> {colors[value]?.[0]}</p>
      <div>{colors.map(([name, color], i) => <button key={name} type="button" aria-pressed={value === i} aria-label={name} style={{ ['--dye' as string]: color || 'var(--backdrop)' }} onClick={() => onPick(i)} />)}</div>
    </div>
  );
}

export function AvatarEditor({ look: saved, act, busy, onClose }: { look: Look; act: Act; busy: boolean; onClose: () => void }) {
  const [look, setLook] = useState(saved);
  const [tab, setTab] = useState(0);
  const { title, part, ink } = TABS[tab];
  const changed = [...PARTS, ...INKS].some((k) => (look[k] ?? 0) !== (saved[k] ?? 0));
  const shuffle = () => setLook(Object.fromEntries([...PARTS.map((k) => [k, any(AVATAR[k])]), ...INKS.map((k) => [k, any(INK[k])])]) as Look);
  return (
    <Sheet title="Il tuo avatar" onClose={onClose} foot={<><button type="button" className="btn btn-quiet" onClick={shuffle}>A caso</button><button type="button" className="btn btn-red" disabled={busy} onClick={async () => { if ((await act({ type: 'avatar', avatar: look })).ok) onClose(); }}>Salva</button></>}>
      <div className="mirror">
        <Avatar look={look} />
        {changed && <button type="button" className="mini undo-look" onClick={() => setLook(saved)}>Com’era</button>}
        <div className="parts" role="group" aria-label="Cosa cambiare">{TABS.map((t, i) => <button key={t.title} type="button" className="chip" aria-pressed={i === tab} onClick={(e) => { setTab(i); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center' }); e.currentTarget.closest('dialog')!.scrollTop = 0; }}>{t.title}</button>)}</div>
      </div>
      <p className="lead">Lo vedono tutti, anche in classifica. Non dice niente del tuo ruolo.</p>
      <h3 className="sr">{title}</h3>
      <div style={{ ['--backdrop' as string]: COLORS[look.color]?.[1] }}>
        {ink && <Swatches title={ink === 'face' ? 'Colore del viso' : 'Colore'} colors={PALETTES[ink]} value={look[ink] ?? 0} onPick={(i) => setLook({ ...look, [ink]: i })} />}
        {part === 'color' && <Swatches title="Colore dello sfondo" colors={COLORS} value={look.color} onPick={(i) => setLook({ ...look, color: i })} />}
      </div>
      {part && part !== 'color' && <ul className="variants">{LABELS[part].names.map((name, i) => (
        <li key={name}><button type="button" aria-pressed={look[part] === i} aria-label={`${title}: ${name}`} onClick={() => setLook({ ...look, [part]: i })}>
          <Avatar look={{ ...look, [part]: i }} /><span aria-hidden="true">{name}</span>
        </button></li>
      ))}</ul>}
    </Sheet>
  );
}
