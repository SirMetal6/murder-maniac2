import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import type { Avatar as Look } from '../../supabase/functions/_shared/avatar.ts';
import { Avatar } from '../ui/Avatar';
import { Figure } from '../ui/Figure';
import { isStill } from '../ui/motion';
import { Chalk, Suspect, Tape } from '../ui/Scenes';

type Person = { id: string; name: string; alive: boolean; avatar: Look };
type Mood = 'lurk' | 'ghosts' | 'eyes' | 'suspects' | 'kill' | 'chalk';
type Group = 'parade' | 'peek' | 'gossip' | 'spotlight' | 'photo';
export type Scene = { act: Mood | Group; n: number };

const MOODS: Mood[] = ['kill', 'eyes', 'chalk', 'suspects'];
/** Quante persone servono per ogni scena di gruppo. */
const GROUPS: [Group, number][] = [['parade', 2], ['gossip', 2], ['peek', 2], ['spotlight', 3], ['photo', 3]];
const EYES = [[8, 30, 50], [62, 12, 64], [36, 48, 78], [74, 58, 46], [14, 68, 40]];
const STAY = 5200;
const TALK = [
  ['Dov’eri ieri?', 'A casa. Credo.'], ['Ti fidi di me?', 'Per niente.'], ['Hai sentito?', 'No. Cosa? Chi?'], ['Mi guarda male.', 'Guarda male tutti.'],
  ['Io ho un alibi.', 'Anch’io. Strano.'], ['Andiamo insieme?', 'Prima tu.'], ['Chi manca?', 'Non lo so. Contiamoci.'], ['Sei stato tu?', 'Fai il bravo.'],
];
/** Che scena tocca: si alternano la città e il Maniac. "seed" cambia ogni volta che si apre l'app, così non riparte mai uguale. */
export function programme(turn: number, seed: number, players: Person[], ghost = false): Scene {
  const dead = players.some((p) => !p.alive);
  if (turn === 0) return { act: ghost && dead ? 'ghosts' : 'lurk', n: seed };
  const n = Math.floor((turn - 1) / 2) + seed;
  const groups = GROUPS.filter(([, min]) => players.length >= min);
  if (turn % 2 && groups.length) return { act: groups[n % groups.length][0], n };
  if (dead && n % 2 === 0) return { act: 'ghosts', n };
  // Il Maniac torna una volta ogni cinque, tra un'atmosfera e l'altra.
  const k = (dead ? Math.floor(n / 2) : n) % (MOODS.length + 1);
  return { act: MOODS[k] ?? (ghost ? 'eyes' : 'lurk'), n };
}

const i = (n: number, more?: CSSProperties): CSSProperties => ({ ['--i' as string]: n, ...more });
const Face = ({ p, tag = true }: { p: Person; tag?: boolean }) => <><Avatar look={p.avatar} dead={!p.alive} />{tag && <b className="idle-name">{p.name}</b>}</>;
const Say = ({ n, className = '', children }: { n: number; className?: string; children: ReactNode }) => <p className={`idle-say ${className}`} style={i(n)}>{children}</p>;

/** Mentre non succede niente la scena vive da sola. Niente ruoli, e l'ordine non dipende da chi guarda: qui niente dice chi sei. Un tocco passa alla scena dopo. */
export function Idle({ players, ghost = false }: { players: Person[]; ghost?: boolean }) {
  const [turn, setTurn] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [seed] = useState(() => Math.floor(Math.random() * 1000));
  useEffect(() => {
    if (isStill()) return;
    const out = setTimeout(() => setLeaving(true), STAY - 380);
    const next = setTimeout(() => { setLeaving(false); if (document.visibilityState === 'visible') setTurn((n) => n + 1); }, STAY);
    return () => { clearTimeout(out); clearTimeout(next); };
  }, [turn]);
  const { act, n } = useMemo(() => programme(turn, seed, players, ghost), [turn, seed]);
  // Chi è ancora in gioco viene prima, poi gli altri; si gira tra tutti.
  const pick = (count: number, from = players) => Array.from({ length: Math.min(count, from.length) }, (_, k) => from[(n * count + k) % from.length]);
  const alive = players.filter((p) => p.alive);
  const crowd = (count: number) => pick(count, alive.length >= count ? alive : players);
  const hop = () => {
    if (isStill()) return;
    setLeaving(false);
    setTurn(turn + 1);
  };
  const talk = TALK[n % TALK.length];
  return (
    <div key={turn} className={`idle is-${act}${leaving ? ' is-leaving' : ''}`} data-act={act} aria-hidden="true" onClick={hop}>
      {act === 'lurk' && <div className="idle-maniac"><Figure id="maniac" /></div>}
      {act === 'ghosts' && <>{pick(2, players.filter((p) => !p.alive)).map((p, k) => <div key={p.id} className="idle-ghost" style={i(k)}><Face p={p} /></div>)}{!ghost && <div className="idle-maniac is-small"><Figure id="maniac" /></div>}</>}
      {act === 'eyes' && <div className="idle-dark">{EYES.map(([x, y, w], k) => <svg key={k} viewBox="0 0 60 30" style={i(k, { left: `${x}%`, top: `${y}%`, width: w })}><path d="M2 6Q16 8 26 20 10 28 2 6ZM58 6Q44 8 34 20 50 28 58 6Z" /></svg>)}</div>}
      {act === 'suspects' && [0, 1, 2].map((k) => <div key={k} className="idle-suspect" style={i(k)}><Suspect /></div>)}
      {act === 'kill' && <><div className="idle-victim"><Suspect /></div><div className="idle-maniac is-lunging"><Figure id="maniac" /></div></>}
      {act === 'chalk' && <><Chalk /><Tape /><Tape className="two" /></>}
      {act === 'parade' && <>{crowd(3).map((p, k) => <div key={p.id} className="idle-walker" style={i(k)}><div><Face p={p} /></div></div>)}<div className="idle-walker is-last" style={i(3)}><div><Figure id="maniac" /></div></div></>}
      {act === 'peek' && crowd(4).map((p, k) => <div key={p.id} className="idle-peek" style={i(k)}><Face p={p} /></div>)}
      {act === 'gossip' && <>{crowd(2).map((p, k) => <div key={p.id} className={`idle-talker${k ? ' is-right' : ''}`} style={i(k)}><Face p={p} /></div>)}<Say n={0}>{talk[0]}</Say><Say n={1} className="is-right">{talk[1]}</Say></>}
      {act === 'spotlight' && <><div className="idle-night" /><div className="idle-beam" />{crowd(3).map((p, k) => <div key={p.id} className="idle-lit" style={i(k)}><Face p={p} /></div>)}<Say n={2} className="is-top">Chi di voi?</Say></>}
      {act === 'photo' && <><div className="idle-print"><div className="idle-lurker"><Figure id="maniac" /></div>{crowd(3).map((p, k) => <div key={p.id} className="idle-pose" style={i(k)}><Face p={p} tag={false} /></div>)}</div><div className="idle-flash" /></>}
    </div>
  );
}
