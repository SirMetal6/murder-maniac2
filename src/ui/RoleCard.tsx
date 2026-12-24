import { useId, useState } from 'react';
import type { Role } from '../content/game';
import { Chevron, RoleIcon } from './Icon';

export function RoleCard({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <li className="role">
      <h4>
        <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <RoleIcon id={role.id} className="role-icon" color={`var(--role-${role.id})`} />
          <span>
            <span className="role-name" style={{ color: `var(--role-${role.id})` }}>{role.name}</span>
            <span className="role-power">{role.power}</span>
          </span>
          <Chevron />
        </button>
      </h4>
      <p className="role-detail" id={id} hidden={!open}>{role.detail}</p>
    </li>
  );
}
