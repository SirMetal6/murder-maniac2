/** Quante varianti ha ogni pezzo dell'avatar: i disegni stanno in src/ui/Avatar.tsx. */
export const AVATAR = { hat: 22, hair: 22, eyes: 20, mouth: 20, wear: 20, color: 8 } as const;
export type AvatarPart = keyof typeof AVATAR;
export type Avatar = Record<AvatarPart, number>;
export const PARTS = Object.keys(AVATAR) as AvatarPart[];

/** Finché nessuno lo cambia, l'avatar nasce dall'identificativo: sempre lo stesso, e senza rapporto con il ruolo. */
export function avatarOf(p: { id: string; avatar?: Avatar | null }): Avatar {
  if (p.avatar) return p.avatar;
  let h = 2166136261;
  for (const c of p.id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return Object.fromEntries(PARTS.map((k) => {
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return [k, (h >>> 8) % AVATAR[k]];
  })) as Avatar;
}
