import { useEffect, useRef, useState } from 'react';
import { ROLES, type RoleId } from '../content/game';
import { Figure } from './Figure';
import { ALL, strike } from './lights';

const DARK_MS = 1600;

/** Stato della scena: al buio qualcuno cade. */
export function useLights() {
  const [alive, setAlive] = useState<RoleId[]>(ALL);
  const [dark, setDark] = useState(false);
  const [news, setNews] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const over = alive.length === 1;

  const press = () => {
    if (dark) return;
    if (over) {
      setAlive(ALL);
      setNews('');
      return;
    }
    setDark(true);
    setNews('');
    timer.current = setTimeout(() => {
      const { victim, alive: next } = strike(alive);
      const name = ROLES.find((r) => r.id === victim)!.name;
      setAlive(next);
      setDark(false);
      setNews(next.length === 1 ? `Vittima: ${name}. È rimasto solo il Maniac.` : `Vittima: ${name}. Nessuno ha visto niente.`);
    }, DARK_MS);
  };

  return { alive, dark, news, over, press };
}

export function Lineup({ alive }: { alive: RoleId[] }) {
  return (
    <div className="lineup" aria-hidden="true">
      {ALL.map((id, i) => (
        <div key={id} className={`spot spot-${id}`} style={{ ['--i' as string]: i }}>
          <Figure id={id} dead={!alive.includes(id)} />
        </div>
      ))}
    </div>
  );
}
