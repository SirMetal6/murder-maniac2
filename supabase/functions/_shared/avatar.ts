/** Quante varianti ha ogni pezzo dell'avatar: i disegni stanno in src/ui/Avatar.tsx. */
export const AVATAR = { hat: 22, hair: 22, eyes: 20, mouth: 20, wear: 20, color: 24 } as const;
/** Tinte facoltative: chi non le ha scelte ha pezzi neri e il viso dello stesso colore dello sfondo. */
export const INK = { hatInk: 16, hairInk: 16, wearInk: 16, face: 14 } as const;
/** Con questi numeri nascono gli avatar di chi non l'ha mai cambiato: aggiungendo varianti non si toccano, o cambierebbero faccia a tutti. */
const BORN: Record<AvatarPart, number> = { hat: 22, hair: 22, eyes: 20, mouth: 20, wear: 20, color: 8 };
export type AvatarPart = keyof typeof AVATAR;
export type InkPart = keyof typeof INK;
export type Avatar = Record<AvatarPart, number> & Partial<Record<InkPart, number>>;
export const PARTS = Object.keys(AVATAR) as AvatarPart[];
export const INKS = Object.keys(INK) as InkPart[];

/** Finché nessuno lo cambia, l'avatar nasce dall'identificativo: sempre lo stesso, e senza rapporto con il ruolo. */
export function avatarOf(p: { id: string; avatar?: Avatar | null }): Avatar {
  if (p.avatar) return p.avatar;
  let h = 2166136261;
  for (const c of p.id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return Object.fromEntries(PARTS.map((k) => {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return [k, (h >>> 8) % BORN[k]];
  })) as Avatar;
}
