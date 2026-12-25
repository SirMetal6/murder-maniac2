import { UPDATES, type Update } from '../content/updates';
import { getToken } from '../game/client';

const day = (iso: string) => new Intl.DateTimeFormat('it', { dateStyle: 'long' }).format(new Date(`${iso}T12:00:00`));

export const UpdateCard = ({ u, level = 'h2' }: { u: Update; level?: 'h2' | 'h3' }) => {
  const Title = level;
  return <article className="update"><p className="update-tag"><b>{u.version}</b><time dateTime={u.date}>{day(u.date)}</time></p><Title>{u.title}</Title><ul>{u.notes.map((n) => <li key={n}>{n}</li>)}</ul></article>;
};

export const UpdatesPage = () => (
  <div className="updates">
    <h1>Aggiornamenti</h1>
    <div className="update-list">{UPDATES.map((u) => <UpdateCard key={u.version} u={u} />)}</div>
    <a className="btn btn-red" href={getToken() ? '#/gioco' : '#/'}>{getToken() ? 'Torna alla partita' : 'Torna alla home'}</a>
  </div>
);
