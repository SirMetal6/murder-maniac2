/** Pezzi del viso uguali per personaggi e avatar. */

/** Un occhio con la palpebra in ombra e un riflesso. */
export const Eye = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g>
    <circle className="eye" cx={x} cy={y} r={r} />
    {r > 6 && <path className="shade is-soft" d={`M${x - r + 1.2} ${y - 0.5}A${r - 1.2} ${r - 1.2} 0 0 1 ${x + r - 1.2} ${y - 0.5}Q${x} ${y - r * 0.75} ${x - r + 1.2} ${y - 0.5}Z`} />}
    <circle className="pupil" cx={x} cy={y} r="3.6" /><circle className="pupil glint" cx={x - 1.3} cy={y - 1.4} r="1.1" />
  </g>
);

/** Volume del viso: ombra di lato e sotto i capelli, guance. Vale per l'ovale 24 per 29 centrato in 60, 80. */
export const FaceShade = ({ fringe = true }: { fringe?: boolean }) => (
  <>
    <path className="shade" d="M66 53A22 27 0 0 1 66 107Q82 80 66 53Z" />
    {fringe && <path className="shade" d="M38.500 74Q60 61 81.500 74 80 53 60 53T38.500 74Z" />}
    <ellipse className="cheek" cx="44.500" cy="92" rx="4.500" ry="3" /><ellipse className="cheek" cx="75.500" cy="92" rx="4.500" ry="3" />
  </>
);
