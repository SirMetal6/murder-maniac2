import type { ReactNode } from 'react';
import type { RoleId } from '../content/game';

// Personaggi ritagliati: "b" è la sagoma nera, "f" il volto nel colore di fondo, "a" i dettagli chiari.
const HEAD = <ellipse className="f" cx="60" cy="80" rx="24" ry="29" />;
const body = (d = 'M8 210V146Q10 112 42 107H78Q110 112 112 146V210Z') => <path className="b" d={d} />;

const art: Record<RoleId, ReactNode> = {
  sceriffo: (
    <>
      {body()}
      {HEAD}
      <path className="a" d="M38 106H82L60 130Z" />
      <path className="b" d="M8 56Q18 46 38 52L43 25Q60 35 77 25L82 52Q102 46 112 56Q60 76 8 56Z" />
      <path className="a" d="M39.500 45Q60 54 80.500 45L82 52Q60 61 38 52Z" />
      <path className="a" d="m88 138 3.500 7.500 8 1-6 5.500 1.600 8-7.100-4-7.100 4 1.600-8-6-5.500 8-1z" />
    </>
  ),
  giudice: (
    <>
      {body()}
      <path className="b" d="M26 118Q18 62 32 48Q42 32 60 32T88 48Q102 62 94 118Q84 126 76 116L78 74Q60 58 42 74L44 116Q36 126 26 118Z" />
      <path className="a" d="M30 114Q24 64 35 51Q45 37 60 37T85 51Q96 64 90 114Q84 119 80 113L81 72Q60 54 39 72L40 113Q36 119 30 114Z" />
      <path d="M29 84H39M29.500 98H39.500M81 84H91M80.500 98H90.500M48 41V54M60 39V52M72 41V54" stroke="var(--ink)" strokeWidth="2.500" strokeLinecap="round" className="line" />
      <ellipse className="f" cx="60" cy="82" rx="21" ry="26" />
      <path className="a" d="M52 112H68L73 146L60 139L47 146Z" />
    </>
  ),
  spia: (
    <>
      {body('M20 210V140Q22 112 44 106H76Q98 112 100 140V210Z')}
      {HEAD}
      <path className="b" d="M24 128L36 84L60 118L84 84L96 128L60 158Z" />
      <path d="M36 88L60 120L84 88" fill="none" stroke="var(--cream)" strokeWidth="3.500" strokeLinejoin="round" className="line" />
      <path className="b" d="M14 60Q36 48 60 50T108 54Q88 72 60 68T14 60Z" />
      <path className="b" d="M36 54L42 24Q60 34 77 24L85 53Z" />
      <path className="a" d="M37.500 46Q60 53 83 45L85 53Q60 61 36 54Z" />
      <path className="a" fillRule="evenodd" d="M88 146a16 16 0 1 0 9 29.200l9 9.500 5-4.800-9.300-9.200A16 16 0 0 0 88 146m0 6a10 10 0 1 1 0 20 10 10 0 0 1 0-20" />
    </>
  ),
  celebrita: (
    <>
      {body('M14 210V150Q18 114 44 108H76Q102 114 106 150V210Z')}
      <path className="b" d="M64 26Q22 22 26 74Q28 98 10 112Q24 128 44 114H78Q98 128 112 110Q92 100 94 72Q96 34 64 26Z" />
      <ellipse className="f" cx="60" cy="82" rx="24" ry="28" />
      <path className="b" d="M72 34Q80 58 36 74Q30 46 52 36Z" />
      <path d="M54 102Q60 106 66 102" fill="none" stroke="var(--ink)" strokeWidth="3.500" strokeLinecap="round" className="line" />
      <path className="a" d="m45 62 4.600 9.300 10.400 1.500-7.500 7.300 1.800 10.300-9.300-4.900-9.300 4.900 1.800-10.300-7.500-7.300 10.400-1.500zM75 62l4.600 9.300 10.400 1.500-7.500 7.300 1.800 10.300-9.300-4.900-9.300 4.900 1.800-10.300-7.500-7.300 10.400-1.500z" />
      <g className="a"><circle cx="38" cy="122" r="4.500" /><circle cx="48" cy="129" r="4.500" /><circle cx="60" cy="132" r="4.500" /><circle cx="72" cy="129" r="4.500" /><circle cx="82" cy="122" r="4.500" /></g>
    </>
  ),
  sindaco: (
    <>
      {body('M2 210V160Q4 114 42 108H78Q116 114 118 160V210Z')}
      <path className="a" d="M22 118L38 110L104 196V210H92Z" />
      <ellipse className="f" cx="60" cy="82" rx="28" ry="29" />
      <path className="b" d="M34 54V6Q60-2 86 6V54Q60 66 34 54Z" />
      <path className="a" d="M34 40Q60 46 86 40V50Q60 56 34 50Z" />
      <path className="b" d="M16 52Q60 64 104 52Q106 60 98 63Q60 72 22 63Q14 60 16 52Z" />
      <path className="a" d="M60 95Q46 88 36 99Q50 106 60 99Q70 106 84 99Q74 88 60 95Z" stroke="var(--ink)" strokeWidth="2.500" />
    </>
  ),
  superstite: (
    <g transform="translate(6 24) scale(.9)">
      {body('M12 210V150Q14 114 44 108H76Q106 114 108 150V210Z')}
      {HEAD}
      <path className="b" d="M33 82L24 60L36 60L34 42L50 52L58 34L68 50L82 38L83 56L97 56L87 82Q60 56 33 82Z" />
      <path className="a" d="M101 62Q112 78 101 84Q90 78 101 62Z" />
      <path d="M54 103Q57 98 60 102T66 101" fill="none" stroke="var(--ink)" strokeWidth="3.500" strokeLinecap="round" className="line" />
      <path className="a" d="M50 112H70L64 122L69 158L60 168L51 158L56 122Z" />
    </g>
  ),
  maniac: (
    <>
      {body('M10 210V152Q14 114 34 106H86Q106 114 110 152V210Z')}
      <path className="b" d="M62 12Q104 50 94 112Q60 128 26 112Q16 50 62 12Z" />
      <path className="a grin" d="M36 92L43 97L49 92L55 98L60 93L65 98L71 92L77 97L84 92Q78 114 60 114T36 92Z" />
      <g className="knife">
        <path className="a" d="M95 134L99 66Q116 84 111 134Z" />
        <path className="b" d="M90 132H116V141H109V172H97V141H90Z" />
      </g>
    </>
  ),
};

type EyeSpec = { x: number; y: number; r: number };
const eyes: Record<RoleId, EyeSpec> = {
  sceriffo: { x: 11, y: 82, r: 8 },
  giudice: { x: 9.5, y: 82, r: 7.5 },
  spia: { x: 11, y: 82, r: 7.5 },
  celebrita: { x: 15, y: 77, r: 0 },
  sindaco: { x: 11, y: 80, r: 8 },
  superstite: { x: 10, y: 100, r: 9.5 },
  maniac: { x: 14, y: 76, r: 9 },
};

export function Figure({ id, dead = false }: { id: RoleId; dead?: boolean }) {
  const { x, y, r } = eyes[id];
  return (
    <svg viewBox="0 0 120 210" className={`figure is-${id}${dead ? ' dead' : ''}`} aria-hidden="true">
      {art[id]}
      {dead ? (
        <path className="cross" d={[60 - x, 60 + x].map((c) => `M${c - 6} ${y - 6}l12 12m0-12l-12 12`).join('')} />
      ) : (
        <g className="eyes">
          {[-1, 1].map((side) => (
            <g key={side}>
              {id === 'maniac' ? (
                <path className="eye" d={`M${60 + side * 5} ${y + 4}Q${60 + side * 14} ${y - 4} ${60 + side * 24} ${y - 9}Q${60 + side * 25} ${y + 9} ${60 + side * 13} ${y + 9}Q${60 + side * 6} ${y + 9} ${60 + side * 5} ${y + 4}Z`} />
              ) : (
                <circle className="eye" cx={60 + side * x} cy={y} r={r} />
              )}
              <circle className="pupil" cx={60 + side * (x + (id === 'maniac' ? 1 : 0))} cy={y + (id === 'maniac' ? 2 : 0)} r="3.6" />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
