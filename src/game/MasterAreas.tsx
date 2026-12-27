import { useRef, useState } from 'react';
import { covers, DAY, HOUR } from '../../supabase/functions/_shared/engine.ts';
import { INTEL } from '../../supabase/functions/_shared/intel.ts';
import type { IntelId, Side } from '../../supabase/functions/_shared/types.ts';
import { WEAPONS } from '../content/game';
import { Chats, type Threads } from './Chat';
import { Results } from './Court';
import type { AreaProps } from './MasterPlayers';
import { Notifications } from './Notifications';
import { ShotForm } from './ShotForm';
import { PhotoField } from './PhotoField';
import { Photo } from './Letters';
import { Shows } from '../ui/Settings';
import { Choose, faces, texts } from '../ui/Choose';
import { When } from '../ui/When';
import { Senses } from './Senses';
import { Shelf } from '../pages/Archive';
import { Restart } from './Restart';
import { Backups } from './Backups';
import { IntelArt, Radar } from '../ui/Scenes';
import { isManiac } from '../../supabase/functions/_shared/roles.ts';
import { left, local, Meter, Panel, Switch, useNow, when } from './ui';

const nameOf = (view: AreaProps['view']) => (id: string | null) => (id === null ? 'Nessun colpevole' : view.players.find((p) => p.id === id)?.name ?? 'Un giocatore uscito');

function Pick({ view, label, value, onChange }: { view: AreaProps['view']; label: string; value: string; onChange: (id: string) => void }) {
  return (
    <Choose required label={label} value={value} options={faces(view.players.filter((p) => p.alive))} onChange={onChange} />
  );
}

export function MasterCrimes({ view, act, busy, ask }: AreaProps) {
  const [victim, setVictim] = useState('');
  const [weapon, setWeapon] = useState(WEAPONS[0].title);
  const [other, setOther] = useState('');
  const [place, setPlace] = useState('');
  const [time, setTime] = useState(() => local(Date.now()));
  const [delay, setDelay] = useState('30');
  const [pollute, setPollute] = useState(false);
  const [killer, setKiller] = useState('');
  const [report, setReport] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const waiting = view.reports.filter((r) => r.status === 'waiting');
  const from = waiting.find((r) => r.id === report);
  const live = view.game.status === 'running' && view.game.pausedAt === null;
  const now = useNow(view.now, view.game.pausedAt);
  const sheriffs = view.players.filter((p) => p.role === 'sceriffo');
  const armed = sheriffs.filter((p) => p.alive && !p.abilityUsed && !(p.blockedUntil && p.blockedUntil > now));
  const [shooter, setShooter] = useState('');
  const sheriff = armed.find((p) => p.id === shooter) ?? armed[0];
  const target = view.players.find((p) => p.id === victim);
  const jammed = !!target?.blockedUntil && target.blockedUntil > now;
  const star = target?.role === 'celebrita' && !jammed;
  const at = new Date(time).getTime();
  const attacker = view.players.find((p) => p.id === (killer || (from?.victim === victim ? from?.by : '')));
  const saved = !target ? null : attacker?.drink && covers(attacker.drink, at) ? `${attacker.name} ha bevuto dal Barista` : target.shield && covers(target.shield, at) ? 'La vittima è protetta dal Medico' : null;
  const wait = view.rules.cooldown && view.lastKillAt !== null ? view.lastKillAt + DAY - now : 0;
  const name = nameOf(view);

  return (
    <>
      {!live && <Panel title="Tutto fermo"><p>I delitti si registrano solo a partita in corso.</p></Panel>}
      {waiting.filter((r) => r.shot).map((r) => {
        const alive = view.players.some((p) => p.id === r.victim && p.alive);
        return (
          <Panel key={r.id} title={`${name(r.by)} vuole sparare`} side={when(r.at)} role="sceriffo">
            <p>Lo Sceriffo ha colpito <b>{name(r.victim)}</b>: {r.place && `${r.place}, `}{when(r.time)}. {alive ? 'Nessuno muore finché non confermi.' : 'Ma è già un fantasma: puoi solo rifiutare.'}</p>
            {alive && <button type="button" className="btn btn-ink" disabled={busy || !live} onClick={async () => { if (await ask({ title: `Confermi lo sparo a ${name(r.victim)}?`, text: `Muore subito e il bollettino svela che lo Sceriffo è ${name(r.by)}. Se la vittima è innocente, lo Sceriffo perde il voto.`, yes: 'Conferma il colpo' })) void act({ type: 'shoot', target: r.victim, by: r.by, report: r.id }); }}>Conferma il colpo</button>}
            <button type="button" className="btn btn-line" disabled={busy} onClick={async () => { if (await ask({ title: 'Rifiutare il colpo?', text: `${name(r.by)} lo saprà e potrà sparare di nuovo.`, yes: 'Rifiuta' })) void act({ type: 'refuseReport', id: r.id }); }}>Rifiuta</button>
          </Panel>
        );
      })}
      {waiting.filter((r) => !r.shot).map((r) => {
        const alive = view.players.some((p) => p.id === r.victim && p.alive);
        return (
          <Panel key={r.id} title={`${name(r.by)} segnala un delitto`} side={when(r.at)} tone="red">
            <p><b>{name(r.victim)}</b>: {r.weapon}, {r.place}, {when(r.time)}.{r.pollute && ' Usa l’Occultamento.'}{r.fake && ` Nel bollettino vuole far leggere: ${r.fake.weapon}, ${when(r.fake.time)}.`}{!alive && ' È già un fantasma: puoi solo rifiutare.'}</p>
            {alive && <button type="button" className="btn btn-ink" disabled={busy || !live} onClick={() => {
              const known = WEAPONS.some((w) => w.title === r.weapon);
              setReport(r.id); setVictim(r.victim); setWeapon(known ? r.weapon : ''); setOther(known ? '' : r.weapon); setPlace(r.place); setTime(local(r.time)); setKiller(r.by); setPollute(r.pollute && !view.polluted);
              form.current?.scrollIntoView();
            }}>{report === r.id ? 'Dati copiati qui sotto' : 'Controlla e registra'}</button>}
            <button type="button" className="btn btn-line" disabled={busy} onClick={async () => { if (await ask({ title: 'Rifiutare la segnalazione?', text: `${name(r.by)} lo saprà e potrà rifarla.`, yes: 'Rifiuta' })) void act({ type: 'refuseReport', id: r.id }); }}>Rifiuta</button>
          </Panel>
        );
      })}
      {live && (
        <Panel title="Nuovo delitto" side={from ? `Da ${name(from.by)}` : `${view.kills} finora`}>
          {wait > 0 && <p className="flag">Prossimo delitto possibile tra {left(wait)}.</p>}
          <form ref={form} onSubmit={async (e) => {
            e.preventDefault();
            if (!(await ask({ title: `Hanno ucciso ${name(victim)}?`, text: saved ? `${saved}: l’agguato fallisce, nessuno muore.` : star || delay === '0' ? 'Il bollettino esce subito.' : `Lo saprà subito. Gli altri lo scopriranno tra ${delay} minuti.`, yes: 'Registra il delitto' }))) return;
            const { ok } = await act({ type: 'crime', victim, weapon: weapon || other, place, time: new Date(time).getTime(), delayMin: Number(delay), pollute, killer: killer || null, report: from && from.victim === victim ? from.id : null });
            if (ok) { setVictim(''); setKiller(''); setReport(null); setPlace(''); setPollute(false); setTime(local(Date.now())); }
          }}>
            <Pick view={view} label="Vittima" value={victim} onChange={setVictim} />
            <Choose label="Arma" value={weapon} options={texts([...WEAPONS.map((w) => [w.title, w.title] as const), ['', 'Altro']])} onChange={setWeapon} />
            {!weapon && <label className="field">Quale arma?<input required maxLength={80} value={other} onChange={(e) => setOther(e.target.value)} /></label>}
            <label className="field">Luogo, si scopre solo con un potere<input required maxLength={120} value={place} onChange={(e) => setPlace(e.target.value)} /></label>
            <When label="Ora del delitto" value={time} max={Date.now()} onChange={setTime} />
            {saved && <p className="flag">{saved}: il delitto fallirà. Tutti sapranno che un agguato è andato male, non contro chi.</p>}
            {from?.fake && !pollute && <p className="flag">Il Falsario cambia il bollettino: tutti leggeranno {from.fake.weapon}, {when(from.fake.time)}. Qui sopra lascia i dati veri.</p>}
            {star ? <p className="flag">È la Celebrità: il bollettino esce subito, {pollute ? 'ma arma, ora e luogo restano nascosti' : 'e rivela anche il luogo'}.</p> : <Choose label="Il bollettino esce" value={delay} options={texts([['0', 'Subito'], ['15', 'Tra 15 minuti'], ['30', 'Tra 30 minuti'], ['60', 'Tra un’ora']])} onChange={setDelay} />}
            <Switch label="Occultamento" hint={view.polluted ? 'Già usato in questa partita.' : `Nasconde arma, ora e luogo, contro ogni potere.${view.powers.conceal ? ` Spetta a ${name(view.powers.conceal)}.` : ''}`} on={pollute} disabled={view.polluted} onChange={setPollute} />
            <Choose label="Chi ha colpito, per la classifica" value={killer} options={[{ id: '', name: 'Non indicato' }, ...faces(view.players.filter((p) => p.id !== victim && (p.id === killer || isManiac(p) || view.intel.active.some((x) => x.id === 'marziale'))))]} onChange={setKiller} />
            <button className="btn btn-red" disabled={busy}>Registra il delitto</button>
          </form>
        </Panel>
      )}
      {live && sheriff && (
        <Panel title="Colpo dello Sceriffo" role="sceriffo">
          <p>{sheriff.name} può sparare dal suo fascicolo, e tu confermi. Se te lo chiede a voce, registralo qui: il suo nome diventerà pubblico.</p>
          {armed.length > 1 && <Choose label="Chi spara" value={sheriff.id} options={faces(armed)} onChange={setShooter} />}
          <ShotForm targets={view.players.filter((p) => p.alive && p !== sheriff)} warning={`Lo spara ${sheriff.name}. Chi è colpito muore subito, con un bollettino. Se è innocente, lo Sceriffo perde il voto.`} busy={busy} ask={ask} now={now} onShot={(shot) => act({ type: 'shoot', by: sheriff.id, ...shot })} />
        </Panel>
      )}
      {live && !sheriff && sheriffs.length > 0 && <Panel title="Colpo dello Sceriffo"><p>{sheriffs.some((p) => p.alive && !p.abilityUsed) ? 'Il colpo è stato sabotato: torna disponibile entro 24 ore.' : sheriffs.some((p) => p.alive) ? `${sheriffs.find((p) => p.alive)!.name} ha già sparato. Se è un errore, togli “Colpo già usato” dalla sua scheda in Giocatori.` : 'Lo Sceriffo è un fantasma: il colpo è perso.'}</p></Panel>}
      <Panel title="Bollettini" side={String(view.allBulletins.length)}>
        {!view.allBulletins.length && <p>Ancora nessuno.</p>}
        <ul className="rows">
          {view.allBulletins.map((b) => {
            const waiting = b.publishAt > now;
            return (
              <li key={b.id}>
                <b>{b.title}</b>
                <small>{waiting ? `Esce tra ${left(b.publishAt - now)}` : when(b.publishAt)}{b.kind === 'crime' && ` · ${b.weapon}, ${b.place}${b.polluted ? ', prove occultate' : ''}`}{b.fake && ` · nel bollettino: ${b.fake.weapon}, ${when(b.fake.time)}`}{b.kind === 'shot' && b.place && ` · ${b.place}, ${when(b.time!)}`}</small>
                {b.text && <p>{b.text}</p>}
                <div className="buttons">
                  {waiting && <button type="button" className="mini" disabled={busy} onClick={() => act({ type: 'editBulletin', id: b.id, patch: { publishNow: true } })}>Pubblica ora</button>}
                  <button type="button" className="mini" disabled={busy} onClick={async () => {
                    if (await ask({ title: 'Cancellare il bollettino?', text: waiting ? 'La vittima resta un fantasma e tutti lo vedranno da subito, senza annuncio.' : 'Sparisce dai telefoni di tutti. Chi è un fantasma resta un fantasma.', yes: 'Cancella' })) void act({ type: 'removeBulletin', id: b.id });
                  }}>Cancella</button>
                </div>
              </li>
            );
          })}
        </ul>
      </Panel>
    </>
  );
}

export function MasterCourt({ view, act, busy, ask }: AreaProps) {
  const [minutes, setMinutes] = useState('1440');
  const t = view.tribunal;
  const now = useNow(view.now, view.game.pausedAt);
  const live = view.game.status === 'running' && view.game.pausedAt === null;
  const name = nameOf(view);
  const judge = view.players.find((p) => p.role === 'giudice' && !p.abilityUsed && !(p.blockedUntil && p.blockedUntil > now) && (p.alive || p.id === t.last?.condemned));
  const voters = view.players.filter((p) => p.alive && p.canVote).length;
  return (
    <>
      {t.open ? (
        <Panel title="Seduta in corso" side={t.endsAt && <time>{left(t.endsAt - now)}</time>} tone="red">
          <p>Hanno votato in {Object.keys(t.votes).length}; gli aventi diritto vivi sono {voters}.</p>
          <ul className="ballots">{Object.entries(t.votes).map(([id, b]) => <li key={id}><b>{name(id)}</b> {b.stored ? 'ha messo da parte il voto' : `ha scelto ${name(b.target)}`}{b.weight > 1 && ` (${b.weight} voti)`}{b.ghost && ', da fantasma'}</li>)}</ul>
          <button type="button" className="btn btn-ink" disabled={busy || !live} onClick={async () => { if (await ask({ title: 'Chiudere la votazione?', text: 'Si contano i voti e la condanna è immediata.', yes: 'Chiudi e conta' })) void act({ type: 'closeTribunal' }); }}>Chiudi e conta</button>
          <button type="button" className="btn btn-line" disabled={busy} onClick={async () => { if (await ask({ title: 'Azzerare i voti?', text: 'Tutti dovranno votare di nuovo.', yes: 'Azzera i voti' })) void act({ type: 'clearVotes' }); }}>Azzera i voti</button>
        </Panel>
      ) : (
        <Panel title="Apri una seduta">
          <Meter value={t.asked} max={t.needed} label="Richieste" />
          <p>{t.asked >= t.needed ? 'Le richieste bastano.' : 'Puoi aprirla anche senza abbastanza richieste.'}</p>
          <Choose label="Durata" value={minutes} options={texts([['15', '15 minuti'], ['60', '1 ora'], ['720', '12 ore'], ['1440', '24 ore']])} onChange={setMinutes} />
          <button type="button" className="btn btn-red" disabled={busy || !live} onClick={() => act({ type: 'openTribunal', minutes: Number(minutes) })}>Apri il Tribunale</button>
        </Panel>
      )}
      {t.last && !t.open && <Results last={t.last} name={name} />}
      {t.last?.condemned && !t.last.vetoed && !t.last.final && judge && (
        <Panel title="Veto del Giudice" role="giudice">
          <p>{judge.name} può salvare {name(t.last.condemned)} dal suo fascicolo, fino alla prossima seduta. Se te lo chiede a voce, fallo da qui.</p>
          <button type="button" className="btn btn-ink" disabled={busy || !live} onClick={async () => { if (await ask({ title: `Salvare ${name(t.last!.condemned)}?`, text: 'Il Giudice usa il suo unico veto e la condanna è annullata.', yes: 'Usa il veto' })) void act({ type: 'veto' }); }}>Usa il veto</button>
        </Panel>
      )}
    </>
  );
}

const TEMPLATES = ['Tutti in salotto!', 'Mancano pochi voti', 'Aprite l’app', 'Vieni dal Mastermind'];

export function MasterMessages({ view, act, busy, ask, threads }: AreaProps & { threads: Threads }) {
  const now = useNow(view.now, view.game.pausedAt);
  const words = view.players.filter((p) => p.lastWords?.text);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [hint, setHint] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const spy = view.players.find((p) => p.role === 'spia');
  const [to, setTo] = useState('players');
  const [ping, setPing] = useState('');
  const [photo, setPhoto] = useState<{ id: string; src: string } | null>(null);
  return (
    <>
      <div className="chat-box"><Chats view={view} act={act} now={now} threads={threads} onRemove={async (seq) => { if (await ask({ title: 'Cancellare il messaggio?', text: 'Sparisce dai telefoni di tutti.', yes: 'Cancella' })) void act({ type: 'removeChat', seq }); }} /></div>
      {words.length > 0 && (
        <Panel fold="closed" title="Ultime parole" side={String(words.length)}>
          <p>Escono quando si annuncia la morte. Blocca quelle che svelano troppo.</p>
          <ul className="rows">{words.map((p) => <li key={p.id}><b>{p.name}</b><p>{p.lastWords!.text}</p><Switch label="Si possono leggere" on={!p.lastWords!.blocked} disabled={busy} onChange={(on) => act({ type: 'blockWords', id: p.id, blocked: !on })} /></li>)}</ul>
        </Panel>
      )}
      <Panel fold="open" title="Notifica sul telefono" side={`${view.reachable.length} raggiungibili su ${view.players.length}`}>
        <form onSubmit={async (e) => { e.preventDefault(); if ((await act({ type: 'notify', to, text: ping, photo: photo?.id ?? null })).ok) { setPing(''); setPhoto(null); } }}>
          <div className="buttons">{TEMPLATES.map((t) => <button key={t} type="button" className="mini" onClick={() => setPing(t)}>{t}</button>)}</div>
          <Choose label="A chi" value={to} options={[{ id: 'players', name: 'Tutti' }, ...faces(view.players).map((o) => (view.reachable.includes(o.id) ? o : { ...o, note: 'Notifiche spente' }))]} onChange={setTo} />
          <label className="field">Messaggio<input required maxLength={160} value={ping} onChange={(e) => setPing(e.target.value)} /></label>
          <PhotoField photo={photo} onChange={setPhoto} />
          <p>Il testo si legge anche a telefono bloccato: niente segreti. La foto si apre a tutto schermo nell’app; su Android si vede già nella notifica.</p>
          <button className="btn btn-red" disabled={busy}>Invia la notifica</button>
        </form>
        {view.letters.length > 0 && <ul className="letters">{view.letters.slice(0, 5).map((x) => <li key={x.id}><small>{when(x.at)}, {x.to === 'players' ? 'a tutti' : `a ${view.players.find((p) => p.id === x.to)?.name ?? 'un giocatore uscito'}`}</small><p>{x.text}</p>{x.photo && <Photo id={x.photo} />}</li>)}</ul>}
      </Panel>
      <Panel fold="closed" title="Bollettino per tutti">
        <form onSubmit={async (e) => { e.preventDefault(); if ((await act({ type: 'publish', title, text })).ok) { setTitle(''); setText(''); } }}>
          <label className="field">Titolo<input required maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <label className="field">Testo: indizi, false piste, annunci<textarea required rows={4} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} /></label>
          <button className="btn btn-red" disabled={busy}>Pubblica</button>
        </form>
      </Panel>
      {spy && (
        <Panel title="Alla Spia" side={spy.name} role="spia" fold={view.spy.some((x) => x.kind === 'question' && !x.answer) ? 'open' : 'closed'}>
          <ul className="thread">
            {[...view.spy].reverse().map((x) => (
              <li key={x.id}><small>{x.kind === 'hint' ? 'Il tuo indizio' : 'Domanda'}, {when(x.at)}</small><p>{x.text}</p>
                {x.answer && <p className="answer">{x.answer}</p>}
                {x.kind === 'question' && !x.answer && (
                  <form onSubmit={(e) => { e.preventDefault(); void act({ type: 'answerSpy', id: x.id, text: answers[x.id] }); }}>
                    <label className="field">Risposta<textarea required rows={2} maxLength={1000} value={answers[x.id] ?? ''} onChange={(e) => setAnswers({ ...answers, [x.id]: e.target.value })} /></label>
                    <button className="btn btn-ink" disabled={busy}>Rispondi</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
          <form onSubmit={async (e) => { e.preventDefault(); if ((await act({ type: 'hintSpy', text: hint })).ok) setHint(''); }}>
            <label className="field">Manda un indizio<textarea required rows={2} maxLength={1000} value={hint} onChange={(e) => setHint(e.target.value)} /></label>
            <button className="btn btn-ink" disabled={busy}>Invia l’indizio</button>
          </form>
        </Panel>
      )}
    </>
  );
}

export function MasterSettings({ view, act, busy, ask, onLogout, onRestore, onOpen }: AreaProps & { onLogout: () => void; onRestore: () => Promise<void>; onOpen: (sheet: 'roles' | 'guide') => void }) {
  const { game, rules, intel } = view;
  const now = useNow(view.now, game.pausedAt);
  const [forced, setForced] = useState<IntelId | ''>('');
  const [noteText, setNote] = useState('');
  const set = (r: Partial<typeof rules>) => act({ type: 'setRules', rules: r });
  const remaining = game.endsAt === null ? null : game.endsAt - now;
  const add = (ms: number) => act({ type: 'setTimer', durationMs: Math.round(Math.max(60_000, (remaining ?? 0) + ms)) });
  const end = async (winner: Side) => {
    if (await ask({ title: winner === 'maniac' ? 'Vincono i Maniac?' : 'Vincono i Superstiti?', text: 'La partita finisce per tutti. Potrai riaprirla solo impostando un nuovo timer.', yes: 'Concludi la partita' })) void act({ type: 'end', winner });
  };
  const free = (Object.keys(INTEL) as IntelId[]).filter((id) => !intel.active.some((x) => x.id === id));

  const locked = intel.active.length > 0 && intel.nextAt !== null;

  return (
    <>
      {game.status !== 'setup' && (
        <Panel fold="open" title="Tempo" side={remaining === null ? 'Senza limite' : left(remaining)}>
          <div className="buttons">
            {remaining !== null && game.status === 'running' && ([['−24 ore', -DAY], ['−1 ora', -HOUR], ['+1 ora', HOUR], ['+24 ore', DAY]] as const).map(([label, ms]) => <button key={label} type="button" className="mini" disabled={busy} onClick={() => add(ms)}>{label}</button>)}
            {([['3 giorni da ora', 3 * DAY], ['7 giorni da ora', 7 * DAY], ['Senza limite', null]] as const).map(([label, ms]) => <button key={label} type="button" className="mini" disabled={busy} onClick={() => act({ type: 'setTimer', durationMs: ms })}>{label}</button>)}
          </div>
        </Panel>
      )}
      <Panel fold="closed" title="Regole della partita">
        <Switch label="Voto palese" hint="Dopo la chiusura tutti vedono chi ha votato chi." on={rules.openVote} disabled={busy} onChange={(openVote) => set({ openVote })} />
        <Switch label="Chi non vota assolve" hint="I voti mancanti valgono “Nessun colpevole”." on={rules.missingIsInnocent} disabled={busy} onChange={(missingIsInnocent) => set({ missingIsInnocent })} />
        <Switch label="24 ore tra i delitti" on={rules.cooldown} disabled={busy} onChange={(cooldown) => set({ cooldown })} />
        <Switch label="Chat" hint="Spenta, scrivi solo tu. Le chat private con te restano sempre aperte." on={rules.chat !== false} disabled={busy} onChange={(chat) => set({ chat })} />
        <Switch label="Blackout dei Maniac" hint="30 minuti al buio, una volta per partita." on={rules.blackout !== false} disabled={busy} onChange={(blackout) => set({ blackout })} />
        <Switch label="Spaventi" hint="I Maniac possono spaventare gli altri, una volta ogni 10 minuti ciascuno." on={rules.scares !== false} disabled={busy} onChange={(scares) => set({ scares })} />
        <Switch label="Coprifuoco" hint="Segnala i delitti commessi in quelle ore." on={rules.curfew} disabled={busy} onChange={(curfew) => set({ curfew })} />
        {rules.curfew && (
          <div className="pair">
            <When clock label="Dalle" value={rules.curfewFrom} onChange={(curfewFrom) => set({ curfewFrom })} />
            <When clock label="Alle" value={rules.curfewTo} onChange={(curfewTo) => set({ curfewTo })} />
          </div>
        )}
        <div className="stepper"><span>Richieste per il Tribunale</span>
          <button type="button" aria-label="Una richiesta in meno" disabled={busy || rules.threshold <= 1} onClick={() => set({ threshold: rules.threshold - 1 })}>−</button><output>{rules.threshold}</output>
          <button type="button" aria-label="Una richiesta in più" disabled={busy || rules.threshold >= 40} onClick={() => set({ threshold: rules.threshold + 1 })}>+</button>
        </div>
      </Panel>
      <section className="agency" aria-labelledby="agency">
        <div className="agency-desk">
          <Radar asked={intel.asked} />
          <div><h2 id="agency">Intelligence</h2>{locked || (!intel.active.length && intel.nextAt !== null) ? <p className="count"><b role="timer">{left(intel.nextAt! - now)}</b></p> : <p className="count"><b>{intel.asked}</b> su {intel.needed} richieste</p>}</div>
        </div>
        {locked && <p>Resta attiva almeno altre {left(intel.nextAt! - now)}. Per cambiarla prima, toglila.</p>}
        {!intel.active.length && intel.nextAt !== null && <p>I giocatori possono richiederne una tra {left(intel.nextAt - now)}. Tu puoi attivarla subito.</p>}
        {!intel.active.length && intel.nextAt === null && <p>Nessuna regola attiva. Ne vale una alla volta, per almeno 24 ore.</p>}
        {intel.active.length > 0 && <ul className="orders">{intel.active.map((x) => <li key={x.id}><IntelArt id={x.id} /><div><h3>{INTEL[x.id].name}</h3><p>{INTEL[x.id].text}</p><button type="button" className="mini" disabled={busy} onClick={() => act({ type: 'removeIntel', id: x.id })}>Togli</button></div></li>)}</ul>}
        {!locked && game.status === 'running' && (
          <form onSubmit={async (e) => { e.preventDefault(); if ((await act({ type: 'addIntel', ...(forced ? { id: forced } : {}) })).ok) setForced(''); }}>
            <Choose label={intel.active.length ? 'Sostituiscila con' : 'Attiva una regola'} value={forced} options={[{ id: '', name: 'A sorte' }, ...free.map((id) => ({ id, name: INTEL[id].name, note: INTEL[id].text }))]} onChange={(id) => setForced(id as IntelId | '')} />
            <button className="btn btn-signal" disabled={busy || game.pausedAt !== null}>Attiva</button>
          </form>
        )}
      </section>
      <div className="shortcuts"><button type="button" className="btn btn-cream" onClick={() => onOpen('roles')}>Ruoli in partita</button><button type="button" className="btn btn-quiet" onClick={() => onOpen('guide')}>Tutorial</button><a className="btn btn-quiet" href="#/novita">Novità del sito</a></div>
      <Notifications />
      <Shows />
      <Senses />
      <Backups onRestore={onRestore} ask={ask} />
      <Panel fold="closed" title="Archivio Partite"><Shelf /></Panel>
      <Panel fold="closed" title="Registro">
        <form className="inline" onSubmit={async (e) => { e.preventDefault(); if ((await act({ type: 'log', text: noteText })).ok) setNote(''); }}>
          <label className="field">Aggiungi una nota<input required maxLength={500} value={noteText} onChange={(e) => setNote(e.target.value)} /></label>
          <button className="btn btn-quiet" disabled={busy}>Salva</button>
        </form>
        <ul className="rows log" tabIndex={0} aria-label="Registro della partita">{view.log.map((l) => <li key={l.id}><small>{when(l.at)}</small><p>{l.text}</p></li>)}</ul>
      </Panel>
      <Panel fold="closed" title="Chiudere">
        {game.status === 'running' && <><button type="button" className="btn btn-cream" disabled={busy} onClick={() => end('superstiti')}>Vincono i Superstiti</button><button type="button" className="btn btn-cream" disabled={busy} onClick={() => end('maniac')}>Vincono i Maniac</button></>}
        <Restart game={game} act={act} busy={busy} ask={ask} />
        <button type="button" className="btn btn-quiet danger" disabled={busy} onClick={async () => { if (await ask({ title: 'Azzerare la partita?', text: 'Si cancellano ruoli, delitti, voti, appunti e registro. Restano i giocatori con i loro codici. Non si può annullare.', yes: 'Azzera tutto', match: game.name })) void act({ type: 'reset', confirm: game.name }); }}>Azzera la partita</button>
        <button type="button" className="btn btn-quiet" onClick={onLogout}>Esci</button>
      </Panel>
    </>
  );
}
