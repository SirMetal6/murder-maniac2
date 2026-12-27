import { useEffect, useRef, useState } from 'react';
import type { Film, FilmCard } from '../../supabase/functions/_shared/ranking.ts';
import { avatarOf } from '../../supabase/functions/_shared/avatar.ts';
import { ROLES } from '../content/game';
import { isReady, request } from '../game/client';
import { Sheet } from '../game/Sheet';
import { Panel, Switch, useConfirm } from '../game/ui';
import { Avatar } from '../ui/Avatar';
import { Figure } from '../ui/Figure';
import { filmSteps } from '../ui/FilmArt';
import { Stats } from '../ui/Stats';
import { Cinema } from '../ui/Videos';

const FEW = 4;
const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
const day = (t: number) => new Intl.DateTimeFormat('it', { dateStyle: 'long', timeZone: 'Europe/Rome' }).format(t);
const winners = (m: { winner: string }) => (m.winner === 'maniac' ? 'Vincono i Maniac' : 'Vincono i Superstiti');
const Play = () => <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>;

/** Una partita: film, numeri, chi era chi. Il Mastermind può anche cambiarla. */
function MatchSheet({ film, master, onChange, onClose }: { film: Film; master: boolean; onChange: () => void; onClose: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [title, setTitle] = useState(film.title);
  const [saved, setSaved] = useState({ title: film.title, hidden: film.hidden });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { ask, dialog } = useConfirm();
  const people = film.people.map((p) => ({ ...p, avatar: p.avatar ?? avatarOf({ id: p.name }) }));
  const send = async (body: object, then: () => void) => {
    setBusy(true);
    setError('');
    try {
      await request({ id: film.id, ...body });
      then();
      onChange();
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <Sheet title={saved.title || `Partita del ${day(film.end)}`} onClose={onClose}>
      <p className="lead">{saved.title && `${day(film.end)}. `}{winners(film)}.</p>
      <button type="button" className="film-poster" onClick={() => setPlaying(true)}>
        <span className="film-frame" aria-hidden="true"><Figure id={film.winner === 'maniac' ? 'maniac' : 'sceriffo'} /><i><Play /></i></span>
        <span className="film-title">Guarda il film</span>
      </button>
      {master && (
        <Panel title="Modifica">
          <form className="inline" onSubmit={(e) => { e.preventDefault(); void send({ type: 'editMatch', title }, () => setSaved({ ...saved, title: title.trim() })); }}>
            <label className="field">Titolo<input value={title} maxLength={40} placeholder={`Partita del ${day(film.end)}`} onChange={(e) => setTitle(e.target.value)} /></label>
            <button className="btn btn-cream" disabled={busy || title.trim() === saved.title}>Salva</button>
          </form>
          <Switch label="Si vede in home" hint="Se la nascondi la vedi solo tu. I punti in classifica restano." on={!saved.hidden} disabled={busy} onChange={(on) => void send({ type: 'editMatch', hidden: !on }, () => setSaved({ ...saved, hidden: !on }))} />
          <button type="button" className="btn btn-quiet danger" disabled={busy} onClick={async () => { if (await ask({ title: 'Eliminare questa partita?', text: 'Spariscono il film e i numeri, e i suoi punti escono dalla classifica. Non si può annullare.', yes: 'Elimina per sempre' })) void send({ type: 'dropMatch' }, onClose); }}>Elimina la partita</button>
          {error && <p role="alert">{error}</p>}
        </Panel>
      )}
      <Panel title="La partita in numeri"><Stats list={film.stats} /></Panel>
      <Panel title="Chi era chi"><ul className="roll">{people.map((p) => <li key={p.name}><Avatar look={p.avatar} dead={!p.alive} /><div><b>{p.name}</b><small>{ROLES.find((r) => r.id === p.role)?.name}{!p.alive && ', fantasma'}</small></div><strong>+{p.points}</strong></li>)}</ul></Panel>
      {dialog}
      {playing && <Cinema id={film.id} title={saved.title || `Partita del ${day(film.end)}`} steps={filmSteps(film.story, people, film.stats)} next={{ label: 'Torna alla partita', go: () => setPlaying(false) }} onClose={() => setPlaying(false)} />}
    </Sheet>
  );
}

/** Le partite concluse, dalla più recente. */
export function Shelf({ onChange }: { onChange?: () => void }) {
  const [list, setList] = useState<FilmCard[] | null>(null);
  const [master, setMaster] = useState(false);
  const [all, setAll] = useState(false);
  const [film, setFilm] = useState<Film | null>(null);
  const [error, setError] = useState('');
  const wanted = useRef('');
  const load = () => {
    setError('');
    request({ type: 'archive' }).then((r) => { setList(r.archive ?? []); setMaster(!!r.master); }, (e) => setError((e as Error).message));
  };
  useEffect(() => {
    if (isReady()) load();
  }, []);
  const open = (id: string) => {
    setError('');
    wanted.current = id;
    request({ type: 'film', id }).then((r) => wanted.current === id && setFilm(r.film!), (e) => wanted.current === id && setError((e as Error).message));
  };
  return (
    <>
      <p className="story-lead">{list?.length ? (master ? 'Apri una partita per darle un titolo, nasconderla o eliminarla.' : 'Ogni partita conclusa diventa un film, con tutti i suoi numeri.') : !isReady() || error ? 'Qui finiscono i film delle partite giocate.' : list ? 'Ancora nessun film. Il primo arriva alla fine della prossima partita.' : 'Cerco le pellicole…'}</p>
      {!!list?.length && (
        <div className="shelf"><ul>{list.slice(0, all ? undefined : FEW).map((m, i) => (
          <li key={m.id}><button type="button" className={`reel${m.hidden ? ' is-hidden' : ''}`} style={{ ['--field' as string]: m.winner === 'maniac' ? 'var(--red)' : 'var(--role-spia)', ['--n' as string]: i % 5 }} onClick={() => open(m.id)}>
            <span className="reel-art" aria-hidden="true"><Figure id={m.winner === 'maniac' ? 'maniac' : 'sceriffo'} /><i><Play /></i></span>
            <b>{m.title || winners(m)}</b>
            <small>{m.hidden && 'Nascosta. '}{day(m.end)}. {many(m.players, 'giocatore', 'giocatori')}, {many(m.crimes, 'delitto', 'delitti')}{m.short && '. Solo il riassunto'}</small>
          </button></li>
        ))}</ul></div>
      )}
      {error && <p role="alert">{error}</p>}
      {error && !list && <button type="button" className="btn btn-line" onClick={load}>Riprova</button>}
      {!!list && list.length > FEW && !all && <button type="button" className="btn btn-line" onClick={() => setAll(true)}>Mostra tutte le {list.length} partite</button>}
      {film && <MatchSheet key={film.id} film={film} master={master} onChange={() => { load(); onChange?.(); }} onClose={() => setFilm(null)} />}
    </>
  );
}

/** In home, sotto la classifica. */
export const Archive = ({ onChange }: { onChange: () => void }) => (
  <section className="vault" aria-labelledby="archivio-partite" data-quiet><div className="wrap"><h2 id="archivio-partite">Archivio Partite</h2><Shelf onChange={onChange} /></div></section>
);
