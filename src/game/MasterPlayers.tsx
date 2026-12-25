import { Fragment, useEffect, useState } from 'react';
import type { NewCode } from '../../supabase/functions/_shared/api.ts';
import { DAY, suggestRoles } from '../../supabase/functions/_shared/engine.ts';
import type { MasterView } from '../../supabase/functions/_shared/views.ts';
import { FACTIONS, ROLES, type Faction, type RoleId } from '../content/game';
import type { Act } from './useGame';
import { FACTION } from '../../supabase/functions/_shared/roles.ts';
import { Avatar } from '../ui/Avatar';
import { renderSVG } from 'uqr';
import { inviteLink, pretty } from './invite';
import { Face, Panel, Switch, type Ask } from './ui';

export type AreaProps = { view: MasterView; act: Act; busy: boolean; ask: Ask };
type MPlayer = MasterView['players'][number];
const roleName = (id: RoleId | null) => ROLES.find((r) => r.id === id)?.name ?? 'Senza ruolo';

/** Il QR si inquadra intero, senza la barra davanti. */
const center = (el: HTMLElement | null) => el?.scrollIntoView?.({ block: 'center' });

export function Codes({ codes, onClose }: { codes: NewCode[]; onClose: () => void }) {
  const [copied, setCopied] = useState('');
  const [shown, setShown] = useState<string | null>(null);
  const share = async (c: NewCode) => {
    const url = inviteLink(c);
    try {
      if (navigator.share) await navigator.share({ title: 'Murder Maniac', text: `${c.name}, questo link è solo tuo.`, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(`Link di ${c.name} copiato.`);
      }
    } catch (e) {
      // Chi chiude il pannello di condivisione ha solo cambiato idea.
      if ((e as Error).name !== 'AbortError') setCopied('Non riesco a condividere: usa il QR o il codice.');
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(codes.map((c) => `${c.name}: ${pretty(c.code)}\n${inviteLink(c)}`).join('\n\n'));
      setCopied('Codici e link copiati.');
    } catch {
      setCopied('Copia non riuscita: annotali a mano.');
    }
  };
  return (
    <Panel title="Codici da consegnare" tone="cream">
      <p>Con il link o il QR si entra con un tocco; il codice serve per rientrare. Dalli a ciascuno in privato: quando chiudi questo riquadro non si potranno più vedere, solo rigenerare.</p>
      <ul className="codes">{codes.map((c) => <li key={c.id}><b>{c.name}</b><code>{pretty(c.code)}</code>
        <div className="buttons"><button type="button" className="mini" aria-label={`Manda il link a ${c.name}`} onClick={() => share(c)}>Manda il link</button><button type="button" className="mini" aria-label={`${shown === c.id ? 'Chiudi' : 'Mostra'} il QR di ${c.name}`} aria-expanded={shown === c.id} onClick={() => setShown(shown === c.id ? null : c.id)}>{shown === c.id ? 'Chiudi il QR' : 'Mostra il QR'}</button></div>
        {shown === c.id && <div className="qr" ref={center} role="img" aria-label={`Codice QR per far entrare ${c.name}`} dangerouslySetInnerHTML={{ __html: renderSVG(inviteLink(c), { border: 3 }) }} />}</li>)}</ul>
      <button type="button" className="btn btn-ink" onClick={copy}>Copia tutti</button>
      <button type="button" className="btn btn-line dark-line" onClick={onClose}>Li ho consegnati</button>
      <p role="status">{copied}</p>
    </Panel>
  );
}

function Edit({ p, prey, powers, act, busy, ask, onCodes }: { p: MPlayer; prey?: string; powers: MasterView['powers']; act: Act; busy: boolean; ask: Ask; onCodes: (c: NewCode[]) => void }) {
  const [name, setName] = useState(p.name);
  const edit = (patch: Record<string, unknown>) => act({ type: 'editPlayer', id: p.id, patch });
  const power = p.role && ({ sceriffo: 'Colpo già usato', giudice: 'Veto già usato' } as Partial<Record<RoleId, string>>)[p.role];
  const held = (['blackout', 'conceal'] as const).filter((k) => powers[k] === p.id).map((k) => (k === 'blackout' ? 'Blackout' : 'Occultamento'));
  return (
    <div className="edit">
      {p.role === 'maniac' && <p><b>Poteri:</b> {held.join(' e ') || 'nessuno, li hanno i complici'}</p>}
      {p.role === 'cacciatore' && p.prey && <p><b>Bersaglio:</b> {prey ?? 'da scegliere'}</p>}
      <form className="inline" onSubmit={(e) => { e.preventDefault(); void edit({ name }); }}>
        <label className="field">Nome<input value={name} maxLength={24} required onChange={(e) => setName(e.target.value)} /></label>
        <button className="btn btn-quiet" disabled={busy || name.trim() === p.name}>Salva</button>
      </form>
      <label className="field">Ruolo
        <select value={p.role ?? ''} onChange={(e) => edit({ role: e.target.value || null })}>
          <option value="">Senza ruolo</option>
          {(Object.keys(FACTIONS) as Faction[]).map((f) => <optgroup key={f} label={FACTIONS[f].name}>{ROLES.filter((r) => r.faction === f).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</optgroup>)}
        </select>
      </label>
      <Switch label="In vita" hint={p.alive ? undefined : 'Riportandolo in vita, un delitto non ancora annunciato viene cancellato.'} on={p.alive} disabled={busy} onChange={async (alive) => {
        if (alive || (await ask({ title: `Eliminare ${p.name}?`, text: 'Diventa subito un fantasma, senza un bollettino.', yes: 'Elimina' }))) void edit({ alive });
      }} />
      <Switch label="Può votare" on={p.canVote} disabled={busy} onChange={(canVote) => edit({ canVote })} />
      {power && <Switch label={power} on={p.abilityUsed} disabled={busy} onChange={(abilityUsed) => edit({ abilityUsed })} />}
      {p.role === 'sindaco' && (
        <div className="stepper"><span>Voti da parte</span>
          <button type="button" aria-label="Un voto in meno" disabled={busy || p.reserve === 0} onClick={() => edit({ reserve: p.reserve - 1 })}>−</button><output>{p.reserve}</output>
          <button type="button" aria-label="Un voto in più" disabled={busy} onClick={() => edit({ reserve: p.reserve + 1 })}>+</button>
        </div>
      )}
      <button type="button" className="btn btn-quiet" disabled={busy} onClick={async () => {
        if (!(await ask({ title: `Nuovo codice per ${p.name}?`, text: 'Avrai anche il link e il QR. Il codice di prima smette di funzionare e il suo telefono esce dalla partita.', yes: 'Crea il codice' }))) return;
        const { codes } = await act({ type: 'renewCode', id: p.id });
        if (codes) onCodes(codes);
      }}>Nuovo codice, link e QR</button>
      <button type="button" className="btn btn-quiet danger" disabled={busy} onClick={async () => {
        if (await ask({ title: `Togliere ${p.name}?`, text: 'Esce dalla partita con ruolo, voti e appunti. Non si può annullare.', yes: 'Togli dalla partita' })) void act({ type: 'removePlayer', id: p.id });
      }}>Togli dalla partita</button>
    </div>
  );
}

export function MasterPlayers({ view, act, busy, ask, onCodes }: AreaProps & { onCodes: (c: NewCode[]) => void }) {
  const total = view.players.length;
  const [names, setNames] = useState('');
  const [counts, setCounts] = useState(() => suggestRoles(total));
  const [days, setDays] = useState('7');
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => setCounts(suggestRoles(total)), [total]);
  const list = names.split(/[\n,;]+/).map((n) => n.trim()).filter(Boolean);
  const chosen = Object.values(counts).reduce((a, b) => a + b, 0);
  const setup = view.game.status === 'setup';
  const ready = total >= 3 && view.players.every((p) => p.role);

  return (
    <>
      {setup && (
        <Panel title="1. Chi gioca">
          <form onSubmit={async (e) => {
            e.preventDefault();
            const { ok, codes } = await act({ type: 'addPlayers', names: list });
            if (ok) setNames('');
            if (codes) onCodes(codes);
          }}>
            <label className="field">Nomi, uno per riga
              <textarea rows={5} value={names} onChange={(e) => setNames(e.target.value)} placeholder={'Ada\nBruno\nCarla'} />
            </label>
            <button className="btn btn-red" disabled={busy || !list.length}>{list.length > 1 ? `Aggiungi ${list.length} giocatori` : 'Aggiungi'}</button>
          </form>
        </Panel>
      )}
      {setup && total >= 3 && (
        <Panel title="2. I ruoli" side={`${chosen} su ${total}`}>
          <p>La proposta è già bilanciata per {total} giocatori.</p>
          {total >= 5 && <button type="button" className="btn btn-cream" onClick={() => setCounts(suggestRoles(total, Math.random))}>Proponi altri ruoli</button>}
          {ROLES.map((r, i) => (
            <Fragment key={r.id}>{ROLES[i - 1]?.faction !== r.faction && <h3 className="side-title">{r.faction === 'maniac' ? 'Maniac e Special Maniac' : FACTIONS[r.faction].name}</h3>}<div className="stepper"><Face role={r.id} /><span>{r.name}</span>
              <button type="button" aria-label={`${r.name}: uno in meno`} disabled={counts[r.id] === 0} onClick={() => setCounts({ ...counts, [r.id]: counts[r.id] - 1 })}>−</button><output>{counts[r.id]}</output>
              <button type="button" aria-label={`${r.name}: uno in più`} onClick={() => setCounts({ ...counts, [r.id]: counts[r.id] + 1 })}>+</button>
            </div></Fragment>
          ))}
          <button type="button" className="btn btn-red" disabled={busy || chosen !== total} onClick={() => act({ type: 'assignRoles', counts })}>{chosen === total ? 'Mescola e assegna' : chosen < total ? `Mancano ${total - chosen} ruoli` : `${chosen - total} ruoli di troppo`}</button>
        </Panel>
      )}
      {setup && ready && (
        <Panel title="3. Si comincia">
          <label className="field">Durata
            <select value={days} onChange={(e) => setDays(e.target.value)}><option value="1">24 ore</option><option value="3">3 giorni</option><option value="7">7 giorni</option><option value="">Senza limite</option></select>
          </label>
          <button type="button" className="btn btn-red" disabled={busy} onClick={() => act({ type: 'start', durationMs: days ? Number(days) * DAY : null })}>Inizia la partita</button>
        </Panel>
      )}
      <Panel title="Giocatori" side={`${view.players.filter((p) => p.alive).length} vivi su ${total}`}>
        {!total && <p>Ancora nessuno.</p>}
        <ul className="people">
          {view.players.map((p) => (
            <li key={p.id} className={[open === p.id && 'is-open', !p.alive && 'gone', p.role && FACTION[p.role] === 'maniac' && 'light'].filter(Boolean).join(' ') || undefined} style={p.role ? { ['--field' as string]: `var(--role-${p.role})` } : undefined}>
              <button type="button" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>
                <Avatar look={p.avatar} dead={!p.alive} />
                <span><b>{p.name}</b><small>{roleName(p.role)}{!p.alive && (p.pending ? ', fantasma in segreto' : ', fantasma')}{!p.canVote && ', senza voto'}</small></span>{p.role && <Face role={p.role} dead={!p.alive} />}
              </button>
              {open === p.id && <Edit powers={view.powers} prey={view.players.find((x) => x.id === p.prey)?.name} p={p} act={act} busy={busy} ask={ask} onCodes={onCodes} />}
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
