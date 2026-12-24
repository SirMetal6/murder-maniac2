import { useState } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import type { Act } from './useGame';
import { left, Meter, Panel, useNow } from './ui';

export const canCast = (v: PlayerView) => v.game.status === 'running' && v.tribunal.open && v.me.canVote && !v.me.vote;

type Last = NonNullable<PlayerView['tribunal']['last']>;

export function Results({ last, name }: { last: Last; name: (id: string | null) => string }) {
  const max = Math.max(1, ...last.tally.map((t) => t.votes));
  return (
    <Panel title={last.condemned ? `Condanna per ${name(last.condemned)}` : 'Nessuna condanna'} side={last.vetoed ? 'Annullato dal Giudice' : undefined} tone={last.condemned && !last.vetoed ? 'red' : undefined}>
      {last.tally.length ? (
        <ol className="tally" key={last.at}>
          {last.tally.map((t, i) => (
            <li key={String(t.target)} style={{ ['--i' as string]: i }}>
              <span>{name(t.target)}</span><b>{t.votes}</b><i style={{ width: `${(t.votes / max) * 100}%` }} />
            </li>
          ))}
        </ol>
      ) : <p>Nessuno ha votato.</p>}
      {last.ballots && (
        <details><summary>Chi ha votato chi</summary>
          <ul className="ballots">{last.ballots.map((b) => <li key={b.voter}><b>{name(b.voter)}</b> {b.stored ? 'ha messo da parte il voto' : `ha scelto ${name(b.target)}`}</li>)}</ul>
        </details>
      )}
    </Panel>
  );
}

export function Court({ view, act, busy }: { view: PlayerView; act: Act; busy: boolean }) {
  const { me, tribunal: t, game } = view;
  const now = useNow(view.now, game.pausedAt);
  const [choice, setChoice] = useState<string | null | undefined>(undefined);
  const [use, setUse] = useState(0);
  const name = (id: string | null) => (id === null ? 'Nessun colpevole' : view.players.find((p) => p.id === id)?.name ?? 'Un giocatore uscito');
  const mayor = me.role === 'sindaco' && me.alive;

  return (
    <>
      {t.open ? (
        <Panel title="Il Tribunale è aperto" side={t.endsAt && <time>{left(t.endsAt - now)}</time>} tone="red">
          <p>{t.openVote ? 'Il voto è palese: tutti vedranno la tua scelta.' : 'Il voto è segreto.'} Hanno votato in {t.cast}.</p>
        </Panel>
      ) : (
        <Panel title="Il Tribunale è chiuso">
          <p>Se bastano le richieste, il Mastermind può aprire una seduta.</p>
          <Meter value={t.asked} max={t.needed} label="Richieste" />
          <button type="button" className="btn btn-cream" disabled={busy || me.askedTribunal || !me.alive || game.status !== 'running'} onClick={() => act({ type: 'askTribunal' })}>{me.askedTribunal ? 'Richiesta inviata' : 'Chiedi il Tribunale'}</button>
        </Panel>
      )}
      {t.open && me.vote && (
        <Panel title="Hai votato"><p>{me.vote.stored ? 'Hai messo da parte il tuo voto.' : `${name(me.vote.target)}${me.vote.weight > 1 ? `, con ${me.vote.weight} voti` : ''}.`} Il voto non si può cambiare.</p></Panel>
      )}
      {t.open && !me.vote && !me.canVote && <Panel title="Non puoi votare"><p>{me.alive ? 'Hai perso il diritto di voto.' : 'I fantasmi restano a guardare.'}</p></Panel>}
      {canCast(view) && (
        <form className="vote" onSubmit={(e) => { e.preventDefault(); if (choice !== undefined) void act({ type: 'vote', target: choice, use }); }}>
          <fieldset>
            <legend>Chi è il Maniac?</legend>
            {[...view.players.filter((p) => p.alive && p.id !== me.id).map((p) => p.id), null].map((id) => (
              <label key={String(id)} className={id === null ? 'none' : undefined}>
                <input type="radio" name="vote" checked={choice === id} onChange={() => setChoice(id)} /><span>{name(id)}</span>
              </label>
            ))}
          </fieldset>
          {mayor && me.reserve > 0 && (
            <label className="field">Voti da parte da usare: {use} di {me.reserve}
              <input type="range" min={0} max={me.reserve} value={use} onChange={(e) => setUse(Number(e.target.value))} />
            </label>
          )}
          <button className="btn btn-red" disabled={busy || choice === undefined}>{choice === undefined ? 'Scegli un nome' : choice === null ? 'Conferma: nessun colpevole' : `Conferma: ${name(choice)}`}</button>
          {mayor && <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => act({ type: 'abstain' })}>Metti da parte il voto</button>}
        </form>
      )}
      {t.last && !t.open && <Results last={t.last} name={name} />}
    </>
  );
}
