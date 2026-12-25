import { Fragment, type ReactNode } from 'react';
import type { RoleId } from '../content/game';
import { Figure } from './Figure';
import { PowerArt, type PowerId } from './PowerArt';
import { ClockArt, WEAPON_ART } from './Props';
import { Gavel } from './Scenes';
import { at, Bars, Say, Stamp, Tag, Who, type Name } from './StoryArt';

// Le scene dei video: stesso palco di 300 per 300 della presentazione, ma con persone qualunque.
const PEOPLE: Name[] = ['Ada', 'Dino', 'Elsa'];

/** Il ruolo si presenta. */
export const Hero = ({ id, tag }: { id: RoleId; tag: string }) => (
  <><div className="hero-figure fx-rise" style={at(62, 8, 176, 0.1)}><Figure id={id} /></div><Tag x={20} y={250} w={260} d={1}>{tag}</Tag></>
);

/** Un oggetto grande e un'etichetta. */
export const Prop = ({ id, tag, stamp }: { id: PowerId; tag: string; stamp?: string }) => (
  <><div className="tool fx-pop" style={at(75, 30, 150, 0.2)}><PowerArt id={id} /></div>{stamp && <Stamp x={150} y={130} w={130} d={1.8}>{stamp}</Stamp>}<Tag x={20} y={236} w={260} d={1} tone="is-ink">{tag}</Tag></>
);

/** Si sceglie una persona, o due, fra tre. */
export const Pick = ({ id, tag, two, dead }: { id?: PowerId; tag: string; two?: boolean; dead?: boolean }) => (
  <>
    {id ? <div className="tool fx-pop" style={at(103, 8, 94, 0.1)}><PowerArt id={id} /></div> : <Who n="Bruno" label="Tu" x={104} y={4} w={92} />}
    {PEOPLE.map((n, i) => <Who key={n} n={n} bare x={12 + i * 98} y={128} w={80} d={0.4 + i * 0.2} dead={dead && i === 1} />)}
    <i className="ring fx-stamp" style={{ ...at(102, 120, 96, 1.6), height: 96 }} />
    {two && <i className="ring fx-stamp" style={{ ...at(200, 120, 96, 2), height: 96 }} />}
    <Tag x={20} y={238} w={260} d={2.4} tone="is-ink">{tag}</Tag>
  </>
);

/** Quanto dura, o quanto si aspetta. */
export const Clock = ({ big, tag }: { big: string; tag: string }) => (
  <><div className="wait-clock is-now fx-pop" style={at(75, 6, 150, 0.1)}><ClockArt /></div><p className="big fx-pop" style={at(0, 162, 300, 1.2)}>{big}</p><Tag x={20} y={238} w={260} d={1.8} tone="is-ink">{tag}</Tag></>
);

/** Due finali possibili. */
export const Two = ({ a, b }: { a: [string, string]; b: [string, string] }) => (
  <>
    <Who n="Bruno" label={a[0]} x={12} y={40} w={124} d={0.1} /><Who n="Dino" label={b[0]} x={164} y={40} w={124} d={0.3} />
    <Tag x={4} y={204} w={140} d={1.3} tone="is-ink">{a[1]}</Tag><Tag x={156} y={204} w={140} d={2.3}>{b[1]}</Tag>
  </>
);

/** Quello che si legge sul telefono. */
export const Phone = ({ title, rows }: { title: string; rows: [string, string][] }) => (
  <div className="phone fx-ring" style={at(32, 16, 236, 0.4)}>
    <i /><p className="fx-up" style={at(0, 0, 0, 0.6)}><b>{title}</b></p>
    {rows.map(([k, x], i) => <p key={k} className="fx-up" style={at(0, 0, 0, 1.3 + i * 0.6)}>{k} <b>{x}</b></p>)}
  </div>
);

/** Due o tre battute, una dopo l'altra. */
export const Talk = ({ lines, stamp }: { lines: [Name | 'Tu', string][]; stamp?: string }) => (
  <>
    {lines.map(([n, text], i) => {
      const right = i % 2 === 1, y = 14 + i * 96, d = 0.2 + i * 1.3;
      return <Fragment key={text}><Who n={n === 'Tu' ? 'Bruno' : n} label={n === 'Mastermind' ? undefined : n} bare={n !== 'Tu'} x={right ? 226 : 6} y={y} w={68} d={d} /><Say x={right ? 20 : 84} y={y + 8} w={194} d={d + 0.3} to={right ? 'right' : 'left'}>{text}</Say></Fragment>;
    })}
    {stamp && <Stamp x={60} y={lines.length > 2 ? 160 : 212} w={180} d={0.8 + lines.length * 1.3}>{stamp}</Stamp>}
  </>
);

/** I voti di una seduta. */
export const Votes = ({ a, b, tag, cage }: { a: string; b: string; tag?: string; cage?: boolean }) => (
  <>
    <Who n="Bruno" bare x={34} y={10} w={96} /><Who n="Dino" bare x={170} y={10} w={96} d={0.2} />
    <Tag x={24} y={134} w={116} d={0.9}>{a}</Tag><Tag x={160} y={134} w={116} d={1.4}>{b}</Tag>
    <div className="hammer fx-hit" style={at(108, 164, 84, 2)}><Gavel /></div>
    {cage && <Bars x={24} y={4} w={116} d={2.6} />}
    {tag && <Tag x={20} y={246} w={260} d={2.8} tone="is-ink">{tag}</Tag>}
  </>
);

/** L'agguato: due soli, e nessuno intorno. */
export const Ambush = ({ say, stamp, weapon }: { say: string; stamp?: string; weapon?: 0 | 1 | 2 }) => (
  <>
    <div className="floor" style={at(0, 246, 300)} />
    <Who n="Carla" label="Vittima" x={24} y={132} w={104} fx="still" /><Who n="Bruno" label="Maniac" x={164} y={132} w={104} d={0.8} fx="sneak" />
    {weapon !== undefined && <div className="tool fx-stamp" style={at(122, 128, 50, 1.7)}>{WEAPON_ART[weapon]}</div>}
    <Say x={110} y={50} w={176} d={2} to="right">{say}</Say>
    {stamp && <Stamp x={30} y={92} w={150} d={3}>{stamp}</Stamp>}
  </>
);

/** Tanti insieme, con un segno sopra ciascuno. */
export const Crowd = ({ marks, tag }: { marks: string[]; tag: string }) => (
  <>
    {(['Ada', 'Bruno', 'Carla', 'Dino', 'Elsa'] as Name[]).map((n, i) => (
      <Who key={n} n={n} bare x={[14, 108, 202, 60, 156][i]} y={i < 3 ? 22 : 124} w={84} d={0.2 + i * 0.25}>{marks[i] && <i className={`quiz fx-pop${marks[i] === '?' ? '' : ' is-yes'}`} style={at(50, -8, 36, 1.4 + i * 0.3)}>{marks[i]}</i>}</Who>
    ))}
    <Tag x={20} y={238} w={260} d={2.8} tone="is-ink">{tag}</Tag>
  </>
);

/** La vittoria, con i coriandoli. */
export const Win = ({ id, tag }: { id: RoleId; tag: ReactNode }) => (
  <>
    <div className="hero-figure fx-rise" style={at(72, 30, 156, 0.1)}><Figure id={id} /></div>
    {Array.from({ length: 16 }, (_, i) => <i key={i} className="bit fx-fall" style={at(6 + ((i * 83) % 284), (i * 47) % 190, 10, 0.7 + (i % 5) * 0.14)} />)}
    <Tag x={20} y={250} w={260} d={1.4}>{tag}</Tag>
  </>
);
