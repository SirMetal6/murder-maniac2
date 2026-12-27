import { useEffect, useState } from 'react';
import { POINTS, type Ranking as Data, type Row } from '../../supabase/functions/_shared/ranking.ts';
import { ROLES, type RoleId } from '../content/game';
import { isReady, request } from '../game/client';
import { avatarOf } from '../../supabase/functions/_shared/avatar.ts';
import { Avatar } from '../ui/Avatar';
import { Figure } from '../ui/Figure';
import { Suspect } from '../ui/Scenes';

let last: Data | null = null;

export function useRanking() {
  const [data, setData] = useState(last);
  const [error, setError] = useState('');
  const load = () => {
    setError('');
    request({ type: 'ranking' }).then(({ ranking }) => setData((last = ranking!)), (e) => setError((e as Error).message));
  };
  useEffect(() => {
    if (isReady()) load();
  }, []);
  return { data, error, load, open: isReady() };
}

const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;
const roleName = (id: RoleId) => ROLES.find((r) => r.id === id)!.name;

/** Le partite più vecchie non ricordano l'avatar: ne nasce uno dal nome. */
const face = (p: Pick<Row, 'name'> & Partial<Pick<Row, 'avatar'>>) => p.avatar ?? avatarOf({ id: p.name });

/** Il primo sta al centro e più in alto; per chi ascolta l'ordine resta 1, 2, 3. */
export function Podium({ rows }: { rows: Row[] }) {
  return (
    <ol className={`podium of-${Math.min(3, rows.length)}`}>
      {rows.slice(0, 3).map((r, i) => (
        <li key={r.name} className={`step-${i + 1}`} style={{ ['--field' as string]: `var(--role-${r.role})` }}>
          <div className="winner"><Avatar look={face(r)} /></div>
          <div className="block"><span className="place">{r.position}</span><strong>{r.name}</strong><span>{many(r.points, 'punto', 'punti')}</span></div>
        </li>
      ))}
    </ol>
  );
}

/** Prima della prima partita il podio c'è già, senza nomi. */
export const EmptyPodium = () => (
  <ol className="podium" aria-hidden="true">
    {[1, 2, 3].map((n) => <li key={n} className={`step-${n}`}><div className="winner"><Suspect /></div><div className="block"><span className="place">{n}</span></div></li>)}
  </ol>
);

export function RankingPage() {
  const { data, error, load, open } = useRanking();
  const rows = data?.rows ?? [];
  const top = rows[0]?.points || 1;
  return (
    <div className="ranking">
      <section className="rank-hero">
        <h1>{rows.length ? <>Chi comanda<br />in città</> : 'Il podio è vuoto.'}</h1>
        {rows.length > 0 && <><div className="confetti" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ ['--i' as string]: i, ['--late' as string]: (i * 7) % 18 }} />)}</div><Podium rows={rows} /></>}
        {!rows.length && <><p>{!open ? 'La classifica si accende insieme agli accessi.' : error || (data ? 'La prima partita conclusa finisce qui, con punti e titoli.' : 'Conto i punti…')}</p>{error && <button type="button" className="btn btn-ink" onClick={load}>Riprova</button>}<div className="peek"><Figure id="maniac" /></div></>}
      </section>
      {rows.length > 0 && data && (
        <div className="wrap rank-body">
          <section aria-labelledby="tutti">
            <h2 id="tutti">Tutti i punti</h2>
            <ol className="table">
              {rows.map((r, i) => (
                <li key={r.name} style={{ ['--field' as string]: `var(--role-${r.role})`, ['--i' as string]: Math.min(i, 12), ['--part' as string]: r.points / top }}>
                  <details>
                    <summary>
                      <span className="place">{r.position}</span>
                      <Avatar look={face(r)} />
                      <span className="who"><b>{r.name}</b><small>{many(r.wins, 'vittoria', 'vittorie')} in {many(r.matches, 'partita', 'partite')}</small></span>
                      <span className="points"><b>{r.points}</b><small>{r.points === 1 ? 'punto' : 'punti'}</small></span>
                      <i className="bar" aria-hidden="true" />
                    </summary>
                    <dl>
                      <div><dt>In vita alla fine</dt><dd>{r.survived}</dd></div>
                      <div><dt>Delitti</dt><dd>{r.kills}</dd></div>
                      <div><dt>Voti azzeccati</dt><dd>{r.votes}</dd></div>
                      <div><dt>Ruolo più frequente</dt><dd>{roleName(r.role)}</dd></div>
                    </dl>
                  </details>
                </li>
              ))}
            </ol>
          </section>
          {data.awards.length > 0 && (
            <section aria-labelledby="titoli">
              <h2 id="titoli">Titoli conquistati</h2>
              <ul className="awards">{data.awards.map((a) => <li key={a.title}><Avatar look={face(rows.find((r) => r.name === a.name) ?? a)} /><h3>{a.title}</h3><p><b>{a.name}</b>{a.text}</p></li>)}</ul>
            </section>
          )}
          <section aria-labelledby="archivio">
            <h2 id="archivio">Partite giocate</h2>
            <ul className="archive">
              {data.matches.map((m) => (
                <li key={m.id}>
                  <details>
                    <summary><time dateTime={new Date(m.end).toISOString()}>{new Intl.DateTimeFormat('it', { dateStyle: 'long' }).format(m.end)}</time><b>{m.title || (m.winner === 'maniac' ? 'Hanno vinto i Maniac' : 'Hanno vinto i Superstiti')}</b><small>{many(m.crimes, 'delitto', 'delitti')}, {many(m.players.length, 'giocatore', 'giocatori')}</small></summary>
                    <ul>{m.players.map((p) => <li key={p.name}><Avatar look={p.avatar ?? face(rows.find((r) => r.name === p.name) ?? p)} dead={!p.alive} /><span className="who"><b>{p.name}</b><small>{roleName(p.role)}{!p.alive && ', fantasma'}{!!p.guessed && `, ${p.guessed} ${p.guessed === 1 ? 'ruolo indovinato' : 'ruoli indovinati'}`}</small></span><b>+{p.points}</b></li>)}</ul>
                  </details>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="punti">
            <h2 id="punti">Come si fanno i punti</h2>
            <dl className="scoring">
              <div><dt>La tua fazione vince</dt><dd>+{POINTS.win}</dd></div>
              <div><dt>Lo Sceriffo colpisce un Maniac</dt><dd>+{POINTS.hit}</dd></div>
              <div><dt>Arrivi in vita alla fine</dt><dd>+{POINTS.alive}</dd></div>
              <div><dt>Voti contro un vero Maniac</dt><dd>+{POINTS.vote}</dd></div>
              <div><dt>Gara dei fantasmi: primo, secondo, terzo</dt><dd>+{POINTS.ghosts.join(', +')}</dd></div>
              <div><dt>Gara dei fantasmi: gli altri con almeno un ruolo giusto</dt><dd>+1</dd></div>
              <div><dt>Commetti un delitto</dt><dd>+{POINTS.kill}</dd></div>
            </dl>
          </section>
        </div>
      )}
    </div>
  );
}
