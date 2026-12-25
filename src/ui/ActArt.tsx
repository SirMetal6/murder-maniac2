import type { ReactNode } from 'react';
import type { Avatar as Look } from '../../supabase/functions/_shared/avatar.ts';
import type { RoleId } from '../content/game';
import { Avatar } from './Avatar';
import { Figure } from './Figure';
import { Chalk } from './Scenes';

// Le scene dei poteri. Senza animazioni ogni disegno mostra già la fine della sua scena.
const n = (i: number) => ({ ['--i' as string]: i });
const Svg = ({ name, box = '0 0 300 300', children }: { name: string; box?: string; children: ReactNode }) => <svg viewBox={box} className={`act-art act-${name}`} aria-hidden="true">{children}</svg>;
const Stamp = ({ children }: { children: ReactNode }) => <b className="act-stamp">{children}</b>;

/** La tenaglia trancia il cavo e la lampadina muore. */
export const Cut = () => (
  <Svg name="cut">
    <g className="lamp"><path className="glass" d="M150 4A40 40 0 0 1 172 78Q168 83 168 92H132Q132 83 128 78A40 40 0 0 1 150 4Z" /><path className="i" d="M133 97H167V106H133ZM139 111H161V120H139Z" /></g>
    <path className="wire left" d="M-60 214Q50 158 134 190" /><path className="wire right" d="M166 190Q250 222 360 164" />
    <path className="sparks" d="M150 176V136M132 180 104 150M168 180 196 150M126 194 90 196M174 194 210 200" />
    <g className="pliers">{[-1, 1].map((s) => <g key={s} transform={`translate(150 226) scale(${s} 1)`}><g className="jaw"><path className="a" d="M-3 10Q26 6 28-22 22-44 1-52V-14Z" /><path className="i" d="M-10-8Q12 0 18 26 26 70 46 96L28 108Q2 72-6 26Z" /></g></g>)}<circle className="a" cx="150" cy="228" r="7" /></g>
  </Svg>
);

/** Si versa, si riempie, cade la ciliegina. */
export const Pour = () => (
  <Svg name="pour">
    <rect className="stream" x="145" y="-60" width="10" height="190" />
    <path className="i" d="M30 70H270L163 184V256H214V276H86V256H137V184Z" /><path className="a" d="M66 86H234L150 172Z" /><path className="liquid" d="M84 104H216L150 172Z" />
    {[[132, 130], [154, 146], [170, 124]].map(([x, y], i) => <circle key={i} className="bubble" cx={x} cy={y} r="5" style={n(i)} />)}
    <g className="cherry"><path className="l" d="M202 92Q208 54 236 40" /><circle className="r" cx="200" cy="100" r="15" /></g>
  </Svg>
);

/** Lo spioncino si apre. Con "caught" passa qualcuno. */
export const Peephole = ({ caught = false }: { caught?: boolean }) => (
  <Svg name="peep">
    <defs><clipPath id="peephole"><circle cx="150" cy="150" r="104" /></clipPath></defs>
    <circle className="i" cx="150" cy="150" r="130" /><circle className="a" cx="150" cy="150" r="104" />
    <g clipPath="url(#peephole)">
      {caught ? <g className="passer"><path className="i" d="M70 270V222Q76 176 128 168V158A48 53 0 1 1 172 158V168Q224 176 230 222V270Z" /></g> : <><path className="white" d="M58 150Q150 58 242 150 150 242 58 150Z" /><g className="iris"><circle className="i" cx="150" cy="150" r="34" /><circle className="a" cx="162" cy="138" r="9" /></g></>}
      <path className="shutter up" d="M40 40H260V150H40Z" /><path className="shutter down" d="M40 150H260V260H40Z" />
    </g>
    {caught && <text className="alarm" x="246" y="78" textAnchor="middle">!</text>}
  </Svg>
);

/** L'obiezione strappa le schede. */
export const Objection = () => (
  <Svg name="objection">
    {[[52, 214, -10], [196, 206, 12]].map(([x, y, r], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${r})`} style={n(i)}>
        <path className="slip one" d="M-30 0H28L20 14 30 28 20 42 28 56 20 72H-30Z" /><path className="slip two" d="M32 0H74V72H24L32 56 24 42 34 28 24 14Z" />
      </g>
    ))}
    <g className="bang-star"><path className="r" d="M150-6 174 48 236 16 212 74 290 82 226 114 268 164 200 152 188 208 150 164 112 208 100 152 32 164 74 114 10 82 88 74 64 16 126 48Z" /><text x="150" y="118" textAnchor="middle" textLength="168" lengthAdjust="spacingAndGlyphs">Obiezione!</text></g>
  </Svg>
);

/** La pergamena si srotola e la penna scrive i nomi. */
export const Will = ({ names }: { names: string[] }) => (
  <div className="act-will"><i /><ul>{names.map((x, i) => <li key={x} style={n(i)}>{x}</li>)}</ul><i /><Stamp>Uno è un Maniac</Stamp></div>
);

/** Il vero si cancella, il falso si scrive sopra. */
export const Forged = ({ rows }: { rows: { label: string; real: string; fake: string }[] }) => (
  <div className="act-paper"><h3>Bollettino</h3>{rows.map((r, i) => <p key={r.label} style={n(i)}><small>{r.label}</small><del>{r.real}</del><ins>{r.fake}</ins></p>)}<Stamp>Falso</Stamp></div>
);

export const Wanted = ({ look, name }: { look: Look; name: string }) => (
  <div className="act-wanted"><i className="nail" /><h3>Cercasi</h3><Avatar look={look} /><b>{name}</b><Svg name="aim" box="0 0 120 120"><path d="M60 16A44 44 0 1 0 60 104 44 44 0 1 0 60 16M60 0V34M60 86V120M0 60H34M86 60H120" /></Svg></div>
);

export const Snapshot = ({ place, lie }: { place: string; lie: boolean }) => (
  <div className="act-photo"><div><Chalk /></div><b>{place}</b>{lie && <Stamp>Il bollettino mentiva</Stamp>}<i className="act-flash" /></div>
);

/** Il giornale arriva girando, come nei film. */
export const Gazette = ({ text }: { text: string }) => (
  <div className="act-gazette"><h3>Edizione straordinaria</h3><p>{text}</p><div>{Array.from({ length: 8 }, (_, i) => <i key={i} />)}</div></div>
);

export const Puppet = ({ look, text }: { look: Look; text: string }) => (
  <div className="act-puppet"><p>{text}</p><div className="hang"><svg viewBox="0 0 200 150" aria-hidden="true"><path d="M50 26V150M150 26V150M100 26V150" /><path className="bar" d="M10 14H190V34H10ZM90-20H110V50H90Z" /></svg><Avatar look={look} /></div></div>
);

export const Guard = ({ look }: { look: Look }) => (
  <div className="act-guard"><Avatar look={look} /><Svg name="shield" box="0 0 200 220"><path pathLength="1" d="M100 8 188 40V108Q184 180 100 212 16 180 12 108V40Z" /></Svg></div>
);

export const Coffin = ({ role }: { role: RoleId }) => (
  <div className="act-coffin" style={{ ['--field' as string]: `var(--role-${role})` }}><div><Figure id={role} /></div><i /></div>
);

export const Bond = ({ one, two, same }: { one: Look; two: Look; same: boolean }) => (
  <div className={`act-bond${same ? ' same' : ''}`}><Avatar look={one} /><Svg name="link" box="0 0 100 60">{same ? <path pathLength="1" d="M0 30H100" /> : <><path pathLength="1" d="M0 30H34L44 14" /><path pathLength="1" d="M100 30H66L56 46" /></>}</Svg><Avatar look={two} /></div>
);

export const Triumph = ({ role }: { role: RoleId }) => (
  <div className="act-triumph"><Figure id={role} /><div className="confetti">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ ...n(i), ['--late' as string]: (i * 7) % 18 }} />)}</div></div>
);

/** Un Maniac che ha bevuto troppo. */
export const Dizzy = () => (
  <div className="act-dizzy"><Figure id="maniac" /><div>{[0, 1, 2].map((i) => <svg key={i} viewBox="0 0 40 40" style={n(i)} aria-hidden="true"><path d="m20 2 5 13 13 1-10 9 3 13-11-7-11 7 3-13L2 16l13-1z" /></svg>)}</div></div>
);
