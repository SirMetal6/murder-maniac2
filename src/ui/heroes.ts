import type { Eyes } from './Avatar';

// Il guardaroba da supereroe. Personaggi nostri: il genere si riconosce, ma forme, nomi, simboli e colori sono originali. Le lettere davanti ai tracciati sono spiegate in Avatar.tsx.
export type Named = { name: string; /** Il mondo da cui arriva. */ set?: string; art: string[]; back?: string[]; /** Cappello che lascia vedere i capelli in cima. */ open?: boolean };
export const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
export const both = (f: (side: -1 | 1) => string) => [f(-1), f(1)];
export const BODY = 'kM8 210V146Q10 112 42 107H78Q110 112 112 146V210Z';
export const CAPE = 'kM0 210Q2 124 26 98L44 108H76L94 98Q118 124 120 210Z';
/** Copre la testa e le guance, e lascia fuori occhi e bocca. */
export const COWL = 'kM33 98Q30 26 60 26T87 98L79 92Q83 74 73 68 66 65 60 71 54 65 47 68 37 74 41 92Z';
export const star = (x: number, y: number, r: number) => `M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5, q = i % 2 ? r * 0.42 : r; return `${(x + q * Math.sin(a)).toFixed(1)} ${(y - q * Math.cos(a)).toFixed(1)}`; }).join('L')}Z`;
/** Un punto a destra e il suo specchio. */
export const X = (s: number, x: number) => 60 + s * x;

export const HATS: Named[] = [
  { name: 'Gufo', art: [...both((s) => `kM${X(s, 20)} 34Q${X(s, 34)} 34 ${X(s, 46)} 16 ${X(s, 44)} 44 ${X(s, 27)} 58Z`), COWL, 'aM60 74L53 60 60 52 67 60Z', ...both((s) => `cM${X(s, 6)} 50Q${X(s, 14)} 42 ${X(s, 24)} 46`)] },
  { name: 'Elmo alato', art: ['aM34 62Q32 24 60 24T86 62Q60 50 34 62Z', 'iM60 25V52M36 50Q60 40 84 50', ...both((s) => `aM${X(s, 25)} 58Q${X(s, 24)} 40 ${X(s, 34)} 28 ${X(s, 40)} 14 ${X(s, 52)} 6 ${X(s, 53)} 18 ${X(s, 47)} 26 ${X(s, 52)} 28 ${X(s, 45)} 38 ${X(s, 47)} 42 ${X(s, 38)} 50 ${X(s, 34)} 58 ${X(s, 25)} 58Z`)] },
  { name: 'Grandi corna', art: [...both((s) => `aM${X(s, 12)} 40Q${X(s, 48)} 42 ${X(s, 44)} -2 ${X(s, 34)} 24 ${X(s, 10)} 24Z`), 'kM33 92Q30 26 60 26T87 92L80 84 78 62 66 58 60 70 54 58 42 62 40 84Z', 'cM44 52L60 58 76 52'] },
  { name: 'Velocista', art: [COWL, ...both((s) => `aM${X(s, 24)} 44H${X(s, 48)}L${X(s, 40)} 50H${X(s, 25)}ZM${X(s, 25)} 56H${X(s, 42)}L${X(s, 35)} 62H${X(s, 26)}Z`), 'cM50 36H70M54 44H66'] },
  { name: 'Lince', art: [...both((s) => `kM${X(s, 27)} 52L${X(s, 32)} 14 ${X(s, 8)} 34Z`), COWL, ...both((s) => `cM${X(s, 32)} 14L${X(s, 36)} 4`), ...[[48, 42], [60, 36], [72, 42], [54, 52], [66, 52]].map(([x, y]) => `a${dot(x, y, 2.6)}`)] },
  { name: 'Casco a pressione', art: ['kM30 98Q26 22 60 22T90 98L80 94V70Q60 58 40 70V94Z', `a${dot(60, 42, 10)}`, `n${dot(60, 42, 5)}`, 'cM60 42L65 36M36 60V84M84 60V84', `a${dot(32, 78, 6)}`, `a${dot(88, 78, 6)}`] },
  { name: 'Tiara lunare', art: ['aM35 62Q60 48 85 62L84 69Q60 56 36 69Z', 'aM52 34Q46 54 62 56 74 54 74 40 68 48 60 46 52 44 52 34Z'], open: true },
  { name: 'Arciere', art: ['kM26 106Q22 26 60 10 98 26 94 106L82 96Q88 60 60 54 32 60 38 96Z', 'cM60 16V46'] },
  { name: 'Magnetico', art: ['kM32 104Q28 20 60 20T88 104L77 96 80 70 64 64V84L60 90 56 84V64L40 70 43 96Z', 'cM42 62Q46 40 60 34 74 40 78 62'] },
  { name: 'Tasso', art: [COWL, 'aM54 27H66L70 64 60 71 50 64Z', ...both((s) => `k${dot(X(s, 25), 38, 8)}`), ...both((s) => `a${dot(X(s, 25), 38, 3)}`)] },
  { name: 'Formica', art: ['iM46 30Q42 10 30 6M74 30Q78 10 90 6', `a${dot(30, 6, 5)}`, `a${dot(90, 6, 5)}`, 'kM32 98Q26 24 60 24T88 98L80 92V74Q60 58 40 74V92Z', `a${dot(60, 42, 7)}`, 'cM40 58V44M80 58V44'] },
  { name: 'Corallo', art: ['aM34 62L28 34 38 44 40 22 49 40 60 12 71 40 80 22 82 44 92 34 86 62Q60 50 34 62Z', `n${dot(60, 44, 4)}`, 'iM44 52V46M76 52V46'], open: true },
  { name: 'In fiamme', art: ['aM32 72Q18 48 34 34 34 44 40 46 36 24 54 8 52 24 60 28 66 18 64 2 84 16 80 40 88 38 88 30 102 52 88 72 80 54 60 54T32 72Z', 'iM48 48Q48 36 56 30M66 48Q74 42 71 32'] },
  { name: 'Bombetta', art: ['kM36 52Q34 20 60 20T84 52Z', 'kM20 54Q60 38 100 54 80 66 60 58 40 66 20 54Z', 'cM38 44Q60 36 82 44', 'aM76 40L88 22 92 38Z'] },
  { name: 'Cilindro', art: ['kM40 52L38 6Q60 0 82 6L80 52Z', 'aM39.500 40Q60 34 80.500 40V51Q60 45 40 51Z', 'kM22 52Q60 40 98 52 86 64 60 58 34 64 22 52Z'] },
  { name: 'Corona di ferro', art: ['kM31 98Q28 34 60 34T89 98L80 92V72H40V92Z', 'aM30 54L26 26 40 38 48 18 60 34 72 18 80 38 94 26 90 54Z', 'iM40 66H80M60 54V66'] },
];

export const HAIR: Named[] = [
  { name: 'Ricciolo', art: ['kM34 80Q26 42 58 38 94 34 86 80 84 62 72 54 52 60 40 58 36 66 34 80Z', 'iM56 54Q48 62 54 67 61 68 59 62'] },
  { name: 'Selvaggi', art: ['kM34 100Q24 70 34 54L22 26 46 38Q60 32 74 38L98 26 86 54Q96 70 86 100L82 80 80 62 60 56 40 62 38 80Z'] },
  { name: 'Ciocca chiara', back: ['kM36 54Q8 84 20 134L36 126 40 80ZM84 54Q112 84 100 134L84 126 80 80Z'], art: ['kM34 84Q28 40 62 40T86 84Q82 60 64 52 40 58 34 84Z', 'aM60 42Q36 44 33 88L30 104Q42 92 42 72 48 58 64 53Z'] },
  { name: 'Dio del tuono', back: ['kM34 56Q14 88 22 140L42 132 40 80ZM86 56Q106 88 98 140L78 132 80 80Z'], art: ['kM34 86Q26 40 60 40T86 86Q82 60 60 50 38 60 34 86Z', 'aM32 84L40 86 38 92 41 98 38 104 40 110 35 118 30 110 33 104 29 98 32 92Z'] },
  { name: 'Arlecchina', back: ['kM36 52Q6 34 4 78L10 104 24 92 34 70ZM84 52Q114 34 116 78L110 104 96 92 86 70Z', 'aM4 78L10 110 24 92Q14 90 4 78ZM116 78L110 110 96 92Q106 90 116 78Z'], art: ['kM34 78Q32 42 60 42T86 78Q80 58 70 62L64 54 58 64 50 56 42 64Q36 66 34 78Z', 'cM60 44V52'] },
  { name: 'Rampicante', back: ['kM36 54Q8 72 20 92 8 108 22 122 16 136 34 140H86Q104 136 98 122 112 108 100 92 112 72 84 54Z'], art: ['kM34 82Q28 42 60 42T86 82Q80 60 62 56 44 60 34 82Z', ...[[36, 58, -1], [48, 46, -1], [72, 46, 1], [84, 58, 1]].map(([x, y, s]) => `aM${x} ${y}q${s * 4}-12 ${s * 14}-10q${s * 1} 11 ${-s * 14} 10Z`)] },
  { name: 'Saetta', art: ['kM34 82Q28 56 42 48L22 40 48 34 40 14 62 28 74 4 76 30 104 22 84 44 98 52 86 58V82Q80 58 60 58T34 82Z'] },
  { name: 'All’indietro', back: ['kM36 56Q22 78 30 104L40 96 38 70ZM84 56Q98 78 90 104L80 96 82 70Z'], art: ['kM35 72Q30 38 60 36T85 72Q76 54 60 52T35 72Z', 'cM46 44L42 56M56 40L54 50M66 40L68 50M75 45L79 56'] },
];

const lenses = (d: (s: -1 | 1) => string) => both(d).map((x) => `a${x}`);
export const EYES: Eyes[] = [
  { name: 'Domino', mask: ['nM34 74Q46 66 60 73 74 66 86 74 86 90 73 91 64 90 60 84 56 90 47 91 34 90 34 74Z'], open: lenses((s) => `M${X(s, 5)} 83Q${X(s, 9)} 75 ${X(s, 19)} 76 ${X(s, 17)} 87 ${X(s, 5)} 83Z`), shut: [12, 81, 6, 'c'] },
  { name: 'Lenti', open: both((s) => `aM${X(s, 3)} 88Q${X(s, 5)} 72 ${X(s, 21)} 68 ${X(s, 24)} 84 ${X(s, 14)} 91 ${X(s, 7)} 92 ${X(s, 3)} 88Z`), art: both((s) => `iM${X(s, 3)} 88Q${X(s, 5)} 72 ${X(s, 21)} 68 ${X(s, 24)} 84 ${X(s, 14)} 91 ${X(s, 7)} 92 ${X(s, 3)} 88Z`), shut: [12, 81, 7] },
  { name: 'Visore', art: ['nM34 74Q60 68 86 74L84 89Q60 94 36 89Z', 'aM41 78Q60 74 79 78V84Q60 88 41 84Z'] },
  { name: 'Fessure luminose', open: lenses((s) => `M${X(s, 3)} 82L${X(s, 19)} 76 ${X(s, 18)} 85 ${X(s, 5)} 87Z`), art: both((s) => `iM${X(s, 3)} 76L${X(s, 20)} 70`), shut: [11, 81, 6.5] },
  { name: 'Chiazze', mask: both((s) => `nM${X(s, 3)} 80Q${X(s, 8)} 68 ${X(s, 20)} 69 ${X(s, 25)} 82 ${X(s, 17)} 93 ${X(s, 5)} 92 ${X(s, 3)} 80Z`), open: lenses((s) => `M${X(s, 7)} 84Q${X(s, 12)} 76 ${X(s, 18)} 79 ${X(s, 15)} 87 ${X(s, 7)} 84Z`), shut: [12.5, 81, 5, 'c'] },
  { name: 'Lanterna', mask: ['nM36 78Q36 68 48 70L60 76 72 70Q84 68 84 78 84 92 72 92 64 92 60 86 56 92 48 92 36 92 36 78Z'], round: [11, 81, 6.5] },
  { name: 'Bionico', round: [10.5, 81, 7.5, -1], art: ['nM60 70L82 62 86 80 82 96 66 94Z', `a${dot(71.5, 81, 7)}`, `n${dot(71.5, 81, 3)}`, 'cM64 74L60 70M78 90L82 95'] },
  { name: 'Terzo occhio', round: [10.5, 83, 7], art: ['aM49 66Q60 56 71 66 60 74 49 66Z', `n${dot(60, 66, 3.2)}`] },
];

export const MOUTHS: Named[] = [
  { name: 'Punti croce', art: ['iM44 96L50 103M50 96L44 103M57 98L63 105M63 98L57 105M70 96L76 103M76 96L70 103'] },
  { name: 'Ghigno', art: ['nM42 92Q60 100 78 92 76 108 60 109T42 92Z', 'aM46 96Q60 102 74 96 72 105 60 105T46 96Z', 'iM53 99V104M60 100V105M67 99V104M42 92L38 87M78 92L82 87'] },
  { name: 'Respiratore', art: ['kM38 90Q60 98 82 90L84 104Q72 120 60 118T36 104Z', 'cM48 98V108M56 100V112M64 100V112M72 98V108', `a${dot(37, 98, 5)}`, `a${dot(83, 98, 5)}`] },
  { name: 'Griglia', art: ['aM42 93H78L74 106 66 112H54L46 106Z', 'iM51 97V104M57 97V107M63 97V107M69 97V104'] },
  { name: 'Cucita', art: ['iM45 97Q60 107 75 97M50 95L48 104M56 98L55 107M64 98L65 107M70 95L72 104'] },
  { name: 'Zanne e lingua', art: ['nM40 90Q60 98 80 90 82 110 60 112T40 90Z', 'aM43 93L48 101 52 95 57 104 60 96 63 104 68 95 72 101 77 93Q60 100 43 93Z', 'aM58 105Q68 102 70 112 74 126 64 128 66 116 58 112Z'] },
  { name: 'Magnate', art: ['kM60 91Q50 90 44 97L54 96H66L76 97Q70 90 60 91Z', 'iM54 101H66', 'kM50 104L56 108H64L70 104 66 114 60 118 54 114Z'] },
  { name: 'Ninja', art: ['kM36 88Q60 96 84 88L82 104Q72 116 60 116T38 104Z', 'cM44 98Q60 104 76 98'] },
  { name: 'Mascella quadra', art: ['iM52 97Q62 101 70 95M42 98L46 106M78 98L74 106M60 104V107'] },
];

export const WEAR: Named[] = [
  { name: 'Falena', art: [BODY, 'aM60 126Q36 108 26 126 32 140 52 138 44 150 60 146 76 150 68 138 88 140 94 126 84 108 60 126Z', `n${dot(40, 128, 3.5)}`, `n${dot(80, 128, 3.5)}`, 'iM60 122V148'] },
  { name: 'Luna', art: [CAPE, 'aM54 116Q40 134 58 146 74 148 80 134 66 140 58 132 52 126 54 116Z', `a${dot(72, 122, 3)}`] },
  { name: 'Armatura', art: [BODY, 'aM12 130Q18 112 42 108L48 122 30 148ZM108 130Q102 112 78 108L72 122 90 148Z', 'aM60 118L71 124V137L60 143 49 137V124Z', 'iM55 131H65M60 126V136M30 148H90'] },
  { name: 'Scudo', art: [BODY, 'aM40 116H80V132Q76 148 60 154 44 148 40 132Z', 'nM56 122H64V130H74V138H64V148H56V138H46V130H56Z'] },
  { name: 'Scia', art: [BODY, 'aM22 120H70L64 127H28ZM34 132H88L82 139H40ZM22 144H72L66 151H28Z'] },
  { name: 'Guerriera', art: ['fM10 210V146Q14 114 44 107H76Q106 114 110 146V210Z', 'kM26 210V126L36 116 48 126 60 122 72 126 84 116 94 126V210Z', 'cM60 122V160M40 136L60 146 80 136', 'iM18 140H26M94 140H102'] },
  { name: 'Stregone', art: ['kM0 210Q4 130 20 96L30 82 46 108H74L90 82 100 96Q116 130 120 210Z', 'cM46 112L60 126 74 112', `a${star(60, 137, 11)}`, `a${dot(28, 132, 3)}`, `a${dot(92, 132, 3)}`, `a${dot(38, 146, 3)}`, `a${dot(82, 146, 3)}`] },
  { name: 'Lampada', art: [BODY, 'aM44 107H76L92 114 76 126H44L28 114Z', 'aM52 130H68L72 146 60 154 48 146Z', 'iM60 136V146M55 141H65'] },
  { name: 'Collana di zanne', art: [BODY, 'cM38 109Q60 130 82 109', ...[[40, 113], [48, 119], [56, 122], [64, 122], [72, 119], [80, 113]].map(([x, y]) => `aM${x - 4} ${y - 2}H${x + 4}L${x} ${y + 12}Z`)] },
  { name: 'Muscoli', art: ['fM0 210V146Q2 106 42 105H78Q118 106 120 146V210Z', 'iM60 118V160M30 122Q40 140 58 134M90 122Q80 140 62 134M14 138Q22 128 26 116M106 138Q98 128 94 116M48 148H72'] },
  { name: 'Bandoliera', art: [BODY, 'aM26 112L38 108 96 158H76Z', ...[[42, 122], [54, 132], [66, 142]].map(([x, y]) => `n${dot(x, y, 3.2)}`)] },
  { name: 'Pagliaccio', art: [BODY, 'aM44 107H76L60 160Z', 'kM42 107L58 132 40 156 24 114ZM78 107L62 132 80 156 96 114Z', 'aM60 116L46 108V126ZM60 116L74 108V126Z', ...[[86, 134], [92, 140], [86, 146], [80, 140]].map(([x, y]) => `a${dot(x, y, 4.5)}`), `n${dot(86, 140, 3)}`] },
  { name: 'Faretra', art: ['iM88 112L104 70M96 114L114 76', 'aM100 74L98 62 106 58 110 68ZM110 80L108 68 116 64 120 74Z', BODY, 'aM30 112L38 108 96 156 88 164Z', 'cM46 108L60 120 74 108'] },
  { name: 'Scaglie', art: [BODY, ...[[122, [36, 52, 68, 84]], [132, [28, 44, 60, 76, 92]], [142, [36, 52, 68, 84]]].map(([y, xs]) => `c${(xs as number[]).map((x) => `M${x - 8} ${y}q8 11 16 0`).join('')}`), 'aM44 106H76L68 114H52Z'] },
  { name: 'Melma', art: [BODY, 'aM34 106Q60 120 86 106L96 118V136Q92 146 88 136V130Q82 122 78 132V150Q73 160 68 150V136Q62 126 56 136V142Q51 152 46 142V130Q40 122 36 132V140Q30 148 26 138V116Z'] },
  { name: 'Tempesta', art: [CAPE, 'aM34 124Q36 112 48 116 56 106 68 114 84 110 86 124 88 134 76 134H42Q34 132 34 124Z', 'aM60 134L50 146H58L54 158 70 142H62L66 134Z'] },
  { name: 'Manto di ferro', art: [CAPE, 'aM16 124L36 106 48 118 34 140ZM104 124L84 106 72 118 86 140Z', 'cM46 120Q60 134 74 120M46 126Q60 142 74 126', `n${dot(33, 122, 3)}`, `n${dot(87, 122, 3)}`] },
];
