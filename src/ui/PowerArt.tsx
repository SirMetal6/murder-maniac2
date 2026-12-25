import type { ReactNode } from 'react';
import type { RoleId } from '../content/game';

export type PowerId = Exclude<RoleId, 'maniac'> | 'blackout' | 'conceal';

const chambers = Array.from({ length: 6 }, (_, i) => [60 + 31 * Math.sin((i * Math.PI) / 3), 60 - 31 * Math.cos((i * Math.PI) / 3)]);
// "i" è l'inchiostro, "a" il chiaro, "o" il foro nel colore del ruolo.
const art = (used: boolean): Record<PowerId, ReactNode> => ({
  sceriffo: <g className="spin"><circle className="i" cx="60" cy="60" r="54" /><circle className="o" cx="60" cy="60" r="7" />{chambers.map(([x, y], i) => <circle key={i} className={i || used ? 'o' : 'a'} cx={x} cy={y} r="12" />)}{!used && <circle className="i" cx="60" cy="29" r="4.500" />}</g>,
  giudice: <><g className="swing"><path className="i" d="M58 40H116V54H58Z" /><rect className="i" x="28" y="16" width="42" height="62" rx="9" /><path className="a" d="M28 28H70V36H28ZM28 58H70V66H28Z" /></g><rect className="i" x="8" y="92" width="84" height="18" rx="9" /></>,
  spia: <><path className="i" d="M74 74 112 110" strokeWidth="18" strokeLinecap="round" stroke="var(--pi)" /><circle className="i" cx="50" cy="50" r="46" /><path className="a" d="M14 50Q50 14 86 50 50 86 14 50Z" /><circle className="i look" cx="50" cy="50" r="13" /></>,
  celebrita: <><path className="i" d="m60 4 16 36 39 4-29 27 8 39-34-20-34 20 8-39L5 44l39-4z" /><path className="a glint" d="m60 30 8 18 20 2-15 13 4 20-17-10-17 10 4-20-15-13 20-2z" /></>,
  sindaco: <><g className="slip"><rect className="a" x="38" y="4" width="44" height="52" rx="5" /><path d="m48 28 9 9 16-18" fill="none" stroke="var(--pi)" strokeWidth="7" /></g><path className="i" d="M8 50H112V114Q112 118 108 118H12Q8 118 8 114Z" /><path className="o" d="M28 60H92V69H28Z" /></>,
  superstite: <><path className="i" d="M2 60Q60-6 118 60 60 126 2 60Z" /><circle className="a" cx="60" cy="60" r="25" /><circle className="i look" cx="60" cy="60" r="11" /></>,
  medico: <><path className="i" d="M60 4 108 20V58Q106 98 60 118 14 98 12 58V20Z" /><path className="a" d="M50 32H70V52H90V72H70V92H50V72H30V52H50Z" /></>,
  becchino: <><path className="i" d="M22 116V48Q22 8 60 8T98 48V116Z" /><path className="a" d="M54 28H66V42H80V54H66V84H54V54H40V42H54Z" /><path className="i" d="M4 104H116V118H4Z" /></>,
  giornalista: <><path className="i" d="M8 12H100V108Q100 116 92 116H18Q8 116 8 106Z" /><path className="a" d="M20 24H88V44H20ZM20 54H50V84H20ZM58 54H88V61H58ZM58 66H88V73H58ZM58 78H88V85H58ZM20 94H88V101H20Z" /></>,
  sensitiva: <><path className="i" d="M22 100H98L108 116H12Z" /><circle className="i" cx="60" cy="54" r="48" /><path className="a look" d="M24 54Q60 20 96 54 60 88 24 54Z" /><circle className="i look" cx="60" cy="54" r="12" /></>,
  notaio: <><path className="i" d="M14 8H92Q106 8 106 22V112H34V28Q34 14 14 8Z" /><path className="a" d="M46 30H92V39H46ZM46 48H92V57H46ZM46 66H76V75H46Z" /><circle className="a" cx="86" cy="92" r="15" /><path className="i" d="m86 82 3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" /></>,
  avvocato: <><path className="i" d="M54 4H66V104H92V116H28V104H54Z" /><path className="i" d="M8 20H112V31H8Z" /><path className="i" d="M4 68H50Q46 90 27 90T4 68ZM70 68H116Q112 90 93 90T70 68Z" /><path d="M27 28 8 68M27 28 46 68M93 28 74 68M93 28 112 68" stroke="var(--pi)" strokeWidth="4" /></>,
  barista: <><path className="i" d="M4 14H116L68 68V102H92V116H28V102H52V68Z" /><path className="a" d="M27 26H93L60 58Z" /><circle className="i" cx="72" cy="32" r="8" /></>,
  portinaia: <><circle className="i" cx="42" cy="42" r="38" /><circle className="a" cx="42" cy="42" r="19" /><circle className="i look" cx="42" cy="42" r="8" /><path className="i" d="m66 58 48 46-10 12-12-11-9 9-11-11 9-9-27-24z" /></>,
  giullare: <><path className="i" d="M18 10H102V60Q100 112 60 116 20 112 18 60Z" /><path className="a" d="M32 46Q42 34 52 46L42 56ZM68 46Q78 34 88 46L78 56ZM32 72H88Q82 98 60 98T32 72Z" /></>,
  ventriloquo: <><path className="i" d="M8 10H112V82H62L34 114V82H8Z" /><path className="a" d="M26 32Q36 22 46 32V42H26ZM74 32Q84 22 94 32V42H74ZM34 54H86V68H34Z" /><path className="i" d="M46 54H50V68H46ZM70 54H74V68H70Z" /></>,
  sabotatore: <><path className="i" d="M66 2 22 66H54L42 118 100 46H66Z" /><path d="M12 14 108 108" stroke="var(--field)" strokeWidth="24" /><path d="M12 14 108 108" stroke="var(--cream)" strokeWidth="11" strokeLinecap="round" /></>,
  falsario: <><path className="i" d="M4 34H100V92H4Z" /><path className="a" d="M14 44H90V82H14Z" /><circle className="i" cx="52" cy="63" r="14" /><path className="i" d="M86 4 116 20 88 78 70 92 66 70Z" stroke="var(--field)" strokeWidth="6" style={{ paintOrder: 'stroke' }} /><path className="a" d="M88 14 106 24 100 36 82 26Z" /></>,
  cacciatore: <><circle className="i" cx="60" cy="60" r="50" /><circle className="a" cx="60" cy="60" r="36" /><circle className="i" cx="60" cy="60" r="21" /><circle className="a" cx="60" cy="60" r="7" /><path className="i" d="M55 0H65V26H55ZM55 94H65V120H55ZM0 55H26V65H0ZM94 55H120V65H94Z" /></>,
  blackout: <><path className="a" d="M60 4A41 41 0 0 1 82 80Q78 84 78 92H42Q42 84 38 80A41 41 0 0 1 60 4Z" /><path className="i" d="M43 96H77V104H43ZM49 108H71V116H49Z" /><path d="M48 84V56L60 66 72 56V84" fill="none" stroke="var(--field)" strokeWidth="6" /><path d="M10 104 110 12" stroke="var(--pi)" strokeWidth="13" strokeLinecap="round" /></>,
  conceal: <><path d="M22 92Q12 20 60 16T98 92M36 104Q26 34 60 31T84 106M50 110Q42 48 60 46T70 112" fill="none" stroke="var(--cream)" strokeWidth="8" strokeLinecap="round" /><path className="i wipe" d="M-4 74 116 34 124 56 4 96Z" /></>,
});

export const PowerArt = ({ id, used = false }: { id: PowerId; used?: boolean }) => <svg viewBox="0 0 120 120" className={`power-art art-${id}`} aria-hidden="true">{art(used)[id]}</svg>;
