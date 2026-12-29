import { useState } from 'react';
import { AVATAR, INK, INKS, PARTS, type Avatar as Look, type AvatarPart, type InkPart } from '../../supabase/functions/_shared/avatar.ts';
import { Avatar, COLORS, LABELS, PALETTES } from '../ui/Avatar';
import { COSTUMES } from '../ui/costumes';
import { Sheet } from './Sheet';
import type { Act } from './useGame';

/** Ogni scheda cambia una forma, una tinta o entrambe. */
const TABS: { title: string; part?: AvatarPart; ink?: InkPart }[] = [
  { title: 'Costumi' },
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

const same = (a: Look, b: Look) => [...PARTS, ...INKS].every((k) => (a[k] ?? 0) === (b[k] ?? 0));
type Choice = { name: string; label: string; set?: string; look: Look };
/** Le scelte divise per mondo; quelle di sempre stanno in cima, senza titolo. */
const Worlds = ({ list, look, onPick }: { list: Choice[]; look: Look; onPick: (look: Look) => void }) => [...new Set(list.map((x) => x.set))].map((set) => (
  <section key={set ?? ''} aria-label={set}>
    {set && <h4 className="world">{set}</h4>}
    <ul className="variants">{list.filter((x) => x.set === set).map((x) => (
      <li key={x.name}><button type="button" aria-pressed={same(look, x.look)} aria-label={x.label} onClick={() => onPick(x.look)}><Avatar look={x.look} /><span aria-hidden="true">{x.name}</span></button></li>
    ))}</ul>
  </section>
));

export function AvatarEditor({ look: saved, act, busy, onClose }: { look: Look; act: Act; busy: boolean; onClose: () => void }) {
  const [look, setLook] = useState(saved);
  const [tab, setTab] = useState(1);
  const { title, part, ink } = TABS[tab];
  const changed = !same(look, saved);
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
      {tab === 0 && <Worlds list={COSTUMES.map((c) => ({ ...c, label: `Costume: ${c.name}` }))} look={look} onPick={setLook} />}
      {part && part !== 'color' && <Worlds list={LABELS[part].names.map((name, i) => ({ name, set: LABELS[part].sets?.[i], label: `${title}: ${name}`, look: { ...look, [part]: i } }))} look={look} onPick={setLook} />}
    </Sheet>
  );
}
