import type { Role } from '../content/game';
import { RoleIcon } from './Icon';
import { Stamp } from './Stamp';

type Props = { role: Role; open: boolean; onToggle: () => void };

/** Fascicolo coperto: il ruolo entra nella pagina solo quando è aperto. */
export function Dossier({ role, open, onToggle }: Props) {
  return (
    <button type="button" className="dossier" aria-expanded={open} onClick={onToggle}>
      <span className="dossier-tab">Fascicolo segreto</span>
      <span className="dossier-body">
        <span className="sheet">
          {open && (
            <>
              <RoleIcon id={role.id} className="sheet-icon" />
              <small>Il tuo ruolo sarebbe</small>
              <strong data-testid="dossier-role">{role.name}</strong>
              <span className="sheet-text">{role.detail}</span>
              <span className="hint">Tocca per chiudere</span>
            </>
          )}
        </span>
        <span className="cover">
          <span className="cover-lines" aria-hidden="true">
            <span>Nome: <b style={{ width: '7em' }} /></span>
            <span>Ruolo: <b style={{ width: '9em' }} /></span>
            <span>Complici: <b style={{ width: '5em' }} /></span>
          </span>
          <Stamp>Top secret</Stamp>
          <span className="hint">Tocca per aprire</span>
        </span>
      </span>
    </button>
  );
}
