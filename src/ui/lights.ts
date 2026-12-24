import { ROLES, type RoleId } from '../content/game';

export const ALL: RoleId[] = ROLES.map((r) => r.id);

/** Al buio il Maniac colpisce uno dei superstiti rimasti. */
export function strike(alive: RoleId[], random: () => number = Math.random) {
  const targets = alive.filter((id) => id !== 'maniac');
  const victim = targets[Math.floor(random() * targets.length)];
  return { victim, alive: alive.filter((id) => id !== victim) };
}
