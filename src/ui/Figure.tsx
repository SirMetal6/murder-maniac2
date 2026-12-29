import { useId, type ReactNode } from 'react';
import { FACTION } from '../../supabase/functions/_shared/roles.ts';
import type { RoleId } from '../content/game';
import { Eye, FaceShade } from './Face';

// Personaggi ritagliati: "b" è la sagoma nera, "f" il volto nel colore di fondo, "a" i dettagli chiari.
const HEAD = <><ellipse className="f" cx="60" cy="80" rx="24" ry="29" /><FaceShade /></>;
function Body({ d }: { d: string }) {
  const id = useId();
  return <><path className="b" d={d} /><clipPath id={id}><path d={d} /></clipPath><path className="glow" clipPath={`url(#${id})`} d={d} strokeDasharray="105 900" /></>;
}
const body = (d = 'M8 210V146Q10 112 42 107H78Q110 112 112 146V210Z') => <Body d={d} />;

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
  medico: (
    <>
      {body()}
      {HEAD}
      <path className="b" d="M34 74Q30 44 60 44T86 74Q80 60 60 60T34 74Z" />
      <path className="a" d="M34 57Q60 48 86 57L85 64Q60 55 35 64Z" /><circle className="a" cx="60" cy="50" r="12" stroke="var(--ink)" strokeWidth="3" /><circle className="b" cx="60" cy="50" r="3.500" style={{ stroke: 'none' }} />
      <path className="a" d="M37 91Q60 84 83 91L80 104Q60 118 40 104Z" stroke="var(--ink)" strokeWidth="2.500" />
      <path className="a" d="M30 112L46 108L60 146L74 108L90 112L70 210H50Z" /><path d="M42 112Q40 148 60 148T78 112M60 148V168" fill="none" stroke="var(--ink)" strokeWidth="4" className="line" /><circle className="b" cx="60" cy="172" r="7" style={{ stroke: 'none' }} />
      <path className="a" d="M94 140H101V147H108V154H101V161H94V154H87V147H94Z" />
    </>
  ),
  becchino: (
    <>
      <path d="M103 210V92" stroke="var(--cream)" strokeWidth="6" className="line" /><path className="a" d="M90 60Q103 40 116 60V92Q103 104 90 92Z" stroke="var(--ink)" strokeWidth="2.500" />
      {body('M12 210V150Q16 114 42 107H78Q100 114 104 150V210Z')}
      <path className="b" d="M34 58H86L90 98Q84 92 84 76H36Q36 92 30 98Z" />
      <ellipse className="f" cx="60" cy="82" rx="21" ry="30" />
      <path d="M46 94Q50 98 49 104M74 94Q70 98 71 104M52 103Q60 97 68 103" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" className="line" />
      <path className="b" d="M35 56L40 14Q60 8 80 14L85 56Z" /><path className="a" d="M36.500 44Q60 50 83.500 44L85 54Q60 60 35 54Z" /><path className="b" d="M10 54Q60 66 110 54Q110 64 60 68T10 54Z" />
      <path className="a" d="M50 111H70L63 122L66 150L60 156L54 150L57 122Z" />
    </>
  ),
  giornalista: (
    <>
      {body()}
      <path className="b" d="M34 60H86L88 90Q80 84 80 70H40Q40 84 32 90Z" />
      {HEAD}
      <path d="M52 101H68" stroke="var(--ink)" strokeWidth="3.500" strokeLinecap="round" className="line" />
      <path className="b" d="M34 54Q36 24 50 28Q60 34 70 28Q86 24 86 54Z" /><path className="b" d="M10 58Q34 46 60 50T110 58Q88 68 60 65T10 58Z" />
      <path className="a" d="M66 22L88 14L94 38L72 46Z" stroke="var(--ink)" strokeWidth="2.500" /><path d="M72 28L86 23M74 36L88 31" stroke="var(--ink)" strokeWidth="3" className="line" />
      <path d="M34 112L48 152M86 112L72 152" stroke="var(--cream)" strokeWidth="4" className="line" /><path className="a" d="M34 148H48L52 141H68L72 148H86V182H34Z" /><circle className="b" cx="60" cy="165" r="11" style={{ stroke: 'none' }} /><circle className="a" cx="60" cy="165" r="5" />
    </>
  ),
  sensitiva: (
    <>
      <path className="b" d="M30 60Q14 100 20 140H100Q106 100 90 60Z" />
      {body('M10 210V156Q14 116 44 108H76Q106 116 110 156V210Z')}
      <ellipse className="f" cx="60" cy="82" rx="23" ry="28" />
      <path className="b" d="M32 66Q24 24 62 20Q98 24 88 66Q60 50 32 66Z" /><path className="a" d="M35 60Q34 34 62 24Q52 44 85 60Q60 48 35 60ZM68 25Q88 30 84 52Q66 44 68 25Z" />
      <path className="a" d="M60 40L68 50L60 60L52 50Z" stroke="var(--ink)" strokeWidth="2.500" /><circle className="pupil" cx="60" cy="50" r="3" />
      <path d="M53 101Q60 105 67 101" fill="none" stroke="var(--ink)" strokeWidth="3.500" strokeLinecap="round" className="line" />
      <circle className="a" cx="33" cy="100" r="5.500" /><circle className="a" cx="87" cy="100" r="5.500" />
      <path className="a" d="M40 186H80L86 200H34Z" /><circle className="f" cx="60" cy="164" r="25" /><path className="a" d="m60 148 4 11 11 4-11 4-4 11-4-11-11-4 11-4z" />
    </>
  ),
  notaio: (
    <>
      {body('M10 210V152Q14 114 42 107H78Q106 114 110 152V210Z')}
      <path className="b" d="M30 92Q18 74 32 58Q36 72 38 92ZM90 92Q102 74 88 58Q84 72 82 92Z" />
      <ellipse className="f" cx="60" cy="78" rx="25" ry="32" />
      <path d="M47 58Q60 52 73 58" fill="none" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" className="line" />
      <path className="b" d="M60 95Q50 90 42 98Q52 106 60 100Q68 106 78 98Q70 90 60 95Z" style={{ stroke: 'none' }} />
      <path className="a" d="M48 109H72L66 122L60 116L54 122Z" />
      <path className="a" d="M30 138H86Q94 138 94 146V196H38V152Q38 144 30 138Z" stroke="var(--ink)" strokeWidth="2.500" /><path d="M46 152H86M46 162H86M46 172H70" stroke="var(--ink)" strokeWidth="3" className="line" /><circle className="f" cx="82" cy="184" r="9" stroke="var(--ink)" strokeWidth="2.500" />
      <path className="a" d="M98 118Q118 96 112 66Q92 84 94 118L88 150Z" stroke="var(--ink)" strokeWidth="2.500" />
    </>
  ),
  avvocato: (
    <>
      {body('M4 210V160Q8 114 42 107H78Q112 114 116 160V210Z')}
      {HEAD}
      <path className="b" d="M33 84Q26 40 58 40Q96 36 87 84Q84 66 76 62Q58 66 42 56Q36 66 33 84Z" />
      <path className="a" d="M44 48Q60 40 80 50Q62 50 44 48Z" />
      <path d="M52 102Q61 106 69 99" fill="none" stroke="var(--ink)" strokeWidth="3.500" strokeLinecap="round" className="line" />
      <path className="a" d="M46 108H74L70 118L78 156L66 150L60 160L54 150L42 156L50 118Z" /><path d="M54 122L51 148M66 122L69 148M60 122V152" stroke="var(--ink)" strokeWidth="2" className="line" />
      <g className="scales" transform="translate(-8 0)"><path d="M96 98V178M78 110H114" stroke="var(--cream)" strokeWidth="5" strokeLinecap="round" className="line" /><path className="a" d="M68 134H90Q88 146 79 146T68 134ZM103 134H125Q123 146 114 146T103 134Z" /><path d="M79 110L70 134M79 110L88 134M114 110L105 134M114 110L123 134" stroke="var(--cream)" strokeWidth="2" className="line" /><circle className="a" cx="96" cy="98" r="5" /></g>
    </>
  ),
  barista: (
    <>
      {body()}
      {HEAD}
      <path className="b" d="M34 74Q28 46 44 44Q42 26 60 28T78 44Q92 46 86 74Q80 58 60 60T34 74Z" />
      <path className="b" d="M60 95Q52 88 45 96Q38 100 34 92Q34 106 46 105Q56 104 60 99Q64 104 74 105Q86 106 86 92Q82 100 75 96Q68 88 60 95Z" style={{ stroke: 'none' }} />
      <path className="a" d="M42 109L60 117L78 109V129L60 121L42 129Z" stroke="var(--ink)" strokeWidth="2.500" />
      <path className="a" d="M36 140H70V210H32Z" /><path d="M36 140L30 116M70 140L82 116" stroke="var(--cream)" strokeWidth="4" className="line" />
      <path className="a" d="M76 134H118L99 158V186H110V193H86V186H95V158Z" stroke="var(--ink)" strokeWidth="2.500" /><path className="f" d="M84 140H110L97 155Z" /><path d="M104 140L114 120" stroke="var(--cream)" strokeWidth="3" className="line" /><circle className="f" cx="106" cy="134" r="5" stroke="var(--ink)" strokeWidth="2.500" />
    </>
  ),
  portinaia: (
    <>
      <path d="M106 210V74" stroke="var(--cream)" strokeWidth="6" className="line" /><path className="a" d="M98 82H114L119 48H93Z" stroke="var(--ink)" strokeWidth="2.500" /><path d="M100 78L98 52M106 78V52M112 78L114 52" stroke="var(--ink)" strokeWidth="2" className="line" />
      {body('M8 210V156Q10 114 42 107H76Q104 114 106 156V210Z')}
      <circle className="b" cx="58" cy="28" r="15" />
      {HEAD}
      <path className="b" d="M33 80Q26 42 60 40T87 80Q80 60 60 60T33 80Z" />
      <path className="a" d="M32 60Q60 44 88 60L87 68Q60 54 33 68Z" /><circle className="a" cx="44" cy="46" r="6" stroke="var(--ink)" strokeWidth="2.500" /><circle className="a" cx="60" cy="42" r="6" stroke="var(--ink)" strokeWidth="2.500" /><circle className="a" cx="76" cy="46" r="6" stroke="var(--ink)" strokeWidth="2.500" />
      <path d="M36 74L42 78M84 74L78 78M57 83H63" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" className="line" />
      <path d="M52 102Q60 97 68 102" fill="none" stroke="var(--ink)" strokeWidth="3.500" strokeLinecap="round" className="line" />
      <path className="a" d="M34 112L58 124L82 112L78 146L58 158L38 146Z" /><circle cx="58" cy="172" r="11" fill="none" stroke="var(--cream)" strokeWidth="4" className="line" /><path className="a" d="M48 180L42 204H49L55 182ZM62 182L68 206H75L68 180Z" />
    </>
  ),
  giullare: (
    <>
      {body('M12 210V152Q14 116 44 108H76Q106 116 108 152V210Z')}
      {HEAD}
      <path className="b" d="M34 66Q16 60 14 82Q2 44 34 34Q48 30 60 8Q72 30 86 34Q118 44 106 82Q104 60 86 66Q60 50 34 66Z" />
      <path className="a" d="M60 12Q50 34 40 38L46 57Q60 52 74 57L80 38Q70 34 60 12Z" />
      <circle className="a" cx="14" cy="86" r="7" stroke="var(--ink)" strokeWidth="2.500" /><circle className="a" cx="106" cy="86" r="7" stroke="var(--ink)" strokeWidth="2.500" /><circle className="a" cx="60" cy="8" r="7" stroke="var(--ink)" strokeWidth="2.500" />
      <path className="b" d="M49 66L56 82L49 98L42 82Z" style={{ stroke: 'none' }} />
      <path d="M44 96Q60 114 76 96" fill="none" stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" className="line" />
      <path className="a" d="M24 118L42 108H78L96 118L88 138L78 122L69 142L60 124L51 142L42 122L32 138Z" />
      <circle className="a" cx="60" cy="162" r="5" /><circle className="a" cx="60" cy="182" r="5" />
    </>
  ),
  ventriloquo: (
    <>
      {body('M10 210V152Q14 114 34 106H86Q106 114 110 152V210Z')}
      <path className="b" d="M34 58Q28 114 60 116T86 58Z" />
      <path className="a grin" d="M36 92L43 97L49 92L55 98L60 93L65 98L71 92L77 97L84 92Q80 108 74 108V116H46V108Q40 108 36 92Z" />
      <path className="b" d="M36 54Q34 18 60 18T84 54Z" /><path className="a" d="M35.500 42Q60 48 84.500 42L84 52Q60 58 36 52Z" /><path className="b" d="M18 52Q60 66 102 52Q104 62 60 68T18 52Z" />
      <g className="puppet">
        <path className="a" d="M80 210V178Q82 164 96 164T112 178V210Z" stroke="var(--ink)" strokeWidth="2.500" /><circle className="f" cx="96" cy="146" r="17" /><path className="b" d="M79 142Q80 126 96 126T113 142Q96 132 79 142Z" />
        <circle className="a" cx="90" cy="145" r="4" /><circle className="a" cx="102" cy="145" r="4" /><circle className="pupil" cx="90" cy="145" r="2" /><circle className="pupil" cx="102" cy="145" r="2" /><path d="M89 151V161M103 151V161M89 154H103" stroke="var(--ink)" strokeWidth="2.500" fill="none" className="line" />
      </g>
    </>
  ),
  sabotatore: (
    <>
      {body('M10 210V152Q14 114 34 106H86Q106 114 110 152V210Z')}
      <path className="b" d="M60 16Q98 20 95 72Q94 104 82 114H38Q26 104 25 72Q22 20 60 16Z" />
      <path className="a" d="M40 34L60 26L80 34L74 48H46Z" /><path d="M60 26V48" stroke="var(--ink)" strokeWidth="3" className="line" />
      <path className="a grin" d="M38 94H82V104H38Z" /><path d="M46 92V106M53 92V106M60 92V106M67 92V106M74 92V106" stroke="var(--ink)" strokeWidth="2.500" className="line" />
      <path d="M22 210Q30 168 46 178T40 150M34 210Q44 186 58 190T64 160" fill="none" stroke="var(--cream)" strokeWidth="4" strokeLinecap="round" className="line" />
      <g className="tool"><path className="a" d="M92 168L82 130Q78 118 88 110L94 124L100 110Q112 118 106 130L98 168L112 208H100L95 186L90 208H78Z" stroke="var(--ink)" strokeWidth="2.500" /><circle className="b" cx="95" cy="150" r="4" style={{ stroke: 'none' }} /></g>
    </>
  ),
  cacciatore: (
    <>
      {body('M6 210V156Q10 114 40 107H80Q110 114 114 156V210Z')}
      {HEAD}
      <path className="b" d="M34 88Q60 98 86 88L84 108Q72 126 60 128T36 108Z" /><path d="M42 98L48 102M54 101L60 105M66 101L72 97M50 110L56 114M64 112L70 108" stroke="var(--cream)" strokeWidth="3" strokeLinecap="round" className="line" />
      <path className="b" d="M36 64Q34 20 50 24Q60 32 70 24Q86 20 84 64Z" /><path className="a" d="M36 44Q60 52 84 44V54Q60 62 36 54Z" /><path className="b" d="M2 50Q20 66 60 62T118 50Q112 74 60 72T2 50Z" />
      <path className="a" d="M58 132H110V200L102 195L94 200L86 195L78 200L70 195L58 200Z" stroke="var(--ink)" strokeWidth="2.500" /><path d="M66 143H102" stroke="var(--ink)" strokeWidth="6" className="line" /><circle className="f" cx="84" cy="168" r="13" stroke="var(--ink)" strokeWidth="2.500" /><path d="M84 160V176M76 168H92" stroke="var(--ink)" strokeWidth="3" className="line" />
    </>
  ),
  falsario: (
    <>
      {body('M10 210V152Q14 114 34 106H86Q106 114 110 152V210Z')}
      <path className="b" d="M60 24Q92 26 90 70Q90 104 76 114H44Q30 104 30 70Q28 26 60 24Z" />
      <path className="f" d="M14 62Q60 34 106 62Q84 60 60 60T14 62Z" stroke="var(--ink)" strokeWidth="2.500" style={{ filter: 'brightness(1.7)' }} /><path className="a" d="M30 50Q60 34 90 50L91 58Q60 44 29 58Z" />
      <path className="a grin" d="M40 94Q60 102 80 92Q78 108 60 109T40 94Z" /><path d="M50 97V107M60 98V109M70 97V107" stroke="var(--ink)" strokeWidth="2.500" className="line" />
      <path className="a" d="M20 142H74V174H20Z" stroke="var(--ink)" strokeWidth="2.500" transform="rotate(-8 47 158)" /><circle className="f" cx="47" cy="158" r="9" stroke="var(--ink)" strokeWidth="2.500" /><path d="M26 152L30 151M66 166L70 165" stroke="var(--ink)" strokeWidth="3" className="line" />
      <g className="tool"><path className="a" d="M92 120L106 124L98 168L88 182L86 165Z" stroke="var(--ink)" strokeWidth="2.500" /><path className="b" d="M88 182L90 170L96 171Z" style={{ stroke: 'none' }} /></g>
    </>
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
  medico: { x: 11, y: 78, r: 7.5 },
  becchino: { x: 9.5, y: 80, r: 7 },
  giornalista: { x: 11, y: 83, r: 9 },
  sensitiva: { x: 11, y: 82, r: 8 },
  notaio: { x: 11, y: 78, r: 9.5 },
  avvocato: { x: 11, y: 81, r: 7.5 },
  barista: { x: 11, y: 79, r: 8 },
  portinaia: { x: 12, y: 83, r: 9 },
  giullare: { x: 11, y: 82, r: 8 },
  cacciatore: { x: 11, y: 81, r: 7 },
  ventriloquo: { x: 14, y: 78, r: 9 },
  sabotatore: { x: 14, y: 72, r: 9 },
  falsario: { x: 14, y: 74, r: 9 },
  maniac: { x: 14, y: 76, r: 9 },
};

export function Figure({ id, dead = false }: { id: RoleId; dead?: boolean }) {
  const { x, y, r } = eyes[id];
  const sly = FACTION[id] === 'maniac';
  return (
    <svg viewBox="0 0 120 210" className={`figure is-${id}${dead ? ' dead' : ''}`} aria-hidden="true">
      {art[id]}
      {dead ? (
        <path className="cross" d={[60 - x, 60 + x].map((c) => `M${c - 6} ${y - 6}l12 12m0-12l-12 12`).join('')} />
      ) : (
        <>
          <g className="eyes">
            {[-1, 1].map((side) => (sly ? (
              <g key={side}>
                <path className="eye" d={`M${60 + side * 5} ${y + 4}Q${60 + side * 14} ${y - 4} ${60 + side * 24} ${y - 9}Q${60 + side * 25} ${y + 9} ${60 + side * 13} ${y + 9}Q${60 + side * 6} ${y + 9} ${60 + side * 5} ${y + 4}Z`} />
                <circle className="pupil" cx={60 + side * (x + 1)} cy={y + 2} r="3.6" /><circle className="pupil glint" cx={60 + side * (x + 1) - 1.3} cy={y + 0.6} r="1.1" />
              </g>
            ) : r ? <Eye key={side} x={60 + side * x} y={y} r={r} /> : <circle key={side} className="pupil" cx={60 + side * x} cy={y} r="3.6" />))}
          </g>
          {r > 0 && <path className={`lids${sly ? ' is-sly' : ''}`} d={[-1, 1].map((s) => (sly ? `M${60 + s * 6} ${y + 5}Q${60 + s * 14} ${y + 7} ${60 + s * 23} ${y - 1}` : `M${60 + s * x - r * 0.85} ${y}Q${60 + s * x} ${y + r * 0.8} ${60 + s * x + r * 0.85} ${y}`)).join('')} />}
        </>
      )}
    </svg>
  );
}
