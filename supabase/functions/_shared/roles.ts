import type { Faction, Player, RoleId } from './types.ts';

/** La squadra di ogni ruolo. I neutrali giocano da soli. */
export const FACTION: Record<RoleId, Faction> = {
  sceriffo: 'superstiti', giudice: 'superstiti', spia: 'superstiti', celebrita: 'superstiti', sindaco: 'superstiti',
  medico: 'superstiti', becchino: 'superstiti', giornalista: 'superstiti', sensitiva: 'superstiti',
  notaio: 'superstiti', avvocato: 'superstiti', barista: 'superstiti', portinaia: 'superstiti',
  superstite: 'superstiti',
  maniac: 'maniac', ventriloquo: 'maniac', sabotatore: 'maniac', falsario: 'maniac',
  giullare: 'neutrale', cacciatore: 'neutrale',
};
export const ROLE_IDS = Object.keys(FACTION) as RoleId[];
/** I ruoli tolti dal gioco restano nelle partite salvate: diventano Superstiti semplici. */
export const knownRole = (id: RoleId): RoleId => (Object.hasOwn(FACTION, id) ? id : 'superstite');
/** Maniac base e Special Maniac. */
export const isManiac = (p?: Pick<Player, 'role'> | null) => !!p?.role && FACTION[p.role] === 'maniac';
