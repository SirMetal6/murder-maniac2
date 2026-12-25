import type { RoleId } from '../content/game';
import { Figure } from './Figure';

/** I sette volti del manifesto. */
const CAST: RoleId[] = ['sceriffo', 'giudice', 'spia', 'celebrita', 'sindaco', 'superstite', 'maniac'];
export const Lineup = () => <div className="lineup" aria-hidden="true">{CAST.map((id, i) => <div key={id} className={`spot spot-${id}`} style={{ ['--i' as string]: i }}><Figure id={id} /></div>)}</div>;
