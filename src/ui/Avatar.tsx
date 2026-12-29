import { useId, type CSSProperties, type ReactNode } from 'react';
import { Eye, FaceShade } from './Face';
import * as hero from './heroes';
import * as world from './worlds';
import type { Avatar as Look, AvatarPart, InkPart } from '../../supabase/functions/_shared/avatar.ts';

// Stessa mano dei personaggi: sagoma nera, volto nel colore di fondo, dettagli chiari.
// Ogni pezzo è una riga: k pieno nero, a pieno chiaro, f colore di fondo, i filo nero, c filo chiaro, n nero senza contorno, r rosso, h palpebra del colore del viso, l lente.
const kinds = {
  k: { className: 'b' },
  a: { className: 'a', stroke: 'var(--ink)', strokeWidth: 2.5, strokeLinejoin: 'round' },
  f: { className: 'f' },
  i: { fill: 'none', stroke: 'var(--ink)', strokeWidth: 3.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
  c: { fill: 'none', stroke: 'var(--cream)', strokeWidth: 3.5, strokeLinecap: 'round', strokeLinejoin: 'round' },
  n: { fill: 'var(--ink)' },
  r: { fill: 'var(--red)' },
  h: { fill: 'var(--field)', stroke: 'var(--ink)', strokeWidth: 2.5, strokeLinejoin: 'round' },
  l: { fill: '#ffffff1f', stroke: 'var(--ink)', strokeWidth: 3, strokeLinejoin: 'round' },
} as const;
const draw = (lines: string[]): ReactNode => lines.map((l, i) => <path key={i} d={l.slice(1)} {...kinds[l[0] as keyof typeof kinds]} />);
const { dot, both } = hero;

type Named = hero.Named;

const heroic = <T extends object>(x: T) => ({ ...x, set: 'Supereroi' });
export const HATS: Named[] = [
  { name: 'Nessuno', art: [], open: true },
  { name: 'Berretto di lana', art: ['kM33 58Q30 26 60 25T87 58Z', 'aM30 52Q60 44 90 52V62Q60 54 30 62Z', `a${dot(60, 22, 7)}`] },
  { name: 'Cappellino', art: ['kM34 58Q32 28 60 28T86 58Z', 'kM36 52Q72 44 108 58Q104 64 88 61 60 56 36 60Z', `a${dot(60, 42, 6)}`] },
  { name: 'Basco', art: ['kM30 56Q14 36 46 28 90 18 100 40 102 54 86 58 60 48 30 56Z', 'cM58 26L62 16'] },
  { name: 'Festa', art: ['aM60 2L82 54Q60 46 38 54Z', 'iM52 22L70 26M46 36L77 42', `k${dot(60, 4, 6)}`] },
  { name: 'Corona', art: ['aM34 56L30 24 46 38 60 18 74 38 90 24 86 56Q60 48 34 56Z', `n${dot(60, 42, 4)}`, `n${dot(45, 46, 3)}`, `n${dot(75, 46, 3)}`], open: true },
  { name: 'Cuoco', art: ['aM38 56V38Q22 34 28 20 38 8 50 14 60 2 72 14 86 8 92 22 96 36 82 38V56Q60 48 38 56Z', 'iM50 40V30M60 38V28M70 40V30'] },
  { name: 'Sombrero', art: ['kM42 54Q44 18 60 18T78 54Z', 'kM2 52Q30 40 60 50T118 52Q104 70 60 66T2 52Z', 'cM16 56Q60 66 104 56'] },
  { name: 'Pirata', art: ['kM16 60Q18 26 60 20 102 26 104 60 80 48 60 50T16 60Z', `a${dot(60, 34, 7)}`, 'cM48 46L72 42M48 42L72 46'] },
  { name: 'Elica', art: ['kM33 57Q32 30 60 30T87 57Q60 48 33 57Z', 'cM60 30V18', 'aM60 18Q38 8 32 18 46 24 60 18 82 8 88 18 74 24 60 18Z'] },
  { name: 'Cuffie', art: ['iM32 80Q26 34 60 34T88 80', 'kM24 72H38V96H24Q16 84 24 72ZM96 72H82V96H96Q104 84 96 72Z', 'cM28 78V90M92 78V90'], open: true },
  { name: 'Fiocco', art: ['aM60 44L34 28V58ZM60 44L86 28V58Z', `k${dot(60, 44, 7)}`], open: true },
  { name: 'Fiori', art: [`a${dot(38, 54, 8)}`, `a${dot(52, 47, 8)}`, `a${dot(68, 47, 8)}`, `a${dot(82, 54, 8)}`, ...[[38, 54], [52, 47], [68, 47], [82, 54]].map(([x, y]) => `n${dot(x, y, 3)}`)], open: true },
  { name: 'Pescatore', art: ['kM38 50L42 26Q60 20 78 26L82 50Z', 'aM40 42Q60 36 80 42L82 50Q60 44 38 50Z', 'kM38 50Q60 42 82 50L98 68Q60 52 22 68Z'] },
  { name: 'Natale', art: ['kM34 56Q38 24 66 20 98 20 104 50 86 36 80 40L86 56Z', 'aM30 52Q60 42 90 52V62Q60 53 30 62Z', `a${dot(104, 54, 7)}`] },
  { name: 'Laurea', art: ['kM38 56V38H82V56Q60 48 38 56Z', 'kM60 18L112 36 60 52 8 36Z', 'cM60 36L98 42V62', `a${dot(98, 64, 5)}`] },
  { name: 'Strega', art: ['kM38 52L54 14 74 2 70 20 82 52Z', 'aM41 44Q60 38 79 44L82 53Q60 48 38 53Z', 'kM8 58Q60 40 112 58 88 68 60 60 32 68 8 58Z'] },
  { name: 'Coniglio', art: ['kM36 50Q22 8 38 4 52 8 52 46ZM84 50Q98 8 82 4 68 8 68 46Z', 'cM40 16L44 38M80 16L76 38', 'iM34 60Q60 40 86 60'], open: true },
  { name: 'Orecchie da gatto', art: ['kM30 60L32 26 54 42ZM90 60L88 26 66 42Z', 'aM36 48L37 36 46 43ZM84 48L83 36 74 43Z', 'iM34 60Q60 40 86 60'], open: true },
  { name: 'Alloro', art: ['kM30 64Q20 40 44 32 40 44 46 48 34 50 36 60ZM90 64Q100 40 76 32 80 44 74 48 86 50 84 60Z', 'cM34 58Q32 46 42 40M86 58Q88 46 78 40'], open: true },
  { name: 'Fez', art: ['kM42 50L46 18H76L80 50Q60 44 42 50Z', 'cM60 18L88 24V40', `a${dot(88, 42, 5)}`] },
  { name: 'Casco da cantiere', art: ['aM34 54Q32 22 60 22T86 54Z', 'iM52 24V46M68 24V46', 'aM22 54Q60 42 98 54V61Q60 50 22 61Z'] },
  ...hero.HATS.map(heroic),
  ...world.HATS,
];

export const HAIR: Named[] = [
  { name: 'Rasati', art: [] },
  { name: 'Corti', art: ['kM34 80Q28 44 60 44T86 80Q82 60 60 60T34 80Z'] },
  { name: 'A punta', art: ['kM33 82L26 58 37 58 36 40 50 48 60 32 70 48 84 40 83 58 94 58 87 82Q60 56 33 82Z'] },
  { name: 'Riga di lato', art: ['kM34 84Q24 44 56 42 92 38 87 84 84 64 74 60 56 66 44 58 36 64 34 84Z'] },
  { name: 'Lunghi', back: ['kM34 60Q18 100 22 138H98Q102 100 86 60Z'], art: ['kM34 84Q26 42 60 42T86 84Q80 60 60 56 40 60 34 84Z'] },
  { name: 'Caschetto', back: ['kM32 62Q22 90 28 110H92Q98 90 88 62Z'], art: ['kM33 70Q30 42 60 42T87 70Q60 58 33 70Z'] },
  { name: 'Ricci', art: [36, 48, 60, 72, 84].map((x, i) => `k${dot(x, [62, 50, 45, 50, 62][i], 11)}`) },
  { name: 'Afro', back: [`k${dot(60, 66, 41)}`], art: ['kM34 72Q36 46 60 46T86 72Q74 58 60 58T34 72Z'] },
  { name: 'Coda alta', back: ['kM62 42Q96 6 106 44 110 74 98 92 100 58 72 52Z'], art: ['kM34 80Q30 42 60 42T86 80Q82 58 60 56 38 58 34 80Z', 'cM70 44L80 52'] },
  { name: 'Codini', back: ['kM36 56Q4 48 10 98 24 100 34 72ZM84 56Q116 48 110 98 96 100 86 72Z'], art: ['kM34 78Q32 42 60 42T86 78Q78 56 60 60 42 56 34 78Z', 'cM60 44V58'] },
  { name: 'Chignon', back: [`k${dot(60, 34, 15)}`], art: ['kM34 80Q32 44 60 44T86 80Q80 58 60 56 40 58 34 80Z'] },
  { name: 'Due chignon', back: [`k${dot(36, 42, 13)}`, `k${dot(84, 42, 13)}`], art: ['kM34 78Q32 44 60 44T86 78Q80 56 60 60 40 56 34 78Z'] },
  { name: 'Cresta', art: ['kM50 60L46 24 56 34 60 16 66 34 76 22 70 60Q60 54 50 60Z'] },
  { name: 'Ciuffo', art: ['kM34 78Q28 52 40 44 30 24 64 24 96 26 84 50 90 60 86 78 82 60 60 58T34 78Z'] },
  { name: 'Frangia', back: ['kM33 62Q20 100 26 128H94Q100 100 87 62Z'], art: ['kM33 76Q28 42 60 42T87 76L80 72 74 76 67 70 60 76 53 70 46 76 40 72Z'] },
  { name: 'Trecce', back: ['kM36 66Q20 86 28 98 18 110 28 120 22 132 30 142L38 130Q32 122 40 112 30 104 40 90ZM84 66Q100 86 92 98 102 110 92 120 98 132 90 142L82 130Q88 122 80 112 90 104 80 90Z'], art: ['kM34 82Q30 42 60 42T86 82Q80 58 60 58T34 82Z', 'cM60 44V56'] },
  { name: 'Onde', back: ['kM36 56Q12 70 24 88 10 104 26 116 20 130 34 136H86Q100 130 94 116 110 104 96 88 108 70 84 56Z'], art: ['kM34 80Q28 42 62 42 92 44 86 80 80 60 62 56 46 70 34 80Z'] },
  { name: 'Emo', art: ['kM32 92Q22 40 62 42 96 46 88 94 82 66 74 60 66 78 40 80Z'] },
  { name: 'Stempiati', art: ['kM36 88Q26 74 36 58 40 66 39 84ZM84 88Q94 74 84 58 80 66 81 84Z', 'iM54 51Q58 45 62 51'] },
  { name: 'Rasta', back: [28, 38, 82, 92].map((x) => `kM${x - 6} 60H${x + 6}V126Q${x} 134 ${x - 6} 126Z`), art: ['kM34 78Q28 40 60 40T86 78Q80 58 60 56T34 78Z', 'cM44 46L40 58M60 42V54M76 46L80 58'] },
  { name: 'Banana', art: ['kM34 80Q26 50 38 40 60 14 88 32 98 44 82 52 88 62 86 80 82 62 70 58 48 62 34 80Z', 'cM48 40Q62 28 80 38'] },
  { name: 'A scodella', art: ['kM30 78Q26 40 60 40T90 78Q60 68 30 78Z'] },
  ...hero.HAIR.map(heroic),
  ...world.HAIR,
];

/** Stanno tutti dentro il viso, senza toccare i capelli. "round" sono gli occhi che seguono il dito; "open" sparisce quando sbattono, "art" resta (occhiali, sopracciglia). */
export type Eyes = { name: string; set?: string; /** Maschera sotto gli occhi. */ mask?: string[]; round?: [x: number, y: number, r: number, side?: number]; open?: string[]; art?: string[]; /** Dove si chiudono gli occhi senza pupilla: x, y, larghezza, tratto. */ shut?: [number, number, number, ('i' | 'c')?] };
const lids = (d: (s: -1 | 1) => string) => both(d).map((x) => `i${x}`);
/** Un pezzo di palpebra che segue il bordo dell'occhio, sopra (up) o sotto il taglio. */
const lid = (x: number, y: number, r: number, cut: number, up: boolean) => both((s) => {
  const w = Math.sqrt(r * r - cut * cut);
  return `hM${60 + s * x - w} ${y + cut}A${r} ${r} 0 0 ${up ? 1 : 0} ${60 + s * x + w} ${y + cut}Z`;
});
const box = (x: number) => `lM${x + 3} 72H${x + 15}Q${x + 18} 72 ${x + 18} 75V87Q${x + 18} 90 ${x + 15} 90H${x + 3}Q${x} 90 ${x} 87V75Q${x} 72 ${x + 3} 72Z`;
export const EYES: Eyes[] = [
  { name: 'Tondi', round: [10.5, 81, 7.5] },
  { name: 'Sorpresi', round: [10.5, 82, 9], art: lids((s) => `M${60 + s * 6} 69Q${60 + s * 11} 65 ${60 + s * 16} 69`) },
  { name: 'Assonnati', round: [10.5, 81, 8], open: lid(10.5, 81, 8, 0, true) },
  { name: 'Arrabbiati', round: [10.5, 83, 7.5], art: lids((s) => `M${60 + s * 4} 76L${60 + s * 18} 70`) },
  { name: 'Preoccupati', round: [10.5, 83, 7.5], art: lids((s) => `M${60 + s * 5} 69L${60 + s * 17} 73`) },
  { name: 'Felici', art: lids((s) => `M${60 + s * 4.5} 84Q${60 + s * 11} 74 ${60 + s * 17.5} 84`) },
  { name: 'Chiusi', art: lids((s) => `M${60 + s * 4.5} 79Q${60 + s * 11} 88 ${60 + s * 17.5} 79`) },
  { name: 'Occhiolino', round: [10.5, 81, 7.5, -1], art: ['iM64 82Q70 75 77 82'] },
  { name: 'Occhiali tondi', round: [11.5, 81, 5.8], art: [...both((s) => `l${dot(60 + s * 11.5, 81, 9.6)}`), 'iM58 79Q60 77 62 79'] },
  { name: 'Occhiali quadrati', round: [11.5, 81, 5.8], art: [box(39.5), box(62.5), 'iM58 79H62'] },
  { name: 'Occhiali da sole', art: ['nM37 73Q60 70 83 73L80 87Q73 94 64 87L61 78H59L56 87Q47 94 40 87Z', 'cM43 78L47 84M68 78L72 84'] },
  { name: 'A stella', open: both((s) => `aM${60 + s * 11.5} 70l2.900 6.600 7.200.7-5.400 4.800 1.600 7.100-6.300-3.700-6.300 3.700 1.600-7.100-5.400-4.800 7.200-.7Z`), shut: [11.5, 81, 6.5] },
  { name: 'A cuore', open: both((s) => `aM${60 + s * 11.5} 91Q${50 + s * 11.5} 83 ${51.5 + s * 11.5} 76 ${56 + s * 11.5} 71 ${60 + s * 11.5} 77 ${64 + s * 11.5} 71 ${68.5 + s * 11.5} 76 ${70 + s * 11.5} 83 ${60 + s * 11.5} 91Z`), shut: [11.5, 81, 6.5] },
  { name: 'Benda', round: [10.5, 81, 7.5, 1], art: ['iM38 68L83 90', 'nM39 73H59Q59 91 49 91T39 73Z'] },
  { name: 'Monocolo', round: [10.5, 81, 6.5], art: [`l${dot(70.5, 81, 10)}`, 'cM80 85Q86 98 82 112'] },
  { name: 'Ciglia', round: [10.5, 82, 7.5], art: lids((s) => `M${60 + s * 15} 75.500L${60 + s * 18.5} 71M${60 + s * 17.5} 79L${60 + s * 21} 76`) },
  { name: 'Mascherina', mask: ['nM36 73Q60 67 84 73 85 91 72 91 63 90 60 84 57 90 48 91 35 91 36 73Z'], open: both((s) => `a${dot(60 + s * 11.5, 80.5, 5)}`), shut: [11.5, 80, 5, 'c'] },
  { name: 'Puntini', open: both((s) => `n${dot(60 + s * 10, 81, 3.8)}`), shut: [10, 81, 5] },
  { name: 'Sospettosi', round: [10.5, 81, 8], open: [...lid(10.5, 81, 8, -3, true), ...lid(10.5, 81, 8, 4, false)] },
  { name: 'Storditi', art: lids((s) => `M${60 + s * 11 - 5.5} 75.500l11 11m0-11l-11 11`) },
  ...hero.EYES.map(heroic),
  ...world.EYES,
];

export const MOUTHS: Named[] = [
  { name: 'Sorriso', art: ['iM51 98Q60 106 69 98'] },
  { name: 'Seria', art: ['iM52 100H68'] },
  { name: 'Triste', art: ['iM51 103Q60 95 69 103'] },
  { name: 'Risata', art: ['nM46 95H74Q72 108 60 108T46 95Z', 'aM49 95H71V99H49Z'] },
  { name: 'Mezzo sorriso', art: ['iM51 101Q62 104 70 95'] },
  { name: 'Stupita', art: [`n${dot(60, 101, 5)}`] },
  { name: 'Linguaccia', art: ['iM48 97H72', 'aM57 97H69V104Q63 111 57 104Z'] },
  { name: 'Denti stretti', art: ['aM47 94H73V104H47Z', 'iM54 94V104M60 94V104M66 94V104'] },
  { name: 'Baffi', art: ['kM60 92Q48 86 38 97 50 103 60 97 70 103 82 97 72 86 60 92Z', 'iM55 104H65'] },
  { name: 'Baffi arricciati', art: ['iM60 95Q50 90 44 97 38 100 36 92M60 95Q70 90 76 97 82 100 84 92', 'iM56 103H64'] },
  { name: 'Barba', art: ['kM35 86Q34 116 60 120 86 116 85 86 76 94 60 92 44 94 35 86Z', 'cM53 102Q60 107 67 102'] },
  { name: 'Barba lunga', art: ['kM35 86Q30 134 60 148 90 134 85 86 76 94 60 92 44 94 35 86Z', 'cM53 101Q60 106 67 101'] },
  { name: 'Pizzetto', art: ['iM52 96H68', 'kM52 102H68L60 118Z'] },
  { name: 'Vampiro', art: ['iM47 95Q60 102 73 95', 'aM51 97L54 106 57 98ZM63 98L66 106 69 97Z'] },
  { name: 'Labbra', art: ['nM48 99Q55 91 60 95 65 91 72 99 60 112 48 99Z', 'cM51 99H69'] },
  { name: 'Ondulata', art: ['iM47 100Q51 95 55 100T63 100 71 100'] },
  { name: 'Bacio', art: ['iM58 94Q66 95 60 99 66 103 58 105'] },
  { name: 'Fischio', art: [`i${dot(63, 100, 3)}`, 'cM76 94L82 90M78 100H85'] },
  { name: 'Cerotto', art: ['aM46 96L72 92 74 102 48 106Z', 'iM56 97L64 101M64 96L57 102'] },
  { name: 'Rosa tra i denti', art: ['iM40 100H78', 'aM74 100Q78 88 88 92 98 98 90 106 78 110 74 100Z', 'iM80 98Q86 94 88 101'] },
  ...hero.MOUTHS.map(heroic),
  ...world.MOUTHS,
];

const { BODY } = hero;
export const WEAR: Named[] = [
  { name: 'Maglietta', art: [BODY, 'cM44 108Q60 124 76 108'] },
  { name: 'Camicia', art: [BODY, 'aM42 107L60 122 50 134 36 110ZM78 107L60 122 70 134 84 110Z', `a${dot(60, 138, 3)}`] },
  { name: 'Giacca e cravatta', art: [BODY, 'aM42 107H78L60 152Z', 'nM54 112H66L62 122 66 142 60 150 54 142 58 122Z'] },
  { name: 'Papillon', art: [BODY, 'aM40 108H80L62 160H58Z', 'nM60 117L44 108V128ZM60 117L76 108V128Z'] },
  { name: 'A righe', art: [BODY, 'cM16 128H104M10 142H110'] },
  { name: 'Dolcevita', art: [BODY, 'aM44 100H76V116Q60 122 44 116Z', 'iM52 103V114M60 104V116M68 103V114'] },
  { name: 'Felpa', art: [BODY, 'aM34 112Q40 100 50 106 60 126 70 106 80 100 86 112 76 130 60 130T34 112Z', 'cM54 130V146M66 130V146'] },
  { name: 'A pois', art: [BODY, ...[[28, 126], [44, 140], [60, 126], [76, 140], [92, 126], [18, 144], [102, 144]].map(([x, y]) => `a${dot(x, y, 4)}`)] },
  { name: 'Salopette', art: [BODY, 'aM38 132H82V210H38ZM32 111L42 108 48 134H38ZM88 111L78 108 72 134H82Z', `n${dot(43, 137, 3)}`, `n${dot(77, 137, 3)}`] },
  { name: 'Collana di perle', art: [BODY, ...[[40, 114], [47, 121], [55, 125], [65, 125], [73, 121], [80, 114]].map(([x, y]) => `a${dot(x, y, 4)}`)] },
  { name: 'Sciarpa', art: [BODY, 'aM34 104Q60 118 86 104L90 118Q60 134 30 118ZM70 122L88 118 92 156H76Z', 'iM78 148H90M44 112L42 122M60 116V126'] },
  { name: 'Mantello', art: ['kM0 210Q0 120 26 92L44 112H76L94 92Q120 120 120 210Z', 'aM44 110H76L68 124H52Z', `n${dot(60, 116, 4)}`] },
  { name: 'Hawaiana', art: [BODY, 'aM42 107L60 128 46 134 34 110ZM78 107L60 128 74 134 86 110Z', 'aM24 130q8-8 8 0 9 0 3 6 2 9-6 5-8 4-7-5-7-3 2-6ZM88 134q8-8 8 0 9 0 3 6 2 9-6 5-8 4-7-5-7-3 2-6Z'] },
  { name: 'Lupetto e medaglione', art: [BODY, 'cM40 110L60 138 80 110', `a${dot(60, 142, 8)}`] },
  { name: 'Canottiera', art: ['fM10 210V146Q14 114 44 107H76Q106 114 110 146V210Z', 'kM36 210V128L42 108H50Q60 130 70 108H78L84 128V210Z'] },
  { name: 'Marinaio', art: [BODY, 'aM32 109L44 106 60 130 76 106 88 109 84 130 60 142 36 130Z', 'iM40 126L60 136 80 126', 'nM60 130L50 140 60 150 70 140Z'] },
  { name: 'Smoking', art: [BODY, 'aM44 107H76L66 168H54Z', 'kM42 107L56 130 40 148 30 112ZM78 107L64 130 80 148 90 112Z', 'nM60 114L50 108V122ZM60 114L70 108V122Z'] },
  { name: 'Maglione a rombi', art: [BODY, 'aM30 122L42 138 30 154 18 138ZM60 122L72 138 60 154 48 138ZM90 122L102 138 90 154 78 138Z', 'cM46 108Q60 118 74 108'] },
  { name: 'Supereroe', art: ['kM0 210Q6 130 28 100L92 100Q114 130 120 210Z', 'fM22 210V140Q26 114 44 107H76Q94 114 98 140V210Z', 'aM40 122H80L60 154Z', 'nM56 128H72L64 134H68L54 148 58 137H53Z'] },
  { name: 'Scheletro', art: [BODY, 'cM60 114V160M42 122H78M36 134H84M40 146H80'] },
  ...hero.WEAR.map(heroic),
  ...world.WEAR,
];

/** Colori di fondo: nessuno è quello di un ruolo. */
export const COLORS = [['Pesca', '#ffb78a'], ['Menta', '#8fe3b4'], ['Cielo', '#a5cdfd'], ['Lilla', '#cdbcff'], ['Limone', '#f7e08c'], ['Rosa', '#ffb0cf'], ['Sabbia', '#dcc7ab'], ['Ghiaccio', '#bfe9ea'], ['Corallo', '#ff8d7a'], ['Albicocca', '#ffd2a1'], ['Fragola', '#ff86a0'], ['Orchidea', '#f2a3e6'], ['Glicine', '#b39dff'], ['Pervinca', '#aab4ff'], ['Mare', '#62b8e8'], ['Laguna', '#7fe5dc'], ['Smeraldo', '#5fcb85'], ['Pistacchio', '#c4e08f'], ['Senape', '#dcb743'], ['Zucca', '#f29a3d'], ['Terracotta', '#d98a66'], ['Cipria', '#ecc7c0'], ['Nebbia', '#c3c7cf'], ['Panna', '#fff0d6']] as const;
const TINTS = [['Nero', 'var(--ink)'], ['Castano', '#6b3a22'], ['Rame', '#a8481c'], ['Biondo', '#d9982b'], ['Argento', '#958d88'], ['Rosso', '#b3202e'], ['Arancio', '#d9580f'], ['Verde', '#23703a'], ['Oliva', '#6b7020'], ['Petrolio', '#0f6a70'], ['Azzurro', '#2f7fc4'], ['Blu', '#25429c'], ['Viola', '#5b2a91'], ['Magenta', '#a81f78'], ['Rosa', '#dc4f88'], ['Vinaccia', '#5f1230']] as const;
const FACES = [['Come lo sfondo', ''], ['Porcellana', '#ffe6d3'], ['Avorio', '#f8d0ae'], ['Miele', '#e8b184'], ['Ambra', '#d0915f'], ['Nocciola', '#b87848'], ['Cannella', '#a0653a'], ['Alieno', '#9adf6a'], ['Marziano', '#74b4ff'], ['Fantasma', '#eceaf2'], ['Zucchero filato', '#ff9fd0'], ['Lava', '#ff7a4d'], ['Sirena', '#5fd9c8'], ['Ametista', '#bb93ff'], ['Ombra', '#6a6472']] as const;
export const PALETTES: Record<InkPart, readonly (readonly [name: string, color: string])[]> = { hatInk: TINTS, hairInk: TINTS, wearInk: TINTS, face: FACES };
export const LABELS: Record<AvatarPart, { title: string; names: readonly string[]; /** Il mondo di ogni pezzo, vuoto per quelli di sempre. */ sets?: readonly (string | undefined)[] }> = {
  hat: { title: 'Cappello', names: HATS.map((x) => x.name), sets: HATS.map((x) => x.set) },
  hair: { title: 'Capelli', names: HAIR.map((x) => x.name), sets: HAIR.map((x) => x.set) },
  eyes: { title: 'Occhi', names: EYES.map((x) => x.name), sets: EYES.map((x) => x.set) },
  mouth: { title: 'Bocca', names: MOUTHS.map((x) => x.name), sets: MOUTHS.map((x) => x.set) },
  wear: { title: 'Vestiti', names: WEAR.map((x) => x.name), sets: WEAR.map((x) => x.set) },
  color: { title: 'Sfondo', names: COLORS.map(([name]) => name) },
};

/** Il volto che ogni giocatore si è costruito. */
export const tint = (look: Look) => (COLORS[look.color] ?? COLORS[0])[1];

/** Luce e ombra di un pezzo, ritagliate sulla sua sagoma. */
const Volume = ({ id, lines, children }: { id: string; lines?: string[]; children: ReactNode }) => {
  const solid = lines?.filter((l) => 'kaf'.includes(l[0])) ?? [];
  return solid.length ? <><clipPath id={id}>{solid.map((l, i) => <path key={i} d={l.slice(1)} />)}</clipPath><g clipPath={`url(#${id})`}>{children}</g></> : null;
};
/** Ognuno sbatte gli occhi per conto suo, sempre con lo stesso ritmo. */
const rhythm = (look: Look): CSSProperties => {
  const n = look.hat * 7 + look.hair * 13 + look.eyes * 5 + look.mouth * 11 + look.wear * 3 + look.color;
  return { ['--blink' as string]: `${4 + (n % 9) * 0.4}s`, ['--wait' as string]: `${-(n % 13) * 0.55}s` };
};

/** Va rimontato quando cambiano gli occhi: occhi e palpebre devono partire nello stesso istante, o le palpebre si vedono sugli occhi aperti. */
function Gaze({ look }: { look: Look }) {
  const { mask, round, open, art, shut } = EYES[look.eyes] ?? EYES[0];
  const [x, y, r, only] = round ?? [0, 0, 0];
  const at = round ? { x, y, w: r, k: 'i' } : shut && { x: shut[0], y: shut[1], w: shut[2], k: shut[3] ?? 'i' };
  const sides = [-1, 1].filter((s) => !only || only === s);
  return (
    <g style={rhythm(look)}>
      {mask && draw(mask)}
      <g className="eyes">
        {round && sides.map((s) => <Eye key={s} x={60 + s * x} y={y} r={r} />)}
        {open && draw(open)}
      </g>
      {at && <g className="lids">{draw(sides.map((s) => `${at.k}M${60 + s * at.x - at.w * 0.85} ${at.y}Q${60 + s * at.x} ${at.y + at.w * 0.8} ${60 + s * at.x + at.w * 0.85} ${at.y}`))}</g>}
      {art && draw(art)}
    </g>
  );
}

export function Avatar({ look, dead = false, className = '' }: { look: Look; dead?: boolean; className?: string }) {
  const hat = HATS[look.hat] ?? HATS[0];
  const hair = HAIR[look.hair] ?? HAIR[0];
  const wear = WEAR[look.wear] ?? WEAR[0];
  const id = useId();
  // Ogni pezzo può avere la sua tinta: il nero di quel pezzo diventa il colore scelto.
  const dye = (k: 'hatInk' | 'hairInk' | 'wearInk') => (look[k] ? { ['--ink' as string]: TINTS[look[k]]?.[1] } : undefined);
  const face = look.face && FACES[look.face] ? { ['--field' as string]: FACES[look.face][1] } : undefined;
  // Sotto un cappello chiuso i capelli escono solo dai lati, seguendo la testa.
  const under = hat.open ? undefined : `url(#${id}u)`;
  return (
    <span className={`portrait${dead ? ' is-dead' : ''} ${className}`} style={{ ['--field' as string]: tint(look) }} aria-hidden="true">
      <svg viewBox="-12 -5 144 144">
        <defs><clipPath id={`${id}u`}><path d="M-20 210V84Q24 78 32 62 42 53 60 53T88 62Q96 78 140 84V210Z" /></clipPath></defs>
        {hair.back && <g style={dye('hairInk')} clipPath={under}>{draw(hair.back)}</g>}
        <g style={dye('wearInk')}>{draw(wear.art)}<Volume id={`${id}w`} lines={wear.art}><path className="glow" d="M12 160Q14 118 44 112" /><path className="shade" d="M76 100H130V210H84Q92 140 76 100Z" /></Volume></g>
        <ellipse className="shade" cx="60" cy="110" rx="17" ry="7" />
        <g style={face}><ellipse className="f" cx="60" cy="80" rx="24" ry="29" /><FaceShade fringe={look.hair > 0 || look.hat > 0} /></g>
        <g className="locks" style={dye('hairInk')} clipPath={under}>{draw(hair.art)}<Volume id={`${id}h`} lines={hair.art}><path className="glow" d="M40 62Q44 48 62 46" /></Volume></g>
        <g style={face}>{draw((MOUTHS[look.mouth] ?? MOUTHS[0]).art)}</g>
        <g style={face}>{dead ? <path d={[-1, 1].map((s) => `M${60 + s * 11 - 6} 75l12 12m0-12l-12 12`).join('')} {...kinds.i} strokeWidth="5" /> : <Gaze key={look.eyes} look={look} />}</g>
        <g style={dye('hatInk')}>{draw(hat.art)}<Volume id={`${id}c`} lines={hat.art}><path className="shade" d="M70-10H130V80H78Q84 30 70-10Z" /><path className="glow" d="M36 54Q38 30 54 24" /></Volume></g>
      </svg>
    </span>
  );
}
