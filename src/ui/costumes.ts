import type { Avatar as Look } from '../../supabase/functions/_shared/avatar.ts';
import { EYES, HAIR, HATS, MOUTHS, WEAR } from './Avatar';

/** Costumi completi di personaggi nostri, da mettere con un tocco. I pezzi si chiamano per nome: l'ordine degli elenchi può crescere. */
const find = (list: { name: string }[]) => (name: string) => { const i = list.findIndex((x) => x.name === name); if (i < 0) throw new Error(`Manca ${name}`); return i; };
const [H, C, E, M, W] = [HATS, HAIR, EYES, MOUTHS, WEAR].map(find);
const dress = (set: string, list: { name: string; look: Look }[]) => list.map((x) => ({ ...x, set }));

export const COSTUMES: { name: string; set: string; look: Look }[] = [
  ...dress('Supereroi', [
    { name: 'Il Gufo', look: { hat: H('Gufo'), hair: 0, eyes: E('Fessure luminose'), mouth: 1, wear: W('Luna'), color: 22, face: 3, hatInk: 1, wearInk: 1 } },
    { name: 'La Falena', look: { hat: 0, hair: 0, eyes: E('Lenti'), mouth: M('Punti croce'), wear: W('Falena'), color: 3, face: 13, wearInk: 12 } },
    { name: 'Il Tonante', look: { hat: H('Elmo alato'), hair: 4, eyes: 3, mouth: 11, wear: W('Tempesta'), color: 14, face: 3, hairInk: 2, wearInk: 9 } },
    { name: 'L’Inventore corazzato', look: { hat: H('Casco a pressione'), hair: 0, eyes: 0, mouth: M('Magnate'), wear: W('Armatura'), color: 7, face: 3, hatInk: 9, wearInk: 9 } },
    { name: 'Il Tiranno di ferro', look: { hat: H('Corona di ferro'), hair: 0, eyes: E('Visore'), mouth: M('Griglia'), wear: W('Manto di ferro'), color: 11, face: 9, hatInk: 15, wearInk: 15 } },
    { name: 'La Scheggia', look: { hat: H('Velocista'), hair: 0, eyes: 0, mouth: 4, wear: W('Scia'), color: 9, face: 5, hatInk: 10, wearInk: 10 } },
    { name: 'La Guerriera', look: { hat: H('Tiara lunare'), hair: 15, eyes: 15, mouth: 14, wear: W('Guerriera'), color: 9, face: 4, hairInk: 2, wearInk: 7 } },
    { name: 'La Lince', look: { hat: H('Lince'), hair: 0, eyes: E('Domino'), mouth: M('Ninja'), wear: W('Collana di zanne'), color: 18, face: 6, hatInk: 2, wearInk: 8 } },
    { name: 'Il Baluardo', look: { hat: H('Magnetico'), hair: 0, eyes: 0, mouth: M('Mascella quadra'), wear: W('Scudo'), color: 17, face: 1, hatInk: 7, wearInk: 7 } },
    { name: 'Il Burlone', look: { hat: 0, hair: C('All’indietro'), eyes: 1, mouth: M('Ghigno'), wear: W('Pagliaccio'), color: 1, face: 2, hairInk: 10, wearInk: 6 } },
    { name: 'La Saltimbanca', look: { hat: 0, hair: C('Arlecchina'), eyes: 7, mouth: 0, wear: 4, color: 4, face: 2, hairInk: 9, wearInk: 13 } },
    { name: 'Il Tasso', look: { hat: H('Tasso'), hair: 0, eyes: 3, mouth: 7, wear: W('Bandoliera'), color: 20, face: 3, wearInk: 15 } },
    { name: 'Il Colosso', look: { hat: 0, hair: C('Saetta'), eyes: 3, mouth: 7, wear: W('Muscoli'), color: 13, face: 13 } },
    { name: 'Lo Stregone', look: { hat: 0, hair: C('All’indietro'), eyes: E('Terzo occhio'), mouth: 11, wear: W('Stregone'), color: 15, face: 2, hairInk: 4, wearInk: 9 } },
    { name: 'L’Arciere', look: { hat: H('Arciere'), hair: 0, eyes: E('Domino'), mouth: 0, wear: W('Faretra'), color: 21, face: 2, hatInk: 2, wearInk: 2 } },
    { name: 'L’Imbroglione', look: { hat: H('Grandi corna'), hair: 0, eyes: 18, mouth: 4, wear: W('Stregone'), color: 5, face: 1, hatInk: 13, wearInk: 13 } },
    { name: 'La Melma', look: { hat: 0, hair: 0, eyes: E('Lanterna'), mouth: M('Zanne e lingua'), wear: W('Melma'), color: 23, face: 8, wearInk: 11 } },
    { name: 'Il Re dei mari', look: { hat: H('Corallo'), hair: 4, eyes: 0, mouth: 11, wear: W('Scaglie'), color: 15, face: 4, hairInk: 2, wearInk: 9 } },
  ]),
  ...dress('Duellanti', [
    { name: 'Il Re delle carte', look: { hat: 0, hair: C('Re delle carte'), eyes: E('Faraone'), mouth: 4, wear: W('Talismano'), color: 1, face: 3, hairInk: 7, wearInk: 7 } },
    { name: 'Il Rivale', look: { hat: 0, hair: C('Rivale'), eyes: 3, mouth: 1, wear: W('Gran cappotto'), color: 6, face: 2, hairInk: 4, wearInk: 8 } },
    { name: 'Il Mago oscuro', look: { hat: H('Mago oscuro'), hair: 4, eyes: 18, mouth: 1, wear: W('Gran cappotto'), color: 15, face: 2, hatInk: 9, hairInk: 4, wearInk: 9 } },
    { name: 'La Mano vincente', look: { hat: 0, hair: 16, eyes: E('Occhio d’oro'), mouth: 4, wear: W('Mazzo in mano'), color: 11, face: 5, hairInk: 9, wearInk: 13 } },
  ]),
  ...dress('Rock e spade', [
    { name: 'Il Fuorilegge', look: { hat: H('Fascia d’acciaio'), hair: C('Coda di fuoco'), eyes: 3, mouth: 1, wear: W('Giubbotto rock'), color: 3, face: 3, hatInk: 12, hairInk: 3, wearInk: 12 } },
    { name: 'Il Paladino', look: { hat: 0, hair: C('Paladino'), eyes: 0, mouth: 0, wear: W('Tonaca sacra'), color: 0, face: 1, hairInk: 2, wearInk: 15 } },
    { name: 'La Strega rock', look: { hat: H('Strega rock'), hair: 5, eyes: E('Occhiali rossi'), mouth: M('Plettro'), wear: W('Giubbotto rock'), color: 2, face: 1, hatInk: 10, hairInk: 14, wearInk: 10 } },
    { name: 'Il Sacchetto', look: { hat: H('Sacchetto'), hair: 0, eyes: 0, mouth: 0, wear: 2, color: 6, wearInk: 6 } },
    { name: 'Il Ronin', look: { hat: 0, hair: C('Coda di fuoco'), eyes: E('Cicatrice'), mouth: 1, wear: W('Kimono'), color: 4, face: 2, hairInk: 11, wearInk: 11 } },
    { name: 'La Capitana', look: { hat: H('Capitana'), hair: 9, eyes: 0, mouth: 3, wear: W('Giubbotto rock'), color: 14, face: 3, hairInk: 6 } },
  ]),
  ...dress('Arti marziali', [
    { name: 'Il Maestro oscuro', look: { hat: 0, hair: C('Fiamme nere'), eyes: E('Brace'), mouth: M('Zanne in su'), wear: W('Tenuta strappata'), color: 12, face: 6, hairInk: 11, wearInk: 12 } },
    { name: 'L’Oni', look: { hat: H('Maschera da oni'), hair: 4, eyes: 3, mouth: M('Zanne in su'), wear: W('Kimono'), color: 19, face: 12, wearInk: 9 } },
    { name: 'L’Allieva', look: { hat: H('Fascia d’acciaio'), hair: 11, eyes: 0, mouth: 0, wear: W('Tenuta strappata'), color: 7, face: 4, hatInk: 10, hairInk: 1, wearInk: 10 } },
  ]),
  ...dress('Mostriciattoli', [
    { name: 'Lo Scoiattolo tonante', look: { hat: H('Orecchie a zigzag'), hair: 0, eyes: E('Occhioni'), mouth: M('Guance a stella'), wear: W('Pancia chiara'), color: 13, hatInk: 11, wearInk: 11 } },
    { name: 'L’Allenatore', look: { hat: H('Allenatore'), hair: 2, eyes: 0, mouth: 3, wear: W('Gilet'), color: 9, face: 4, hatInk: 12, wearInk: 7 } },
    { name: 'Il Germoglio', look: { hat: H('Bulbo'), hair: 0, eyes: E('Occhioni'), mouth: M('Boccuccia'), wear: W('Pancia chiara'), color: 5, hatInk: 13 } },
    { name: 'Il Guscione', look: { hat: 0, hair: 0, eyes: E('Occhioni'), mouth: 0, wear: W('Guscio'), color: 17, wearInk: 12 } },
    { name: 'La Volpina', look: { hat: H('Volpina'), hair: 13, eyes: E('Occhioni'), mouth: M('Boccuccia'), wear: W('Collo di pelo'), color: 2, hatInk: 10, hairInk: 10, wearInk: 10 } },
    { name: 'Lo Spettro', look: { hat: H('Spettro'), hair: 0, eyes: 3, mouth: M('Ghigno'), wear: 0, color: 22, face: 12, hatInk: 9, wearInk: 9 } },
    { name: 'La Ladra di uova', look: { hat: 0, hair: C('A falce'), eyes: 15, mouth: 14, wear: W('Uovo'), color: 0, face: 2, hairInk: 7 } },
  ]),
  ...dress('Città al neon', [
    { name: 'Il Mercenario neon', look: { hat: 0, hair: C('Rasati di lato'), eyes: E('Innesti'), mouth: 1, wear: W('Colletto luminoso'), color: 1, face: 3, wearInk: 9 } },
    { name: 'La Ribelle', look: { hat: 0, hair: 5, eyes: E('Occhiali rossi'), mouth: 4, wear: W('Braccio cromato'), color: 14, face: 4, hairInk: 14, wearInk: 12 } },
    { name: 'L’Hacker', look: { hat: 0, hair: C('Caschetto neon'), eyes: E('Innesti'), mouth: 14, wear: W('Colletto luminoso'), color: 16, face: 5, hairInk: 6 } },
    { name: 'Il Corridore', look: { hat: 0, hair: C('Corridore'), eyes: 3, mouth: 0, wear: W('Giacca da soccorso'), color: 5, face: 4, hairInk: 3, wearInk: 11 } },
    { name: 'La Peste', look: { hat: 0, hair: C('Codini cyber'), eyes: E('Ottiche'), mouth: 7, wear: W('Colletto luminoso'), color: 8, face: 3, hairInk: 3, wearInk: 7 } },
    { name: 'Il Cyborg', look: { hat: H('Casco neurale'), hair: 0, eyes: E('Visore neon'), mouth: M('Mandibola'), wear: W('Braccio cromato'), color: 22, face: 9, hatInk: 9 } },
  ]),
  ...dress('Avventurieri', [
    { name: 'Il Viandante del bosco', look: { hat: H('Ghianda'), hair: 1, eyes: E('Elfo'), mouth: 0, wear: W('Viandante'), color: 19, face: 3, hatInk: 1, hairInk: 2, wearInk: 15 } },
    { name: 'Il Bardo', look: { hat: H('Bardo'), hair: 1, eyes: 7, mouth: 12, wear: W('Liuto'), color: 5, face: 2, hatInk: 12, hairInk: 1, wearInk: 12 } },
    { name: 'La Druida', look: { hat: H('Palco di cervo'), hair: 16, eyes: 5, mouth: 0, wear: W('Foglie'), color: 9, face: 4, hatInk: 1, hairInk: 7, wearInk: 1 } },
    { name: 'Il Corvo', look: { hat: H('Cappuccio del corvo'), hair: 0, eyes: 18, mouth: 1, wear: W('Mantello di piume'), color: 22, face: 2 } },
    { name: 'La Cacciatrice', look: { hat: 0, hair: C('Treccia e piume'), eyes: E('Elfo'), mouth: 4, wear: W('Faretra'), color: 17, face: 3, hairInk: 2, wearInk: 7 } },
    { name: 'Il Pistolero', look: { hat: 0, hair: C('Spettinati'), eyes: E('Inventore'), mouth: 1, wear: W('Gran cappotto'), color: 6, face: 4, wearInk: 15 } },
    { name: 'La Chierica', look: { hat: 0, hair: C('Trecce e chignon'), eyes: 5, mouth: 0, wear: W('Armatura sacra'), color: 9, face: 4, hairInk: 14 } },
    { name: 'Il Barbaro', look: { hat: 0, hair: 12, eyes: E('Tatuaggio'), mouth: M('Barba a trecce'), wear: W('Pelliccia'), color: 7, face: 3, hairInk: 2, wearInk: 1 } },
    { name: 'L’Orso', look: { hat: H('Orso'), hair: 0, eyes: E('Occhioni'), mouth: M('Boccuccia'), wear: W('Collo di pelo'), color: 17, face: 4, hatInk: 1, wearInk: 1 } },
  ]),
];
