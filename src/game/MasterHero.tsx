import { useState } from 'react';
import type { MasterView } from '../../supabase/functions/_shared/views.ts';
import { INTEL } from '../../supabase/functions/_shared/intel.ts';
import { isManiac } from '../../supabase/functions/_shared/roles.ts';
import type { RoleId } from '../content/game';
import { Figure } from '../ui/Figure';
import { left } from './ui';

export type Area = 'people' | 'crimes' | 'court' | 'messages' | 'settings';
/** Ogni sezione ha il colore di un personaggio. */
export const AREAS: Record<Area, { title: string; who: RoleId }> = {
  people: { title: 'La città', who: 'superstite' },
  crimes: { title: 'I delitti', who: 'maniac' },
  court: { title: 'Il Tribunale', who: 'giudice' },
  messages: { title: 'I messaggi', who: 'spia' },
  settings: { title: 'Le regole', who: 'sceriffo' },
};

type Fact = [value: string | number, label: string];
function facts(view: MasterView, area: Area, now: number): Fact[] {
  const { players, tribunal: t, intel, game } = view;
  const alive = players.filter((p) => p.alive);
  const maniacs = alive.filter(isManiac).length;
  const one = (n: number, single: string, many: string): Fact => [n, n === 1 ? single : many];
  const waiting = view.allBulletins.filter((b) => b.publishAt > now).length;
  return {
    people: [[`${alive.length}/${players.length}`, 'in vita'], one(maniacs, 'Maniac vivo', 'Maniac vivi'), one(alive.length - maniacs, 'altro vivo', 'altri vivi')] as Fact[],
    crimes: [one(view.kills, 'delitto', 'delitti'), one(view.reports.filter((r) => r.status === 'waiting').length, 'da confermare', 'da confermare'), one(waiting, 'in uscita', 'in uscita')],
    court: t.open ? [one(Object.keys(t.votes).length, 'voto', 'voti'), [t.endsAt ? left(t.endsAt - now) : 'Aperto', 'alla chiusura']] as Fact[] : [[`${t.asked}/${t.needed}`, 'richieste']] as Fact[],
    messages: [one(view.spy.filter((x) => x.kind === 'question' && !x.answer).length, 'domanda aperta', 'domande aperte'), [`${view.reachable.length}/${players.length}`, 'con notifiche']] as Fact[],
    settings: [[game.endsAt === null ? 'Senza limite' : left(game.endsAt - now), 'alla fine'], [intel.active[0] ? INTEL[intel.active[0].id].name : 'Nessuna', 'regola attiva']] as Fact[],
  }[area];
}

/** Cosa aspetta il Mastermind nelle altre sezioni. */
function todo(view: MasterView): { area: Area; text: string }[] {
  if (view.game.status !== 'running') return [];
  const name = (id: string) => view.players.find((p) => p.id === id)?.name ?? 'Qualcuno';
  const reports = view.reports.filter((r) => r.status === 'waiting');
  return [
    ...(reports.length ? [{ area: 'crimes' as const, text: reports.length === 1 ? `${name(reports[0].by)}: ${reports[0].shot ? 'colpo' : 'delitto'} da confermare` : `${reports.length} morti da confermare` }] : []),
    ...(!view.tribunal.open && view.tribunal.asked >= view.tribunal.needed ? [{ area: 'court' as const, text: 'Vogliono il Tribunale' }] : []),
    ...(view.spy.some((x) => x.kind === 'question' && !x.answer) ? [{ area: 'messages' as const, text: 'La Spia aspetta una risposta' }] : []),
  ];
}

export function MasterHero({ view, area, now, onGo }: { view: MasterView; area: Area; now: number; onGo: (a: Area) => void }) {
  const { title, who } = AREAS[area];
  const list = todo(view).filter((x) => x.area !== area);
  const [jump, setJump] = useState(0);
  return (
    <>
      <section className="area-hero">
        <h2>{title}</h2>
        <ul>{facts(view, area, now).map(([value, label]) => <li key={label}><b>{value}</b><small>{label}</small></li>)}</ul>
        <button type="button" className="hero-figure" aria-label="Saluta" onClick={() => setJump(jump + 1)}><span key={jump} className={jump ? 'jump' : undefined}><Figure id={who} /></span></button>
      </section>
      {list.length > 0 && <nav className="todo" aria-label="Da fare">{list.map((x) => <button key={x.area} type="button" className="mini" style={{ ['--field' as string]: `var(--role-${AREAS[x.area].who})` }} data-area={x.area} onClick={() => onGo(x.area)}>{x.text}</button>)}</nav>}
    </>
  );
}
