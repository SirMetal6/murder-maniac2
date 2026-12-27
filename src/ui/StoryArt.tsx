import { Fragment } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { Avatar as Look } from '../../supabase/functions/_shared/avatar.ts';
import { POINTS } from '../../supabase/functions/_shared/ranking.ts';
import { Avatar } from './Avatar';
import { Figure } from './Figure';
import { PowerArt } from './PowerArt';
import { ClockArt, WEAPON_ART } from './Props';
import { Gavel, IntelArt, Skyline } from './Scenes';

// Ogni scena è un palco di 300 per 300. Il disegno fermo è la fine della scena: le animazioni ci arrivano da prima.
// "d" è il momento in cui un pezzo entra, in secondi.
const look = (hat: number, hair: number, eyes: number, mouth: number, wear: number, color: number): Look => ({ hat, hair, eyes, mouth, wear, color });
const CAST = {
  Ada: look(0, 5, 8, 0, 5, 1),
  Bruno: look(2, 1, 18, 4, 6, 0),
  Carla: look(11, 9, 15, 0, 9, 5),
  Dino: look(1, 0, 0, 10, 4, 2),
  Elsa: look(0, 6, 5, 3, 10, 4),
  Mastermind: look(5, 1, 16, 4, 16, 3),
};
export type Name = keyof typeof CAST;
export const at = (x: number, y: number, w: number, d = 0): CSSProperties => ({ left: x, top: y, width: w, ['--d' as string]: `${d}s` });

export const Who = ({ n, label = n, x, y, w, d = 0, fx = 'pop', dead, bare, children }: { n: Name; label?: string; x: number; y: number; w: number; d?: number; fx?: string; dead?: boolean; bare?: boolean; children?: ReactNode }) => (
  <div className={`who fx-${fx}`} style={at(x, y, w, d)}><Avatar look={CAST[n]} dead={dead} />{!bare && <b>{label}</b>}{children}</div>
);
export const Say = ({ x, y, w, d, fx = 'pop', to = 'left', children }: { x: number; y: number; w: number; d: number; fx?: string; to?: 'left' | 'right'; children: ReactNode }) => <p className={`say is-${to} fx-${fx}`} style={at(x, y, w, d)}>{children}</p>;
export const Tag = ({ x, y, w, d, fx = 'pop', tone = '', children }: { x: number; y: number; w: number; d: number; fx?: string; tone?: string; children: ReactNode }) => <p className={`tag ${tone} fx-${fx}`} style={at(x, y, w, d)}>{children}</p>;
export const Stamp = ({ x, y, w, d, children }: { x: number; y: number; w: number; d: number; children: ReactNode }) => <p className="mark fx-stamp" style={at(x, y, w, d)}>{children}</p>;
export const Bars = ({ x, y, w, d }: { x: number; y: number; w: number; d: number }) => <svg className="cage fx-drop" style={at(x, y, w, d)} viewBox="0 0 100 110"><path d="M8 4V106M29 4V106M50 4V106M71 4V106M92 4V106M2 6H98M2 104H98" /></svg>;

export const Friends = () => (
  <>
    <svg className="line" style={at(0, 0, 300)} viewBox="0 0 300 300"><path className="fx-trace" pathLength="1" d="M14 112 150 14 286 112" /></svg>
    <Who n="Ada" x={58} y={78} w={86} d={0.5} /><Who n="Bruno" x={156} y={78} w={86} d={0.8} />
    <Who n="Carla" x={10} y={178} w={88} d={1.1} /><Who n="Dino" x={106} y={178} w={88} d={1.4} /><Who n="Elsa" x={202} y={178} w={88} d={1.7} />
  </>
);

export const Secret = () => (
  <>
    {(['Ada', 'Carla', 'Dino', 'Elsa'] as Name[]).map((n, i) => <Who key={n} n={n} x={14 + i * 72} y={8} w={56} d={0.15 * i} bare><i className="quiz fx-pop" style={at(34, 32, 28, 0.7 + 0.15 * i)}>?</i></Who>)}
    <Who n="Bruno" x={14} y={112} w={116} d={0.9} />
    <div className="secret is-back fx-turn-out" style={at(158, 84, 128, 2)}>Top secret</div>
    <div className="secret fx-turn-in" style={at(158, 84, 128, 2.25)}><Figure id="maniac" /><b>Il Maniac</b></div>
    <Say x={8} y={246} w={134} d={3} to="right">Sono io…</Say>
  </>
);

export const Sides = () => (
  <>
    <div className="side fx-up" style={{ ...at(8, 8, 284, 0.1), height: 132, background: 'var(--role-spia)' }}>Superstiti</div>
    {(['Ada', 'Carla', 'Dino'] as Name[]).map((n, i) => <Who key={n} n={n} x={26 + i * 88} y={42} w={74} d={0.5 + i * 0.25} />)}
    <div className="side is-red fx-up" style={{ ...at(8, 150, 137, 1.5), height: 142 }}>Maniac</div>
    <Who n="Bruno" x={36} y={186} w={82} d={1.9} />
    <div className="side fx-up" style={{ ...at(155, 150, 137, 2.6), height: 142, background: 'var(--role-celebrita)' }}>Neutrale</div>
    <Who n="Elsa" x={183} y={186} w={82} d={3} />
  </>
);

export const Referee = () => (
  <>
    <svg className="line is-thin" style={at(0, 0, 300)} viewBox="0 0 300 300">{[32, 91, 150, 209, 268].map((x, i) => <path key={x} className="fx-trace" pathLength="1" style={at(0, 0, 0, 0.6 + i * 0.12)} d={`M150 100 ${x} 236`} />)}</svg>
    <Who n="Mastermind" x={95} y={4} w={110} d={0} />
    {(['Ada', 'Bruno', 'Carla', 'Dino', 'Elsa'] as Name[]).map((n, i) => <Who key={n} n={n} x={6 + i * 59} y={236} w={52} d={0.9 + i * 0.12} bare />)}
    <Tag x={2} y={160} w={84} d={2}>Delitti</Tag><Tag x={92} y={160} w={90} d={2.5}>Notizie</Tag><Tag x={188} y={160} w={110} d={3}>Tribunale</Tag>
  </>
);

export const Alone = () => (
  <>
    <div className="floor" style={at(0, 256, 300)} />
    <Who n="Dino" x={104} y={150} w={88} fx="leave" d={2.7} />
    <Who n="Carla" x={14} y={150} w={94} d={0} fx="still" />
    <Who n="Bruno" x={128} y={150} w={94} d={3.8} fx="sneak" />
    <Say x={120} y={70} w={172} d={0.7} fx="flash" to="right">C’è Dino: mi vedrebbe.</Say>
    <Say x={62} y={84} w={150} d={2.5} fx="blink">Vado a dormire.</Say>
    <Say x={142} y={86} w={140} d={4.8} to="right">Siamo soli!</Say>
  </>
);

export const Weapons = () => (
  <>
    {([[1, 'Contatto', 'Es. un rossetto'], [0, 'Distanza', 'Es. pistola ad acqua'], [2, 'Veleno', 'Es. sale nel bicchiere']] as const).map(([art, name, where], i) => (
      <div key={name} className="weapon fx-left" style={at(10, 10 + i * 96, 280, 0.2 + i * 0.7)}>{WEAPON_ART[art]}<span><b>{name}</b>{where}</span></div>
    ))}
  </>
);

export const Report = () => (
  <>
    <Who n="Bruno" x={10} y={10} w={86} d={0} /><Who n="Mastermind" x={204} y={10} w={86} d={0.2} bare />
    <Say x={82} y={112} w={208} d={1} fx="send" to="right">Carla, con il rossetto, alle 21:40.</Say>
    <Who n="Carla" x={10} y={198} w={84} d={0.4} /><Say x={62} y={168} w={76} d={2.2}>Shh!</Say>
    <div className="wait-clock fx-pop" style={at(126, 196, 88, 2.8)}><ClockArt /></div>
    <Tag x={212} y={218} w={84} d={3.4}>15-30 minuti</Tag>
  </>
);

export const News = () => (
  <div className="phone fx-ring" style={at(42, 16, 216, 0.4)}>
    <i /><p className="fx-up" style={at(0, 0, 0, 0.9)}><b>Hanno ucciso Carla</b></p>
    {[['Arma', 'Rossetto'], ['Ora', '21:40'], ['Luogo', '???']].map(([k, x], i) => <p key={k} className="fx-up" style={at(0, 0, 0, 1.6 + i * 0.6)}>{k} <b>{x}</b></p>)}
  </div>
);

export const Tricks = () => (
  <>
    <Skyline />
    <Tag x={14} y={8} w={130} d={2.9} tone="is-ink">Blackout</Tag>
    <p className="tag is-wide fx-pop" style={at(156, 8, 130, 3.5)}>Arma <s>Rossetto</s></p>
  </>
);

export const Ghost = () => (
  <>
    <Who n="Carla" x={88} y={122} w={124} d={0} fx="rise" dead />
    <Say x={76} y={14} w={150} d={1}>È stato Bru…</Say>
    <Stamp x={66} y={62} w={170} d={2.1}>Silenzio!</Stamp>
    <Tag x={36} y={258} w={228} d={3.2} tone="is-ink">Che ruolo hanno?</Tag>
  </>
);
/** Un ruolo per ogni vivo. */
export const Guess = () => (
  <>
    {([['Ada', 'Spia?'], ['Bruno', 'Maniac?'], ['Elsa', 'Medico?']] as const).map(([n, role], i) => <Fragment key={n}><Who n={n} x={14} y={6 + i * 98} w={68} d={0.2 + i * 0.5} bare /><Tag x={98} y={24 + i * 98} w={188} d={0.6 + i * 0.7} tone={i === 1 ? 'is-ink' : undefined}>{role}</Tag></Fragment>)}
  </>
);
/** Il podio dei fantasmi. */
export const Race = () => (
  <>
    {([['Dino', 8, 108, 3], ['Carla', 106, 54, 4], ['Ada', 204, 140, 2]] as const).map(([n, x, y, p], i) => <Fragment key={n}><Who n={n} x={x} y={y} w={88} d={0.3 + i * 0.4} fx="rise" dead /><Tag x={x} y={y + 124} w={88} d={0.9 + i * 0.4} tone="is-ink">{`+${p}`}</Tag></Fragment>)}
  </>
);

export const Lies = () => (
  <>
    <Who n="Ada" x={6} y={12} w={58} d={0.2} bare /><Say x={74} y={16} w={196} d={0.5}>Dov’eri alle 21:40?</Say>
    <Who n="Bruno" x={236} y={104} w={58} d={1.4} bare /><Say x={26} y={108} w={200} d={1.7} to="right">In cucina, con Dino.</Say>
    <Who n="Dino" x={6} y={210} w={58} d={3} bare /><Say x={74} y={214} w={190} d={3.3}>Io ero in giardino!</Say>
    <Stamp x={120} y={148} w={112} d={4.3}>Bugia</Stamp>
  </>
);

export const Powers = () => (
  <>
    <svg className="beam fx-left" style={at(70, 40, 170, 1)} viewBox="0 0 170 100"><path d="M10 50 170 0V100Z" /></svg>
    <Who n="Ada" x={8} y={32} w={96} d={0} /><Who n="Bruno" x={196} y={32} w={96} d={0.4} />
    <div className="tool fx-pop" style={at(117, 50, 66, 0.8)}><PowerArt id="portinaia" /></div>
    <div className="clue fx-up" style={at(16, 172, 268, 1.8)}>La Portinaia ha visto<b className="fx-left" style={at(0, 0, 0, 2.6)}>Bruno ha segnalato un delitto</b></div>
  </>
);

export const Help = () => (
  <>
    {(['Ada', 'Dino', 'Elsa'] as Name[]).map((n, i) => <Who key={n} n={n} x={16 + i * 96} y={206} w={78} d={0.2 + i * 0.5}><i className="quiz is-yes fx-pop" style={at(50, -12, 34, 0.5 + i * 0.5)}>Sì</i></Who>)}
    <div className="fx-right" style={at(88, 0, 124, 2)}><IntelArt id="satellite" /></div>
    <Tag x={14} y={134} w={272} d={3.1} tone="is-ink">Regola: voto pubblico</Tag>
  </>
);

export const Court = () => (
  <>
    <Who n="Bruno" x={26} y={8} w={104} d={0} /><Who n="Dino" x={182} y={8} w={82} d={0.2} />
    {(['Ada', 'Dino', 'Elsa'] as Name[]).map((n, i) => <Who key={n} n={n} x={8 + i * 48} y={134} w={44} d={0.9 + i * 0.45} fx="vote" bare />)}
    <Who n="Bruno" x={200} y={134} w={44} d={2.3} fx="vote" bare />
    <Tag x={36} y={190} w={86} d={2.8}>3 voti</Tag><Tag x={180} y={190} w={86} d={2.8}>1 voto</Tag>
    <div className="hammer fx-hit" style={at(100, 206, 100, 3.4)}><Gavel /></div>
    <Bars x={20} y={4} w={116} d={3.9} />
  </>
);

export const Winners = () => (
  <>
    {Array.from({ length: 14 }, (_, i) => <i key={i} className="bit fx-fall" style={at(10 + ((i * 83) % 280), (i * 47) % 120, 10, 2.4 + (i % 5) * 0.12)} />)}
    <Who n="Bruno" x={102} y={6} w={96} d={0} fx="still" /><Bars x={96} y={4} w={108} d={0.4} />
    <Who n="Ada" x={8} y={134} w={88} d={1.2} /><Who n="Carla" x={106} y={134} w={88} d={1.45} dead /><Who n="Dino" x={204} y={134} w={88} d={1.7} />
    <Tag x={14} y={252} w={272} d={2.3} tone="is-ink">Vincono i Superstiti</Tag>
  </>
);

export const Points = () => (
  <>
    <Who n="Ada" x={104} y={2} w={92} d={0} />
    {([['Ha vinto', POINTS.win], ['È viva alla fine', POINTS.alive], ['Ha votato Bruno', POINTS.vote]] as const).map(([what, n], i) => <p key={what} className="score fx-left" style={at(20, 112 + i * 46, 260, 0.6 + i * 0.6)}>{what}<b>+{n}</b></p>)}
    <p className="score is-total fx-pop" style={at(20, 252, 260, 2.7)}>In classifica<b>{POINTS.win + POINTS.alive + POINTS.vote}</b></p>
  </>
);
