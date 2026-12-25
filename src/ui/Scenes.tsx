import type { ReactNode } from 'react';
import type { IntelId } from '../../supabase/functions/_shared/types.ts';
import { Figure } from './Figure';

/** Disegni condivisi da scene, Tribunale e Intelligence. Sono decorazioni: chi ascolta sente i testi. */
export const Gavel = () => (
  <svg viewBox="0 0 200 200" className="gavel" aria-hidden="true">
    <g className="arm"><rect x="92" y="60" width="98" height="14" rx="7" /><rect x="56" y="30" width="48" height="74" rx="8" /><rect className="band" x="56" y="44" width="48" height="8" /><rect className="band" x="56" y="82" width="48" height="8" /></g>
    <rect x="22" y="140" width="116" height="20" rx="10" /><path className="burst" d="M80 134 60 112M80 134 80 104M80 134 104 114M40 136 18 124M120 136 144 126" />
  </svg>
);

export const Bang = () => (
  <svg viewBox="0 0 200 200" className="bang" aria-hidden="true"><path d="M100 6 118 60 168 30 144 82 196 96 146 118 172 168 120 144 102 196 84 146 32 172 56 120 4 104 56 84 28 34 80 58Z" /><text x="100" y="116" textAnchor="middle">BANG</text></svg>
);

/** La sagoma di gesso: uguale per tutti, non dice che ruolo aveva la vittima. */
export function Chalk() {
  const body = (
    <>
      <path d="M118 92L122 142" strokeWidth="58" /><circle cx="104" cy="42" r="10" strokeWidth="34" />
      <path d="M124 82L178 66L172 20M106 86L58 112L30 84M108 150L82 190L44 214M132 150L168 182L148 226" strokeWidth="30" fill="none" />
    </>
  );
  return (
    <svg viewBox="0 0 220 250" className="chalk" aria-hidden="true">
      <g className="chalk-line">{body}</g><g className="chalk-fill">{body}</g>
      {[[186, 128], [18, 150], [196, 226]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}><g className="marker" style={{ ['--i' as string]: i }}><path d="M-14 14L-8-16H8L14 14Z" /><text y="8" textAnchor="middle">{i + 1}</text></g></g>
      ))}
    </svg>
  );
}

export const Tape = ({ className = '' }: { className?: string }) => (
  <div className={`tape ${className}`} aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i}>Non oltrepassare</span>)}</div>
);

/** Un sospettato qualunque. */
export const Suspect = ({ bars = false }: { bars?: boolean }) => (
  <svg viewBox="0 0 120 104" className="suspect" aria-hidden="true">
    <path className="who-body" d="M10 104V92Q14 68 42 64V58A27 30 0 1 1 78 58V64Q106 68 110 92V104Z" />
    {bars ? <g className="bars">{[8, 34, 60, 86, 112].map((x) => <path key={x} d={`M${x}-4V108`} />)}</g> : <text x="60" y="50" textAnchor="middle">?</text>}
  </svg>
);

export const Hall = ({ asleep = false }: { asleep?: boolean }) => (
  <div className={`hall-art${asleep ? ' asleep' : ''}`} aria-hidden="true">
    <Figure id="giudice" />
    {asleep ? <b className="snore">Zzz</b> : <Gavel />}
    <i className="bench" />
  </div>
);

const spots = [[62, 30], [28, 52], [84, 66], [44, 82], [74, 44], [34, 34], [58, 72], [22, 70], [80, 26], [50, 18], [90, 50], [66, 88]];
/** Ogni richiesta accende un punto sul radar. */
export const Radar = ({ asked = 0 }: { asked?: number }) => (
  <svg viewBox="0 0 110 110" className="radar" aria-hidden="true">
    <circle className="dish" cx="55" cy="55" r="53" />
    <path className="grid" d="M55 2V108M2 55H108M55 20A35 35 0 1 0 55 90 35 35 0 1 0 55 20M55 38A17 17 0 1 0 55 72 17 17 0 1 0 55 38" />
    <path className="sweep" d="M55 55V2A53 53 0 0 1 101 28.500Z" />
    {spots.slice(0, asked).map(([x, y], i) => <circle key={i} className="blip" cx={x} cy={y} r="5" style={{ ['--i' as string]: i }} />)}
  </svg>
);

const intel: Record<IntelId, ReactNode> = {
  marziale: <>{[-1, 1].map((side) => <g key={side} transform={`translate(60 60) scale(${side} 1) rotate(42)`}><path className="a" d="M-10 14V-56Q16-40 12 14Z" /><path className="i" d="M-20 12H22V24H-20Z" /><path className="i" d="M-9 24H11V52Q1 58-9 52Z" /></g>)}</>,
  spettro: <><path className="a" d="M18 112V56Q18 10 60 10T102 56V112L88 98L74 112L60 98L46 112L32 98Z" /><circle className="i" cx="45" cy="54" r="8" /><circle className="i" cx="75" cy="54" r="8" /><path className="i" d="M50 74Q60 66 70 74Q66 88 60 88T50 74Z" /></>,
  seduta: <><path className="i" d="M26 92H94L104 112H16Z" /><circle className="i" cx="60" cy="52" r="46" /><circle className="a" cx="60" cy="52" r="36" /><path className="r" d="m60 26 7 18 19 1-15 12 5 19-16-11-16 11 5-19-15-12 19-1z" /></>,
  satellite: <><g transform="rotate(-35 60 50)"><path className="i" d="M2 34H42V66H2ZM78 34H118V66H78Z" /><path className="a" d="M8 40H19V60H8ZM25 40H36V60H25ZM84 40H95V60H84ZM101 40H112V60H101Z" /><path className="i" d="M40 46H80V54H40Z" /><path className="r" d="M46 26H74V74H46Z" /></g><path className="s" d="M66 86Q80 84 84 70M70 104Q100 100 104 72" /></>,
  assedio: <><path className="r" d="M28 88V62Q28 34 60 34T92 62V88Z" /><path className="a" d="M44 78V62Q46 50 58 48V78Z" /><path className="i" d="M14 86H106V108H14Z" /><path className="s" d="M60 6V22M18 22L30 34M102 22L90 34" /></>,
  palese: <><path className="a" d="M34 8H86V62H34Z" /><path className="r" d="M46 32L56 42L76 18L82 24L56 54L40 38Z" /><path className="i" d="M8 54H28V64H92V54H112V112H8Z" /></>,
  silenzio: <><path className="i" d="M12 14H108V82H66L40 106V82H12Z" /><path className="a" d="M30 34H90V44H30ZM30 54H70V64H30Z" /><path d="M14 104 106 8" fill="none" stroke="var(--red)" strokeWidth="13" strokeLinecap="round" /></>,
  tregua: <><path className="i" d="M22 6H33V114H22Z" /><path className="a" d="M33 12Q52 2 70 14T108 14V66Q88 76 70 66T33 66Z" /><path className="r" d="M70 54Q48 38 58 28 66 22 70 32 74 22 82 28 92 38 70 54Z" /></>,
  lampo: <><circle className="i" cx="60" cy="60" r="54" /><circle className="a" cx="60" cy="60" r="42" /><path className="r" d="M68 18 36 66H56L48 104 86 50H64Z" /></>,
  autopsia: <><path className="i" d="M20 12H100V112H20Z" /><path className="a" d="M30 24H90V102H30Z" /><path className="i" d="M42 4H78V22H42Z" /><circle className="i" cx="60" cy="48" r="13" /><path className="i" d="M36 88Q38 66 60 66T84 88Z" /><path className="r" d="M66 76H96V96H66Z" /></>,
  intercettazioni: <><path d="M20 66V56A40 40 0 0 1 100 56V66" fill="none" stroke="var(--ink)" strokeWidth="11" /><path className="i" d="M8 60H34V104H8ZM86 60H112V104H86Z" /><path className="r" d="M34 66H42V98H34ZM78 66H86V98H78Z" /><path className="a" d="M50 74H54V90H50ZM58 64H62V100H58ZM66 74H70V90H66Z" /></>,
  taglia: <><path className="i" d="M14 4H106V116H14Z" /><path className="a" d="M24 14H96V106H24Z" /><path className="r" d="M32 20H88V34H32Z" /><path className="i" d="M60 38Q84 52 78 84H42Q36 52 60 38Z" /><path className="a" d="M57 66 45 58Q45 70 57 66M63 66 75 58Q75 70 63 66" /><path className="i" d="M40 92H80V99H40Z" /></>,
};
export const IntelArt = ({ id }: { id: IntelId }) => <svg viewBox="0 0 120 120" className={`intel-art art-${id}`} aria-hidden="true">{intel[id]}</svg>;

const towers = [[0, 70, 46], [50, 30, 52], [106, 88, 40], [150, 10, 56], [210, 60, 44], [258, 36, 42]];
/** Le finestre si spengono una alla volta, poi si accendono due occhi. */
export const Skyline = () => (
  <svg viewBox="0 0 300 220" className="skyline" aria-hidden="true">
    <circle className="moon" cx="60" cy="0" r="17" />
    {towers.map(([x, y, w], t) => (
      <g key={x}><path className="tower" d={`M${x} ${y}H${x + w}V220H${x}Z`} />
        {Array.from({ length: Math.floor((205 - y) / 24) * 3 }, (_, i) => <rect key={i} className="window" x={x + 6 + (i % 3) * ((w - 8) / 3)} y={y + 10 + Math.floor(i / 3) * 24} width="8" height="13" style={{ ['--i' as string]: (i * 7 + t * 5) % 17 }} />)}
      </g>
    ))}
    <g className="watcher"><path d="M96 104Q122 108 142 126Q136 136 118 134Q98 130 96 104ZM204 104Q178 108 158 126Q164 136 182 134Q202 130 204 104Z" /></g>
  </svg>
);
