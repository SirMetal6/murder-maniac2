import type { View } from '../../supabase/functions/_shared/views.ts';
import { FACTIONS, ROLES, RULES, WEAPONS, type Faction } from '../content/game';
import { Figure } from '../ui/Figure';
import { RULE_ART, WEAPON_ART } from '../ui/Props';
import { Story } from '../ui/Story';
import { Sheet } from './Sheet';

/** Tutti i ruoli della partita: quali, quanti e cosa fanno. Mai chi li ha. */
export function RolesSheet({ view, onClose }: { view: View; onClose: () => void }) {
  const count = (id: string) => view.roles.find((r) => r.id === id)?.count ?? 0;
  const total = view.roles.reduce((n, r) => n + r.count, 0);
  return (
    <Sheet title="Ruoli in partita" onClose={onClose}>
      {!total && <p className="lead">Il Mastermind non ha ancora assegnato i ruoli.</p>}
      {(['superstiti', 'maniac', 'neutrale'] as Faction[]).map((f) => {
        const list = ROLES.filter((r) => r.faction === f && count(r.id));
        const n = list.reduce((sum, r) => sum + count(r.id), 0);
        return n > 0 && (
          <section key={f} className={`side-${f}`} aria-labelledby={`side-${f}`}>
            <h3 id={`side-${f}`} className="side-title">{FACTIONS[f].name}<span>{n} su {total}</span></h3>
            <p className="lead">{FACTIONS[f].goal}</p>
            <ul className="role-list">{list.map((r) => (
              <li key={r.id} className={f === 'maniac' ? 'light' : undefined} style={{ ['--field' as string]: `var(--role-${r.id})` }}>
                <div className="role-list-art"><Figure id={r.id} /></div>
                <div><h4>{r.name}</h4><p><b>{r.power}.</b> {r.detail}</p></div>
                <span className="role-count" aria-label={`${count(r.id)} in partita`}>×{count(r.id)}</span>
              </li>
            ))}</ul>
          </section>
        );
      })}
    </Sheet>
  );
}

export const GuideSheet = ({ onClose }: { onClose: () => void }) => (
  <Sheet title="Come si gioca" onClose={onClose}>
    <Story />
    <h3 className="side-title">Le tre regole</h3>
    <ul className="recap">{RULES.map((r, i) => <li key={r.title}>{RULE_ART[i]}<div><h4>{r.title}</h4><p>{r.text}</p></div></li>)}</ul>
    <h3 className="side-title">Le armi</h3>
    <ul className="recap">{WEAPONS.map((w, i) => <li key={w.title}>{WEAPON_ART[i]}<div><h4>{w.title}</h4><p>{w.text}</p></div></li>)}</ul>
  </Sheet>
);
