import type { Faction, Player, RoleId } from './types.ts';

/** La squadra di ogni ruolo. I neutrali giocano da soli. */
export const FACTION: Record<RoleId, Faction> = {
  sceriffo: 'superstiti', giudice: 'superstiti', spia: 'superstiti', celebrita: 'superstiti', sindaco: 'superstiti',
  medico: 'superstiti', becchino: 'superstiti', giornalista: 'superstiti', sensitiva: 'superstiti', gatto: 'superstiti',
  superstite: 'superstiti',
  maniac: 'maniac', ventriloquo: 'maniac', sabotatore: 'maniac',
  giullare: 'neutrale',
};
export const ROLE_IDS = Object.keys(FACTION) as RoleId[];
/** Maniac base e Special Maniac. */
export const isManiac = (p?: Pick<Player, 'role'> | null) => !!p?.role && FACTION[p.role] === 'maniac';
