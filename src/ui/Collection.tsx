import { useState, type ReactNode } from 'react';
import { DECK } from '../content/deck';
import { FACTIONS, ROLES, type Faction } from '../content/game';
import { GAME_VIDEOS, MATCH_VIDEO, ROLE_VIDEOS, seconds, TUTORIAL, type Video } from '../content/videos';
import { Deck } from './Deck';
import { Figure } from './Figure';
import { VideoPlayer } from './Videos';

const length = (s: number) => (s < 60 ? `${s} secondi` : `${Math.round(s / 60)} ${Math.round(s / 60) === 1 ? 'minuto' : 'minuti'}`);
const Cover = ({ children }: { children: ReactNode }) => <span className="reel-art" aria-hidden="true">{children}<i><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg></i></span>;
const Tile = ({ v, n, onOpen }: { v: Video; n: number; onOpen: (id: string) => void }) => (
  <li><button type="button" className="reel" style={{ ['--field' as string]: v.field, ['--n' as string]: n % 5 }} onClick={() => onOpen(v.id)}><Cover>{v.thumb}</Cover><b>{v.title}</b><small>{length(seconds(v))}</small></button></li>
);

/** La raccolta: tutti i video tranne il primo, che resta in home. */
export function Collection({ level = 'h2' }: { level?: 'h2' | 'h3' }) {
  const [open, setOpen] = useState<string | null>(null);
  const [deck, setDeck] = useState(false);
  const Title = level;
  const group = (title: string, list: Video[]) => <section key={title} className="shelf"><Title>{title}</Title><ul>{list.map((v, i) => <Tile key={v.id} v={v} n={i} onOpen={setOpen} />)}</ul></section>;
  return (
    <div className="collection">
      <section className="shelf"><Title>Da vedere insieme</Title><ul className="is-wide">
        <li><button type="button" className="reel is-deck" style={{ ['--field' as string]: 'var(--role-spia)' }} onClick={() => setDeck(true)}><Cover><Figure id="giudice" /><Figure id="maniac" /><Figure id="medico" /></Cover><b>La presentazione</b><small>Tutto il regolamento, in {DECK.length} scene. Va avanti da sola, anche sulla TV</small></button></li>
        <li><button type="button" className="reel is-match" style={{ ['--field' as string]: MATCH_VIDEO.field, ['--n' as string]: 2 }} onClick={() => setOpen(MATCH_VIDEO.id)}><Cover><Figure id="spia" /><Figure id="maniac" /><Figure id="celebrita" /></Cover><b>{MATCH_VIDEO.title}</b><small>Cinque amici e un Maniac, dall’inizio alla fine. {length(seconds(MATCH_VIDEO))}</small></button></li>
      </ul></section>
      {group('Come funziona', GAME_VIDEOS.filter((v) => v.id !== TUTORIAL))}
      {(Object.keys(FACTIONS) as Faction[]).map((f) => group(`Ruoli: ${f === 'neutrale' ? 'Neutrali' : FACTIONS[f].name}`, ROLE_VIDEOS.filter((v) => ROLES.find((r) => r.id === v.id)!.faction === f)))}
      {deck && <Deck onClose={() => setDeck(false)} />}
      {open && <VideoPlayer id={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}
