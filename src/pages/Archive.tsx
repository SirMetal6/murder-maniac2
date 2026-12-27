import { useEffect, useRef, useState } from 'react';
import { avatarOf } from '../../supabase/functions/_shared/avatar.ts';
import type { Film, FilmCard } from '../../supabase/functions/_shared/ranking.ts';
import { isReady, request } from '../game/client';
import { Figure } from '../ui/Figure';
import { filmSteps } from '../ui/FilmArt';
import { Cinema } from '../ui/Videos';

const FEW = 4;
const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
const day = (t: number) => new Intl.DateTimeFormat('it', { dateStyle: 'long', timeZone: 'Europe/Rome' }).format(t);

/** In home, sotto la classifica: i film di tutte le partite concluse. */
export function Archive() {
  const [list, setList] = useState<FilmCard[] | null>(null);
  const [all, setAll] = useState(false);
  const [film, setFilm] = useState<Film | null>(null);
  const [error, setError] = useState('');
  const wanted = useRef('');
  const load = () => {
    setError('');
    request({ type: 'archive' }).then((r) => setList(r.archive ?? []), (e) => setError((e as Error).message));
  };
  useEffect(() => {
    if (isReady()) load();
  }, []);
  const watch = (id: string) => {
    setError('');
    wanted.current = id;
    request({ type: 'film', id }).then((r) => wanted.current === id && setFilm(r.film!), (e) => wanted.current === id && setError((e as Error).message));
  };
  const looks = (name: string) => film?.people.find((p) => p.name === name)?.avatar ?? avatarOf({ id: name });
  return (
    <section className="vault" aria-labelledby="archivio-partite" data-quiet>
      <div className="wrap">
        <h2 id="archivio-partite">Archivio Partite</h2>
        <p className="story-lead">{list?.length ? 'Ogni partita conclusa diventa un film. Rivedi chi ha colpito, chi è stato condannato e come è finita.' : !isReady() || error ? 'Qui finiscono i film delle partite giocate.' : list ? 'Ancora nessun film. Il primo arriva alla fine della prossima partita.' : 'Cerco le pellicole…'}</p>
        {!!list?.length && (
          <div className="shelf"><ul className="is-wide">{list.slice(0, all ? undefined : FEW).map((m, i) => (
            <li key={m.id}><button type="button" className="reel" style={{ ['--field' as string]: m.winner === 'maniac' ? 'var(--red)' : 'var(--role-spia)', ['--n' as string]: i % 5 }} onClick={() => watch(m.id)}>
              <span className="reel-art" aria-hidden="true"><Figure id={m.winner === 'maniac' ? 'maniac' : 'sceriffo'} /><i><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg></i></span>
              <b>{m.winner === 'maniac' ? 'Vincono i Maniac' : 'Vincono i Superstiti'}</b>
              <small>{day(m.end)}. {many(m.players, 'giocatore', 'giocatori')}, {many(m.crimes, 'delitto', 'delitti')}{m.short && '. Solo il riassunto'}</small>
            </button></li>
          ))}</ul></div>
        )}
        {error && <p role="alert">{error}</p>}
        {error && !list && <button type="button" className="btn btn-line" onClick={load}>Riprova</button>}
        {!!list && list.length > FEW && !all && <button type="button" className="btn btn-line" onClick={() => setAll(true)}>Mostra tutte le {list.length} partite</button>}
      </div>
      {film && <Cinema id={film.id} title={`Partita del ${day(film.end)}`} steps={filmSteps(film.story, looks, film.people.map((p) => p.name))} next={{ label: 'Torna all’archivio', go: () => setFilm(null) }} onClose={() => setFilm(null)} />}
    </section>
  );
}
