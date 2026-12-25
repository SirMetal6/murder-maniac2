import { useEffect, useRef, useState } from 'react';
import { ROLES, type RoleId } from '../content/game';
import { Figure } from './Figure';
import { isStill } from './motion';

type Spot = { role: RoleId; /** Cambia a ogni ingresso: fa ripartire l'animazione. */ key: number; fx?: 'rise' | 'sink' | 'lunge' | 'fall' | 'lean' | 'shake' | 'hop'; dir?: number; ghost?: boolean; jail?: boolean; say?: string };
type Cast = Spot[];
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const CHAT: [string, string][] = [['Sei stato tu?', 'Chi, io?'], ['Dov’eri ieri?', 'A letto!'], ['Ti tengo d’occhio.', 'Anch’io.'], ['Hai un alibi?', 'Più o meno…'], ['Che fai lì?', 'Niente!']];
const TAP = ['Ehi!', 'Non sono io!', 'Shh.', 'Giù le mani!', 'Ho un alibi.', 'Chiedi a lui.'];
// Chi sta accanto a chi, sul telefono: prima la fila davanti, poi quella dietro.
const PAIRS = [[0, 2], [2, 4], [4, 6], [1, 3], [3, 5]];
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Sette volti del manifesto, diversi a ogni apertura. Ogni tanto parlano, si accusano, cambiano. E qualcuno muore. */
export function Lineup() {
  const box = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const [cast, setCast] = useState<Cast>(() => {
    const deck = ROLES.map((r) => r.id);
    return Array.from({ length: 7 }, (_, key) => ({ role: deck.splice(Math.floor(Math.random() * deck.length), 1)[0], key }));
  });
  const now = useRef(cast);
  const put = (changes: Record<number, Partial<Spot>>) => {
    now.current = now.current.map((s, i) => (changes[i] ? { ...s, ...changes[i] } : s));
    setCast(now.current);
  };
  const fresh = () => pick(ROLES.map((r) => r.id).filter((id) => id !== 'maniac' && !now.current.some((s) => s.role === id)));
  const enter = (role: RoleId): Partial<Spot> => ({ role, key: Math.random(), fx: 'rise', dir: undefined, ghost: false, jail: false, say: undefined });

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    let alive = true, seen = false, last = '';
    const watch = new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.3 });
    watch.observe(box.current!);
    // Ogni passo si ferma se la pagina non c'è più.
    const beat = async (ms: number) => { await wait(ms); if (!alive) throw new Error('fine'); };

    const swap = async () => {
      const i = Math.floor(Math.random() * 7);
      put({ [i]: { fx: 'sink' } }); await beat(420);
      put({ [i]: enter(fresh()) });
    };
    const talk = async () => {
      const [a, b] = pick(PAIRS), [ask, answer] = pick(CHAT);
      put({ [a]: { fx: 'lean', dir: 1, say: ask } }); await beat(1700);
      put({ [a]: { say: undefined }, [b]: { fx: 'lean', dir: -1, say: answer } }); await beat(1700);
      put({ [a]: { fx: undefined }, [b]: { fx: undefined, say: undefined } });
    };
    const kill = async () => {
      let [a, b] = pick(PAIRS);
      const there = now.current.findIndex((s) => s.role === 'maniac');
      if (there >= 0) { const pair = pick(PAIRS.filter((x) => x.includes(there))); a = there; b = pair[0] === there ? pair[1] : pair[0]; }
      const dir = b > a ? 1 : -1;
      if (there < 0) { put({ [a]: { fx: 'sink' } }); await beat(420); put({ [a]: enter('maniac') }); await beat(900); }
      put({ [a]: { say: 'Shh.' }, [b]: { fx: 'shake' } }); await beat(1300);
      put({ [a]: { say: undefined, fx: 'lunge', dir } }); await beat(330);
      put({ [b]: { fx: 'fall', dir, ghost: true } }); await beat(1000);
      const others = [0, 2, 4, 6].filter((i) => i !== a && i !== b), witness = pick(others);
      put({ [witness]: { fx: 'hop', say: 'Aiuto!' } }); await beat(1500);
      put({ [witness]: { fx: undefined, say: undefined }, [a]: { fx: 'sink' }, [b]: { fx: 'sink', ghost: false } }); await beat(450);
      put({ [a]: enter(fresh()) });
      put({ [b]: enter(fresh()) });
    };
    const accuse = async () => {
      const t = pick([0, 2, 4, 6]);
      put(Object.fromEntries(now.current.map((_, i) => [i, i === t ? { fx: 'shake', say: 'Non io!' } : { fx: 'lean', dir: i < t ? 1 : -1 }]))); await beat(1700);
      put({ [t]: { say: undefined, jail: true } }); await beat(1700);
      put(Object.fromEntries(now.current.map((_, i) => [i, { fx: i === t ? 'sink' : undefined, jail: false }]))); await beat(450);
      put({ [t]: enter(fresh()) });
    };
    const acts = { talk, kill, swap, accuse };
    void (async () => {
      try {
        await beat(2200);
        for (;;) {
          if (seen && !isStill() && document.visibilityState === 'visible') {
            // Mai due volte la stessa scenetta; il primo delitto arriva presto.
            const name = last === '' ? 'talk' : last === 'talk' ? pick(['kill', 'kill', 'accuse'] as const) : pick((['talk', 'kill', 'swap', 'accuse'] as const).filter((x) => x !== last));
            last = name;
            busy.current = true;
            await acts[name]();
            busy.current = false;
          }
          await beat(2200);
        }
      } catch { /* la pagina è cambiata */ }
    })();
    return () => { alive = false; watch.disconnect(); };
  }, []);

  // Chi viene toccato risponde.
  const poke = async (i: number) => {
    if (busy.current || isStill() || now.current[i].say) return;
    put({ [i]: { fx: 'hop', say: pick(TAP) } });
    await wait(1300);
    if (!busy.current) put({ [i]: { fx: undefined, say: undefined } });
  };

  return (
    <div ref={box} className="lineup" aria-hidden="true">{cast.map((s, i) => (
      <div key={i} className={`spot spot-${i}${s.fx ? ` is-${s.fx}` : ''}${s.say ? ' is-saying' : ''}`} data-role={s.role} style={{ ['--i' as string]: i, ['--dir' as string]: s.dir ?? 1 }} onClick={() => void poke(i)}>
        <div key={s.key} className="spot-body"><Figure id={s.role} /></div>
        {s.jail && <svg className="spot-jail" viewBox="0 0 100 110"><path d="M8 4V106M29 4V106M50 4V106M71 4V106M92 4V106M2 6H98M2 104H98" /></svg>}
        {s.ghost && <div className="spot-ghost"><svg viewBox="0 0 60 70"><path d="M6 66V30a24 24 0 0 1 48 0v36l-9-8-8 8-7-8-7 8-8-8z" fill="var(--cream)" /><circle cx="22" cy="30" r="4.500" fill="var(--ink)" /><circle cx="38" cy="30" r="4.500" fill="var(--ink)" /></svg></div>}
        {s.say && <span className="spot-say">{s.say}</span>}
      </div>
    ))}</div>
  );
}
