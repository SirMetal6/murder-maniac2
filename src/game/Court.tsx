import { useEffect, useRef, useState } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { Avatar } from '../ui/Avatar';
import { Hall, Suspect } from '../ui/Scenes';
import { MarkBadge } from './Diary';
import type { Act } from './useGame';
import { left, Meter, Panel, useNow, when } from './ui';

export const canCast = (v: PlayerView) => v.game.status === 'running' && v.tribunal.open && v.me.canVote && !v.me.vote;

type Last = NonNullable<PlayerView['tribunal']['last']>;

export function Results({ last, name }: { last: Last; name: (id: string | null) => string }) {
  const max = Math.max(1, ...last.tally.map((t) => t.votes));
  return (
    <Panel title={last.condemned ? `Condanna per ${name(last.condemned)}` : 'Nessuna condanna'} side={last.vetoed ? 'Annullato dal Giudice' : undefined} tone={last.condemned && !last.vetoed ? 'red' : undefined}>
      {last.condemned && <div className="cell" key={`cell${last.at}`}><Suspect bars={!last.vetoed} /><b className="stamp" aria-hidden="true">{last.vetoed ? 'Libero' : 'Colpevole'}</b></div>}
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

export function Court({ view, act, busy, accused }: { view: PlayerView; act: Act; busy: boolean; accused?: string }) {
  const { me, tribunal: t, game } = view;
  const now = useNow(view.now, game.pausedAt);
  const [choice, setChoice] = useState<string | null | undefined>(accused);
  const form = useRef<HTMLFormElement>(null);
  // Chi arriva dalla pagina di una persona trova subito il suo nome.
  useEffect(() => {
    if (accused) form.current?.querySelector('input:checked')?.closest('label')?.scrollIntoView?.({ block: 'center' });
  }, []);
  const [use, setUse] = useState(0);
  const [proof, setProof] = useState('');
  const name = (id: string | null) => (id === null ? 'Nessun colpevole' : view.players.find((p) => p.id === id)?.name ?? 'Un giocatore uscito');
  const mayor = me.role === 'sindaco' && me.alive;

  return (
    <>
      {t.open ? (
        <section className="hall is-open">
          <h2>Il Tribunale è aperto</h2>
          {t.endsAt !== null && <strong className="hall-clock" role="timer">{left(t.endsAt - now)}</strong>}
          <p>{t.openVote ? 'Il voto è palese: tutti vedranno la tua scelta.' : 'Il voto è segreto.'}</p>
          <p className="ballot-box"><b>{t.cast}</b> {t.cast === 1 ? 'voto nell’urna' : 'voti nell’urna'}</p>
          <Hall />
        </section>
      ) : (
        <section className="hall">
          <h2>Il Tribunale è chiuso</h2>
          <p>Se bastano le richieste, il Mastermind può aprire una seduta.{me.askedTribunal && ' La tua è già arrivata.'}</p>
          <Meter value={t.asked} max={t.needed} label="Richieste" />
          <button type="button" className={`btn ${me.askedTribunal ? 'btn-line' : 'btn-cream'}`} disabled={busy || !me.alive || game.status !== 'running'} onClick={() => act({ type: me.askedTribunal ? 'withdrawTribunal' : 'askTribunal' })}>{me.askedTribunal ? 'Ritira la richiesta' : 'Chiedi il Tribunale'}</button>
          <Hall asleep />
        </section>
      )}
      {t.open && me.vote && (
        <Panel title="Hai votato"><div className="urn" aria-hidden="true"><i /><b /></div><p>{me.vote.stored ? 'Hai messo da parte il tuo voto.' : `${name(me.vote.target)}${me.vote.weight > 1 ? `, con ${me.vote.weight} voti` : ''}.`} Il voto non si può cambiare.</p></Panel>
      )}
      {t.open && !me.vote && !me.canVote && <Panel title="Non puoi votare"><p>{me.alive ? 'Hai perso il diritto di voto.' : 'I fantasmi restano a guardare.'}</p></Panel>}
      {canCast(view) && (
        <form ref={form} className={`vote${choice !== undefined ? ' is-ready' : ''}`} onSubmit={(e) => { e.preventDefault(); if (choice !== undefined) void act({ type: 'vote', target: choice, use }); }}>
          <fieldset>
            <legend>Chi è il Maniac?</legend>
            {[...view.players.filter((p) => p.alive && p.id !== me.id).map((p) => p.id), null].map((id) => (
              <label key={String(id)} className={id === null ? 'none' : undefined}>
                <input type="radio" name="vote" checked={choice === id} onChange={() => setChoice(id)} /><span>{id !== null && <Avatar look={view.players.find((p) => p.id === id)!.avatar} />}<b>{name(id)}</b>{id !== null && <MarkBadge mark={me.marks[id]} />}{choice === id && <i className="stamp" aria-hidden="true">{id === null ? 'Assolti' : 'Colpevole'}</i>}</span>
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
      {t.open && (t.alibis.length > 0 || (me.alive && game.status === 'running')) && (
        <Panel title="Alibi in aula" side={t.alibis.length ? String(t.alibis.length) : undefined}>
          {t.alibis.length > 0 && <ul className="proofs">{t.alibis.map((x) => <li key={x.by}><small>{name(x.by)}, {when(x.at)}</small><b>{x.place}</b><p>{x.with.length ? `Dice che c’era anche ${new Intl.ListFormat('it').format(x.with.map(name))}.` : 'Senza testimoni.'}</p></li>)}</ul>}
          {me.alive && !t.alibis.some((x) => x.by === me.id) && (me.alibis.length ? (
            <form onSubmit={(e) => { e.preventDefault(); void act({ type: 'showAlibi', id: proof }); }}>
              <label className="field">Mostra a tutti una voce del tuo diario
                <select required value={proof} onChange={(e) => setProof(e.target.value)}><option value="">Scegli</option>{me.alibis.map((x) => <option key={x.id} value={x.id}>{when(x.at)}, {x.place}</option>)}</select>
              </label>
              <button className="btn btn-cream" disabled={busy || !proof}>Mostra l’alibi</button>
            </form>
          ) : <p>Il tuo diario è vuoto: gli alibi si salvano dal tuo Profilo.</p>)}
        </Panel>
      )}
      {t.last && !t.open && <Results last={t.last} name={name} />}
      {t.last?.condemned && !t.last.vetoed && !t.open && game.status === 'running' && <p className="aside">Se c’è un Giudice con il veto, può ancora annullarla dal suo fascicolo.</p>}
    </>
  );
}
