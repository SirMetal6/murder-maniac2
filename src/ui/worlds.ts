import type { Eyes } from './Avatar';
import { BODY, both, CAPE, dot, star, X, type Named } from './heroes';

// Altri mondi per l'avatar: giochi di carte, picchiaduro rock, mostriciattoli, città al neon, compagnie di avventurieri. Pezzi nostri: il genere si riconosce, i personaggi sono originali.
const inSet = <T extends { name: string }>(set: string, list: T[]) => list.map((x) => ({ ...x, set }));
const [CARDS, ROCK, PETS, NEON, QUEST, FIGHT] = ['Duellanti', 'Rock e spade', 'Mostriciattoli', 'Città al neon', 'Avventurieri', 'Arti marziali'];

export const HATS: Named[] = [
  ...inSet(CARDS, [
    { name: 'Mago oscuro', art: ['kM34 58Q30 36 48 20L74 -2 82 10 76 22Q90 40 86 58Q60 44 34 58Z', 'aM28 62Q60 42 92 62L86 70Q60 54 34 70Z', 'cM50 30Q62 34 74 28M44 42Q60 44 80 40', `n${dot(60, 57, 4)}`] },
    { name: 'Diadema', art: ['aM34 60Q60 42 86 60L84 68Q60 52 36 68Z', 'aM60 34L76 56 60 66 44 56Z', 'nM49 54Q60 43 71 54 60 63 49 54Z', `a${dot(60, 54, 3)}`], open: true },
  ]),
  ...inSet(ROCK, [
    { name: 'Fascia d’acciaio', art: ['kM32 58Q60 44 88 58V72Q60 58 32 72Z', 'aM46 53Q60 48 74 53V63Q60 58 46 63Z', 'iM54 52V61M66 52V61'], open: true },
    { name: 'Strega rock', art: ['kM36 50L42 20Q60 12 78 20L84 50Z', 'aM38 42Q60 34 82 42L84 50Q60 43 36 50Z', 'kM4 44Q20 54 60 46T116 44Q112 70 60 58 8 70 4 44Z', `r${dot(48, 46, 5)}`, `r${dot(72, 46, 5)}`] },
    { name: 'Sacchetto', art: ['aM28 104L30 26 38 32 46 24 54 31 62 23 70 31 78 24 84 32 90 26 92 104Q60 116 28 104Z', `n${dot(48, 72, 5)}`, `n${dot(72, 72, 5)}`, 'rM44 86Q60 92 76 86 74 100 60 100T44 86Z', 'iM40 44L42 58M82 40L80 54'] },
    { name: 'Capitana', art: ['kM30 52Q22 28 60 24T90 52Z', 'aM28 48Q60 38 92 48V58Q60 48 28 58Z', 'kM36 56Q60 46 84 56L88 66Q60 54 32 66Z', 'cM60 28V40M54 30H66M53 35Q60 44 67 35'] },
  ]),
  ...inSet(PETS, [
    { name: 'Orecchie a zigzag', art: [...both((s) => `kM${X(s, 8)} 54L${X(s, 18)} 34 ${X(s, 12)} 32 ${X(s, 34)} 2 ${X(s, 30)} 22 ${X(s, 40)} 24 ${X(s, 25)} 60Z`), ...both((s) => `cM${X(s, 18)} 48L${X(s, 27)} 30`), 'iM52 52Q60 49 68 52'], open: true },
    { name: 'Allenatore', art: ['kM33 58Q30 26 60 26T87 58Z', 'aM42 56Q40 30 60 28 80 30 78 56 60 48 42 56Z', 'kM34 56Q60 42 86 56L98 68Q60 50 28 66Z', `r${star(60, 41, 7)}`] },
    { name: 'Bulbo', art: ['kM38 58Q26 40 44 28 54 22 60 4 66 22 76 28 94 40 82 58 60 46 38 58Z', 'cM60 12V46M48 32Q44 42 48 50M72 32Q76 42 72 50', ...both((s) => `kM${X(s, 20)} 54Q${X(s, 34)} 30 ${X(s, 54)} 36 ${X(s, 46)} 58 ${X(s, 20)} 54Z`), ...both((s) => `cM${X(s, 24)} 52Q${X(s, 34)} 44 ${X(s, 46)} 41`)], open: true },
    { name: 'Volpina', art: [...both((s) => `kM${X(s, 26)} 58L${X(s, 46)} 4 ${X(s, 6)} 46Z`), ...both((s) => `aM${X(s, 24)} 48L${X(s, 38)} 18 ${X(s, 13)} 44Z`), 'aM50 54L46 40 56 45 60 32 64 45 74 40 70 54Q60 49 50 54Z'], open: true },
    { name: 'Spettro', art: ['kM32 84Q22 60 26 22L40 36 48 20 60 32 72 20 80 36 94 22Q98 60 88 84L80 72 74 62 60 58 46 62 40 72Z'] },
  ]),
  ...inSet(NEON, [
    { name: 'Casco neurale', art: ['kM32 96Q26 24 60 24T88 96L79 88 80 70Q60 58 40 70L41 88Z', 'rM56 28H64V52H56Z', 'cM40 40V60M80 40V60M46 34V46M74 34V46', `a${dot(33, 82, 5)}`, `a${dot(87, 82, 5)}`] },
    { name: 'Cuffia dati', art: ['iM33 78Q28 36 60 36T87 78', 'kM24 68H38V96H24ZM82 68H96V96H82Z', 'rM28 74H34V90H28ZM86 74H92V90H86Z', 'cM92 68L104 40', `a${dot(104, 40, 4)}`], open: true },
    { name: 'Cappuccio led', art: ['kM26 106Q20 28 60 22 100 28 94 106L84 98Q90 60 60 56 30 60 36 98Z', 'rM32 90Q26 54 60 48 94 54 88 90L85 88Q88 58 60 53 32 58 35 88Z'] },
  ]),
  ...inSet(QUEST, [
    { name: 'Palco di cervo', art: [...both((s) => `kM${X(s, 14)} 50Q${X(s, 20)} 30 ${X(s, 14)} 14L${X(s, 20)} 12 ${X(s, 26)} 24 ${X(s, 34)} 2 ${X(s, 40)} 5 ${X(s, 34)} 26 ${X(s, 50)} 16 ${X(s, 53)} 21 ${X(s, 32)} 38 ${X(s, 23)} 54Z`), 'aM34 62Q60 44 86 62L84 68Q60 52 36 68Z', `r${dot(60, 56, 4)}`], open: true },
    { name: 'Bardo', art: ['kM30 54Q26 26 62 26T92 50Z', 'kM16 58Q40 40 104 48 96 62 60 56 34 60 16 58Z', 'aM80 46Q84 16 112 2 116 24 96 38 90 44 86 48Z', 'iM84 46Q94 26 108 10'] },
    { name: 'Cappuccio del corvo', art: ['kM24 108Q20 34 60 16 100 34 96 108L84 98Q90 62 60 56 30 62 36 98Z', 'aM60 14L70 46 60 58 50 46Z', 'iM56 40L60 46 64 40', ...both((s) => `kM${X(s, 30)} 60L${X(s, 50)} 54 ${X(s, 40)} 68 ${X(s, 52)} 72 ${X(s, 38)} 82 ${X(s, 48)} 92 ${X(s, 32)} 94Z`)] },
    { name: 'Orso', art: [...both((s) => `k${dot(X(s, 24), 32, 13)}`), ...both((s) => `a${dot(X(s, 25), 31, 6)}`), 'kM31 90Q24 28 60 28T89 90L80 80Q82 62 60 60T40 80Z', 'aM48 44Q60 36 72 44 70 56 60 56T48 44Z', `n${dot(60, 44, 4)}`, 'cM44 38V41M76 38V41'] },
    { name: 'Ghianda', art: ['kM28 58Q26 26 60 22 94 26 92 58 60 46 28 58Z', 'aM56 24L54 8 64 6 65 24Z', 'cM40 48Q38 36 48 30M54 45Q52 34 60 27M68 45Q70 36 64 28M81 48Q82 38 74 30', 'aM76 24Q84 6 104 12 98 28 76 24Z', 'iM78 23L96 15'] },
  ]),
  ...inSet(FIGHT, [
    { name: 'Maschera da oni', art: [...both((s) => `aM${X(s, 14)} 40Q${X(s, 34)} 34 ${X(s, 26)} 8 ${X(s, 14)} 22 ${X(s, 4)} 38Z`), 'kM32 66Q30 34 60 34T88 66Q74 58 60 70 46 58 32 66Z', 'cM44 50L56 56M76 50L64 56'], open: true },
  ]),
];

export const HAIR: Named[] = [
  ...inSet(CARDS, [
    { name: 'Re delle carte', back: ['kM36 66L10 74 18 52 -2 42 22 34 18 10 42 24 60 -4 78 24 102 10 98 34 122 42 102 52 110 74 84 66Z'], art: ['kM34 84Q28 40 60 40T86 84L76 62 66 72 60 58 54 72 44 62Z', 'aM60 40L68 20 60 -2 52 20Z'] },
    { name: 'Rivale', back: ['kM35 60Q24 84 30 108L42 98 40 70ZM85 60Q96 84 90 108L78 98 80 70Z'], art: ['kM33 88Q26 38 60 38T87 88L81 68 77 80 71 64 65 80 58 62 52 78 47 62 41 74Z'] },
  ]),
  ...inSet(ROCK, [
    { name: 'Coda di fuoco', back: ['kM70 44Q104 34 110 66L120 74 110 84 118 100 106 104 110 124 94 116 86 130Q92 96 74 66Z'], art: ['kM34 90L28 66 20 58 32 52 28 34 44 42 54 26 64 40 82 28 82 46 98 48 88 60 86 90 80 68 72 74 66 60 56 74 50 60 40 70Z'] },
    { name: 'Paladino', back: ['kM36 58Q24 82 32 112L44 102 42 70ZM84 58Q96 82 88 112L76 102 78 70Z'], art: ['kM33 86Q24 46 48 38 40 28 58 32 92 28 90 66L86 86Q84 62 70 56 72 66 62 72 58 60 48 58 38 66 33 86Z', 'cM56 40Q74 40 80 54'] },
  ]),
  ...inSet(PETS, [
    { name: 'A falce', back: ['kM60 36Q100 10 116 44 128 82 104 128 96 136 84 126 104 96 92 70 82 56 60 56Z', 'cM80 38Q104 50 104 84'], art: ['kM34 84Q26 40 62 40T86 84Q84 62 66 54 46 54 34 84Z'] },
  ]),
  ...inSet(NEON, [
    { name: 'Rasati di lato', art: ['kM36 62Q34 34 62 32 96 32 92 66L90 92 84 98Q86 70 76 60 56 62 36 62Z', 'iM35 68L38 82M39 64L41 72', 'cM62 38Q82 40 86 60'] },
    { name: 'Caschetto neon', back: ['kM32 60Q20 86 26 108L46 102V60ZM88 60Q100 86 94 108L74 102V60Z', 'rM24 96Q24 104 26 108L46 102V94ZM96 96Q96 104 94 108L74 102V94Z'], art: ['kM33 80Q26 40 60 40T87 80Q84 66 78 62L42 66Q36 70 33 80Z', 'aM54 41L48 65 58 64 62 41Z'] },
    { name: 'Corridore', art: ['kM36 78L34 54 26 40 40 38 38 18 54 28 66 6 72 24 90 14 86 34 100 38 88 52 85 78Q80 60 60 58T36 78Z', 'cM56 34L50 50M70 30L68 48M82 38L78 52'] },
    { name: 'Codini cyber', back: ['kM34 58Q-4 30 0 78L8 116 18 104 24 120 34 74ZM86 58Q124 30 120 78L112 116 102 104 96 120 86 74Z', 'rM3 72L20 68 19 76 2 80ZM117 72L100 68 101 76 118 80Z'], art: ['kM34 80Q28 40 60 40T86 80L78 64 70 72 62 60 54 72 46 62Z'] },
  ]),
  ...inSet(QUEST, [
    { name: 'Treccia e piume', back: ['kM82 62Q104 70 94 88 106 100 94 112 104 122 90 136L82 126Q90 114 82 104 90 94 82 80Z'], art: ['kM34 84Q26 40 60 40T86 84Q82 60 66 54 44 58 34 84Z', 'aM38 58Q14 50 6 24 28 26 42 52Z', 'rM36 66Q14 70 4 58 22 50 40 60Z', 'iM38 56L16 34'] },
    { name: 'Spettinati', art: ['kM34 86L30 66 22 62 32 52 28 38 42 42 46 28 58 38 72 26 74 38 92 36 86 50 98 60 88 66 86 86 80 66 70 70 62 58 52 70 44 62Z'] },
    { name: 'Trecce e chignon', back: [`k${dot(60, 30, 16)}`, 'cM48 28Q60 40 72 28', 'kM36 64Q18 76 28 90 16 102 28 114L34 124 42 112Q32 104 42 92ZM84 64Q102 76 92 90 104 102 92 114L86 124 78 112Q88 104 78 92Z'], art: ['kM34 80Q30 42 60 42T86 80Q80 58 60 56 40 58 34 80Z', 'cM42 54Q60 44 78 54'] },
  ]),
  ...inSet(FIGHT, [
    { name: 'Fiamme nere', back: ['kM36 66Q6 60 16 34 24 44 30 40 26 16 50 4 48 20 60 22 74 18 76 0 98 20 88 42 100 42 108 32 114 60 84 66Z'], art: ['kM34 88Q24 48 46 42 60 36 76 42 96 48 86 88L80 66 68 60 60 68 52 60 40 66Z'] },
  ]),
];

export const EYES: Eyes[] = [
  ...inSet(CARDS, [
    { name: 'Faraone', round: [10.5, 81, 7] as [number, number, number], art: both((s) => `iM${X(s, 4)} 74Q${X(s, 12)} 68 ${X(s, 23)} 75M${X(s, 18)} 83L${X(s, 23)} 85M${X(s, 11)} 89L${X(s, 13)} 95 ${X(s, 17)} 96`) },
    { name: 'Occhio d’oro', round: [10.5, 81, 7.5, 1] as [number, number, number, number], art: ['aM36 80Q49 66 60 80 49 94 36 80Z', `r${dot(48.5, 80, 5.5)}`, `n${dot(48.5, 80, 2.2)}`, 'iM40 90L38 96M49 92V98'] },
  ]),
  ...inSet(ROCK, [
    { name: 'Cicatrice', round: [10.5, 81, 7.5, 1] as [number, number, number, number], art: ['iM43 83Q49 88 56 83M52 66L46 94M46 70L54 73M44 90L50 92'] },
    { name: 'Occhiali rossi', art: ['rM37 74L58 77 56 89 42 90ZM83 74L62 77 64 89 78 90Z', 'iM37 74L58 77 56 89 42 90ZM83 74L62 77 64 89 78 90ZM58 79H62', 'cM43 79L47 86M69 80L72 86'] },
  ]),
  ...inSet(PETS, [
    { name: 'Occhioni', open: both((s) => `n${dot(X(s, 12), 81, 8)}`), art: both((s) => `a${dot(X(s, 12) + 2, 77.5, 2.4)}`), shut: [12, 81, 7] as [number, number, number] },
  ]),
  ...inSet(NEON, [
    { name: 'Innesti', round: [10.5, 81, 7.5] as [number, number, number], art: ['iM38 90H46L50 96M82 90H74L70 96M60 58V66', `r${dot(50, 96, 2.5)}`, `r${dot(70, 96, 2.5)}`] },
    { name: 'Visore neon', art: ['nM32 73L88 73 86 90 66 90 60 86 54 90 34 90Z', 'rM38 78H82V83H38Z', 'cM40 87H48M72 87H80'] },
    { name: 'Ottiche', mask: ['nM39 70H60V92H39Z'], round: [10.5, 81, 7] as [number, number, number], art: ['cM41 74V72H45M58 74V72H54M41 88V90H45M58 88V90H54', 'iM80 74L86 70'] },
  ]),
  ...inSet(QUEST, [
    { name: 'Elfo', mask: both((s) => `hM${X(s, 22)} 72Q${X(s, 36)} 68 ${X(s, 50)} 56 ${X(s, 46)} 78 ${X(s, 23)} 92Z`), round: [10.5, 81, 7.5] as [number, number, number] },
    { name: 'Inventore', mask: ['nM34 77H86V85H34Z'], round: [12, 81, 6] as [number, number, number], art: both((s) => `l${dot(X(s, 12), 81, 10.5)}`).concat('iM76 70L82 62M82 62L88 64') },
    { name: 'Tatuaggio', round: [10.5, 82, 7.5] as [number, number, number], art: ['nM60 50Q80 52 84 74L76 70 78 64 70 66 72 58 60 60Z', 'iM40 92L46 96M80 92L74 96'] },
  ]),
  ...inSet(FIGHT, [
    { name: 'Brace', mask: both((s) => `nM${X(s, 2)} 84L${X(s, 5)} 73 ${X(s, 24)} 68 ${X(s, 20)} 88Z`), open: both((s) => `rM${X(s, 6)} 83L${X(s, 19)} 75 ${X(s, 16)} 85Z`), art: both((s) => `a${dot(X(s, 12.5), 81, 1.8)}`), shut: [12, 81, 5, 'c'] as [number, number, number, 'c'] },
  ]),
];

export const MOUTHS: Named[] = [
  ...inSet(CARDS, [{ name: 'Carta tra i denti', art: ['iM48 98H72', 'aM56 94L82 90 86 106 60 110Z', 'rM64 97L77 95 78 102 65 104Z'] }]),
  ...inSet(ROCK, [{ name: 'Plettro', art: ['iM48 97Q60 103 72 97', 'rM58 98Q66 94 74 98 72 108 66 113 60 108 58 98Z', 'iM58 98Q66 94 74 98 72 108 66 113 60 108 58 98Z'] }]),
  ...inSet(PETS, [
    { name: 'Boccuccia', art: ['nM57 91H63L60 95Z', 'iM51 97Q55 103 60 97 65 103 69 97'] },
    { name: 'Guance a stella', art: [`a${star(43, 95, 7)}`, `a${star(77, 95, 7)}`, 'nM58 90H62L60 92.500Z', 'nM52 96Q60 100 68 96 67 107 60 107T52 96Z', 'rM56 103Q60 100 64 103 62 106 60 106T56 103Z'] },
  ]),
  ...inSet(NEON, [
    { name: 'Mandibola', art: ['aM38 92L48 95H72L82 92 78 106 68 114H52L42 106Z', 'iM52 101H68M46 98V105M74 98V105', 'rM56 106H64V110H56Z'] },
    { name: 'Filtro', art: ['nM40 92Q60 86 80 92L82 102 70 112H50L38 102Z', `a${dot(47, 101, 6)}`, `a${dot(73, 101, 6)}`, 'cM56 96H64M56 101H64M56 106H64'] },
  ]),
  ...inSet(QUEST, [
    { name: 'Becco della peste', art: ['aM42 90Q60 84 78 90L72 102 60 132 48 102Z', `n${dot(54, 100, 1.8)}`, `n${dot(66, 100, 1.8)}`, 'iM60 92V118'] },
    { name: 'Barba a trecce', art: ['kM35 86Q34 112 48 118L46 138 54 134 58 120H62L66 134 74 138 72 118Q86 112 85 86L76 94 60 92 44 94Z', 'cM53 101Q60 106 67 101M46 126H56M64 126H74'] },
  ]),
  ...inSet(FIGHT, [
    { name: 'Zanne in su', art: ['iM48 101Q60 96 72 101', 'aM49 101L51 91 55 99ZM71 101L69 91 65 99Z'] },
  ]),
];

const BARE = 'fM10 210V146Q14 114 44 107H76Q106 114 110 146V210Z';
export const WEAR: Named[] = [
  ...inSet(CARDS, [
    { name: 'Talismano', art: [BODY, 'cM40 108L56 124M80 108L64 124', 'aM60 118L74 136 60 154 46 136Z', `n${star(60, 136, 8)}`] },
    { name: 'Gran cappotto', art: ['kM-6 210Q2 134 12 118L28 94 44 108H76L92 94 108 118Q118 134 126 210Z', 'aM44 108H76L68 210H52Z', 'nM54 112H66L62 122 65 150H55L58 122Z', 'cM28 98L48 132 42 160M92 98L72 132 78 160'] },
    { name: 'Mazzo in mano', art: [BODY, 'cM46 108Q60 120 74 108', 'aM56 132L70 118 84 130 70 146Z', 'aM68 126L86 116 95 132 78 144Z', 'aM82 124H102V146H82Z', `r${star(92, 135, 7)}`] },
  ]),
  ...inSet(ROCK, [
    { name: 'Giubbotto rock', art: [BARE, 'rM44 107H76L72 210H48Z', 'kM0 210V142Q6 112 40 104L54 132 46 210ZM120 210V142Q114 112 80 104L66 132 74 210Z', 'aM8 124L2 110 17 115ZM22 114L18 100 32 108ZM112 124L118 110 103 115ZM98 114L102 100 88 108Z', 'cM44 112L52 130M76 112L68 130'] },
    { name: 'Tonaca sacra', art: [BODY, 'aM42 106H78L88 116 72 126V210H48V126L32 116Z', 'nM57 126H63V134H71V140H63V156H57V140H49V134H57Z', 'iM46 110Q60 120 74 110'] },
    { name: 'Kimono', art: [BARE, 'kM4 210V142Q10 114 40 106L68 150 60 210ZM116 210V142Q110 114 80 106L52 150 60 210Z', 'cM41 108L70 152M79 108L62 134'] },
  ]),
  ...inSet(PETS, [
    { name: 'Pancia chiara', art: [BARE, 'aM30 210Q28 128 60 122T90 210Z', 'iM10 160V146Q14 114 44 107M110 160V146Q106 114 76 107'] },
    { name: 'Gilet', art: ['aM8 210V146Q10 112 42 107H78Q110 112 112 146V210Z', 'kM22 210V114L42 106 56 126V210ZM98 210V114L78 106 64 126V210Z', 'cM42 108L55 126M78 108L65 126', `a${dot(38, 136, 4)}`, `a${dot(82, 136, 4)}`] },
    { name: 'Guscio', art: ['kM-2 210Q-4 116 42 104H78Q124 116 122 210Z', 'aM26 210Q22 124 60 118T94 210Z', 'iM60 119V160M30 138H90'] },
    { name: 'Collo di pelo', art: [BODY, 'aM28 112L22 104 36 104 40 96 50 104 60 100 70 104 80 96 84 104 98 104 92 112 98 122 86 122 84 134 74 128 68 142 60 132 52 142 46 128 36 134 34 122 22 122Z'] },
    { name: 'Uovo', art: [BODY, 'aM60 112Q78 126 76 142 72 156 60 156T44 142Q42 126 60 112Z', 'iM44 136L50 130 55 137 60 130 65 137 70 130 76 136', `r${dot(54, 146, 3)}`, `r${dot(66, 147, 3)}`, `r${dot(60, 122, 3)}`] },
  ]),
  ...inSet(NEON, [
    { name: 'Colletto luminoso', art: [BODY, 'kM26 112L30 84 44 106H76L90 84 94 112 76 124H44Z', 'rM31 90L45 108H75L89 90 88 98 77 113H43L32 98Z', 'cM60 124V160M20 136H40M80 136H100'] },
    { name: 'Braccio cromato', art: [BARE, 'kM32 210V126L42 108H50Q60 130 70 108H78L88 126V210Z', 'aM88 118Q108 116 112 146V210H92V140Z', 'iM92 134H110M93 146H112', 'cM46 112L60 134 74 112', 'aM55 134H65V148H55Z'] },
    { name: 'Giacca da soccorso', art: [BODY, 'aM10 136H46V145H9ZM74 136H110L111 145H74Z', 'kM30 112L34 96 48 107H72L86 96 90 112 72 122H48Z', 'cM60 122V160', 'rM88 122H94V127H99V132H94V134H88V132H83V127H88Z'] },
  ]),
  ...inSet(QUEST, [
    { name: 'Liuto', art: ['aM92 116L110 62 118 65 100 120Z', 'nM106 66L110 52 124 57 118 71Z', BODY, 'cM34 110L92 158', 'aM70 128Q92 112 100 130 104 150 86 156 66 150 70 128Z', `n${dot(86, 136, 5)}`] },
    { name: 'Foglie', art: [CAPE, ...[[34, 110], [46, 118], [60, 122], [74, 118], [86, 110]].map(([x, y]) => `aM${x} ${y - 9}Q${x + 10} ${y + 2} ${x} ${y + 14} ${x - 10} ${y + 2} ${x} ${y - 9}Z`), 'iM34 106V120M46 114V128M60 118V132M74 114V128M86 106V120'] },
    { name: 'Mantello di piume', art: ['kM-4 210L4 150-6 138 8 128 2 114 18 112 18 96 34 100 44 108H76L86 100 102 96 102 112 118 114 112 128 126 138 116 150 124 210Z', 'cM20 122L28 136M36 116L42 132M100 122L92 136M84 116L78 132', `a${dot(60, 118, 6)}`] },
    { name: 'Armatura sacra', art: ['aM8 210V146Q10 112 42 107H78Q110 112 112 146V210Z', 'iM38 109Q60 130 82 109M22 146Q30 128 24 116M98 146Q90 128 96 116', `n${dot(60, 138, 11)}`, `a${star(60, 138, 9)}`] },
    { name: 'Viandante', art: ['aM86 112L100 74 108 77 96 116Z', 'nM94 78L98 68 88 62 92 56 104 62 110 52 116 55 112 66 120 70 116 77 106 73 102 82Z', BODY, 'aM42 107H78L70 124 60 118 50 124Z', 'cM36 112L88 158', 'aM24 118Q40 116 44 130 28 134 24 118Z', 'iM28 121L40 129'] },
    { name: 'Pelliccia', art: [BARE, 'iM60 128V160M40 140Q50 148 58 142M80 140Q70 148 62 142', 'kM2 150L8 128 0 122 14 114 10 104 28 108 32 98 44 106 70 128 100 160H78L48 130 26 126 24 142 12 138Z'] },
  ]),
  ...inSet(FIGHT, [
    { name: 'Tenuta strappata', art: [BARE, 'kM18 210L14 140 24 132 20 118 42 106 66 148 58 210ZM102 210L106 140 96 132 100 118 78 106 54 148 62 210Z', 'cM42 108L66 148M78 108L64 130', 'rM20 154H100V166H20Z'] },
  ]),
];
