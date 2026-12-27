import { useState, type ReactNode } from 'react';
import type { Avatar } from '../../supabase/functions/_shared/avatar.ts';
import { romeDay } from '../../supabase/functions/_shared/engine.ts';
import type { Power } from '../../supabase/functions/_shared/types.ts';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { ROLES, type RoleId } from '../content/game';
import { Choose, faces } from '../ui/Choose';
import { PowerArt, type PowerId } from '../ui/PowerArt';
import { showOf, type Show } from './Acts';
import type { Act, SiteAction } from './useGame';
import { ShotForm } from './ShotForm';
import { left, useNow, when, type Ask } from './ui';

export const POWER: Record<Power, { title: string; text: string }> = {
  blackout: { title: 'Blackout', text: 'Per 30 minuti niente chat e niente richieste, e i delitti restano nascosti. Il vostro canale segreto continua a funzionare.' },
  conceal: { title: 'Occultamento', text: 'Il bollettino di un tuo delitto non dice né l’arma né l’ora, e nessun potere può rivelare il luogo.' },
};

function Card({ art, title, text, state, used = false, children }: { art: PowerId; title: string; text: string; state: string; used?: boolean; children?: ReactNode }) {
  return (
    <section className={`power-card${used ? ' is-used' : ''}`}>
      <PowerArt id={art} used={used} />
      <div className="power-text"><p className="power-state">{state}</p><h3>{title}</h3><p>{text}</p></div>
      {children}
    </section>
  );
}

type Props = { view: PlayerView; act: Act; busy: boolean; ask: Ask; onShow: (show: Show) => void };
/** Poteri che si ricaricano, e poteri che valgono una volta sola. */
const TIMED = ['medico', 'becchino', 'sensitiva', 'barista', 'portinaia', 'ventriloquo', 'sabotatore'];
const ONCE = ['sceriffo', 'giudice'];

function Who({ label, list, value, onChange }: { label: string; list: { id: string; name: string; avatar?: Avatar; alive?: boolean }[]; value: string; onChange: (id: string) => void }) {
  return <Choose label={label} value={value} options={faces(list)} onChange={onChange} />;
}

/** I comandi dei ruoli che scelgono una o due persone, o scrivono un testo. */
function Use({ view, act, busy, ask, now, onShow }: Props & { now: number }) {
  const { me } = view;
  const [one, setOne] = useState('');
  const [two, setTwo] = useState('');
  const [text, setText] = useState('');
  const name = (id: string) => view.players.find((p) => p.id === id)?.name ?? '';
  const alive = view.players.filter((p) => p.alive && p.id !== me.id);
  const dead = view.players.filter((p) => !p.alive && p.id !== me.id);
  const crimes = view.bulletins.filter((b) => b.kind === 'crime' && b.victim && !b.polluted).map((b) => ({ id: b.id, name: b.victim!.name, avatar: view.players.find((p) => p.id === b.victim!.id)?.avatar, alive: false }));
  const outsiders = alive.filter((p) => !me.mates.some((m) => m.id === p.id));
  const go = async (question: Parameters<Ask>[0], action: SiteAction) => {
    if (!(await ask(question)) || !(await act(action)).ok) return;
    setOne('');
    setTwo('');
    setText('');
    const show = showOf(action);
    if (show) onShow(show);
  };
  const button = (label: string, ready: boolean, question: Parameters<Ask>[0], action: SiteAction) => <button type="button" className="btn btn-ink" disabled={busy || !ready} onClick={() => go(question, action)}>{label}</button>;
  const words = (label: string) => <label className="field">{label}<textarea rows={3} maxLength={300} value={text} onChange={(e) => setText(e.target.value)} /></label>;
  switch (me.role) {
    case 'medico': return <><Who label="Chi proteggi" list={alive} value={one} onChange={setOne} />{button(one ? `Proteggi ${name(one)}` : 'Scegli chi proteggere', !!one, { title: `Proteggi ${name(one)}?`, text: 'Per 12 ore sopravvive al primo agguato. Non lo saprà, e tu potrai scegliere di nuovo tra 24 ore.', yes: 'Proteggi' }, { type: 'protect', target: one })}</>;
    case 'becchino': return dead.length ? <><Who label="Chi riesumi" list={dead} value={one} onChange={setOne} />{button(one ? `Scopri chi era ${name(one)}` : 'Scegli un fantasma', !!one, { title: `Riesumi ${name(one)}?`, text: 'Saprai solo tu il suo ruolo. Il prossimo tra 24 ore.', yes: 'Riesuma' }, { type: 'exhume', target: one })}</> : <p className="power-hint">Nessun morto, per ora. Non augurartelo.</p>;
    case 'sensitiva': return <><Who label="La prima persona" list={alive.filter((p) => p.id !== two)} value={one} onChange={setOne} /><Who label="La seconda persona" list={alive.filter((p) => p.id !== one)} value={two} onChange={setTwo} />{button(one && two ? 'Senti il legame' : 'Scegli due persone', !!one && !!two, { title: `${name(one)} e ${name(two)}?`, text: 'Saprai se stanno nella stessa fazione, non quale. La prossima visione tra 24 ore.', yes: 'Concentrati' }, { type: 'sense', target: one, other: two })}</>;
    case 'avvocato': return !view.tribunal.open ? <p className="power-hint">Il Tribunale è chiuso. Quando si apre una seduta, qui scegli chi difendere.</p> : me.defending ? null : <><Who label="Chi difendi" list={alive} value={one} onChange={setOne} />{button(one ? `Difendi ${name(one)}` : 'Scegli un cliente', !!one, { title: `Difendi ${name(one)}?`, text: 'In questa seduta i voti contro il tuo cliente valgono la metà. Non puoi cambiarlo.', yes: 'Accetta il caso' }, { type: 'defend', target: one })}</>;
    case 'barista': return <><Who label="A chi offri da bere" list={alive} value={one} onChange={setOne} />{button(one ? `Offri da bere a ${name(one)}` : 'Scegli a chi offrire', !!one, { title: `Un giro per ${name(one)}?`, text: 'Se è un Maniac, il suo primo agguato nelle prossime 12 ore fallisce. Non lo saprà. Il prossimo giro tra 24 ore.', yes: 'Versa' }, { type: 'drink', target: one })}</>;
    case 'portinaia': return <><Who label="Chi tieni d’occhio" list={alive} value={one} onChange={setOne} />{button(one ? `Tieni d’occhio ${name(one)}` : 'Scegli una persona', !!one, { title: `Tieni d’occhio ${name(one)}?`, text: 'Per 12 ore saprai se usa un potere o segnala un delitto. La prossima ronda tra 24 ore.', yes: 'Apri lo spioncino' }, { type: 'watch', target: one })}</>;
    case 'giornalista': return <>
      <div className="desk"><h4>L’inchiesta</h4>
      {me.readyAt !== null ? <p className="power-hint">La prossima tra {left(me.readyAt - now)}.</p> : crimes.length ? <><Who label="Il delitto" list={crimes} value={one} onChange={setOne} />{button(one ? 'Vai sul posto' : 'Scegli un delitto', !!one, { title: 'Apri l’inchiesta?', text: 'Scopri il luogo, e se il bollettino mentiva. Lo saprai solo tu. La prossima tra 24 ore.', yes: 'Indaga' }, { type: 'investigate', id: one })}</> : <p className="power-hint">Nessun delitto su cui indagare. Dove le prove sono occultate non si trova niente.</p>}</div>
      <div className="desk"><h4>L’articolo</h4>
      {me.articleAt !== null ? <p className="power-hint">La prossima edizione tra {left(me.articleAt - now)}.</p> : <>{words('Il tuo articolo')}{button(text.trim() ? 'Pubblica senza firma' : 'Scrivi l’articolo', !!text.trim(), { title: 'Pubblichi l’articolo?', text: 'Arriva a tutti, senza il tuo nome. Il prossimo tra 24 ore.', yes: 'In stampa' }, { type: 'article', text })}</>}</div>
    </>;
    case 'ventriloquo': return <><Who label="Di chi rubi la voce" list={alive} value={one} onChange={setOne} />{words('Cosa gli fai dire')}{button(one && text.trim() ? `Parla come ${name(one)}` : 'Scegli la voce e scrivi', !!one && !!text.trim(), { title: `Parli come ${name(one)}?`, text: 'Tutti lo leggeranno nella chat generale con il suo nome. Potrai rifarlo tra 6 ore.', yes: 'Parla' }, { type: 'mimic', target: one, text })}</>;
    case 'sabotatore': return <><Who label="Chi saboti" list={outsiders} value={one} onChange={setOne} />{button(one ? `Sabota ${name(one)}` : 'Scegli chi sabotare', !!one, { title: `Saboti ${name(one)}?`, text: 'Per 24 ore il suo potere non funziona. Lo scoprirà, ma non saprà da chi. Chi era fuori uso prima torna libero.', yes: 'Sabota' }, { type: 'sabotage', target: one })}</>;
    default: return null;
  }
}

/** Il potere, nel colore del personaggio, con quello che resta da usare. */
export function Powers({ view, act, busy, ask, onShow }: Props) {
  const { me, game, tribunal: { last } } = view;
  const now = useNow(view.now, game.pausedAt);
  const name = (id: string) => (id === me.id ? 'te' : view.players.find((p) => p.id === id)?.name ?? 'il condannato');
  const role = ROLES.find((r) => r.id === me.role)!;
  const playing = me.alive && game.status === 'running';
  const jammed = me.blockedUntil !== null && me.blockedUntil > now && <section className="power-card no-power" role="status"><div className="power-text"><p className="power-state">Sabotaggio</p><h3>Il tuo potere è fuori uso</h3><p>Qualcuno lo ha messo fuori gioco. Torna tra {left(me.blockedUntil - now)}.</p></div></section>;
  const findings = me.findings.length > 0 && <section className="findings" aria-label="Cosa hai scoperto"><h3>Cosa hai scoperto</h3><ul>{me.findings.map((f) => <li key={f.id}><small>{when(f.at)}</small><b>{f.kind === 'scene' ? `${name(f.who)}: è successo qui, ${f.place}` : f.kind === 'role' ? `${name(f.who)} era ${ROLES.find((r) => r.id === f.role)!.name}` : `${name(f.who)} e ${name(f.with)}: ${f.same ? 'stessa fazione' : 'fazioni diverse'}`}</b>{f.kind === 'scene' && <span>{f.lie ? `Il bollettino mente. La verità: ${f.weapon}, ore ${when(f.time)}.` : 'Arma e ora del bollettino sono vere.'}</span>}</li>)}</ul></section>;
  const watches = me.watches.length > 0 && <section className="findings" aria-label="Dallo spioncino"><h3>Dallo spioncino</h3><ul>{me.watches.map((w) => <li key={w.id}><small>{when(w.at)}</small><b>{w.moved ? `${name(w.target)} si muove: ha usato un potere o segnalato un delitto` : w.until > now ? `${name(w.target)}: ancora niente` : `${name(w.target)}: nessun movimento`}</b>{!w.moved && w.until > now && <span>Resti di guardia ancora {left(w.until - now)}.</span>}</li>)}</ul></section>;
  if (role.id !== 'maniac') {
    const used = me.abilityUsed && ONCE.includes(role.id);
    const wait = me.readyAt === null ? 0 : me.readyAt - now;
    const aimed = me.reports.filter((r) => r.shot && r.by === me.id).at(-1);
    const asked = me.spy.some((x) => x.kind === 'question' && romeDay(x.at) === romeDay(view.now));
    const timed = wait > 0 ? `Pronto tra ${left(wait)}` : 'Pronto';
    const states: Partial<Record<RoleId, string>> = { sceriffo: used ? 'Colpo sparato' : aimed?.status === 'waiting' ? 'Aspetta il Mastermind' : 'Un colpo in canna', giudice: used ? 'Veto usato' : me.canVeto ? 'Puoi usarlo ora' : 'Veto disponibile', spia: asked ? 'Domanda di oggi fatta' : 'Una domanda oggi', sindaco: me.reserve === 1 ? '1 voto da parte' : `${me.reserve} voti da parte`, medico: timed, becchino: timed, sensitiva: timed, barista: timed, portinaia: timed, ventriloquo: timed, sabotatore: timed, giornalista: me.readyAt !== null && me.articleAt !== null ? 'In redazione' : 'C’è lavoro da fare', avvocato: me.defending ? 'Hai un cliente' : view.tribunal.open ? 'Puoi usarlo ora' : 'Aspetta una seduta', falsario: 'A ogni delitto', giullare: me.jester ? 'Hai vinto tu' : 'Da solo contro tutti', cacciatore: me.jester ? 'Hai vinto tu' : 'Da solo contro tutti' };
    const usable = playing && !used && !jammed && !(TIMED.includes(role.id) && wait > 0);
    return <div className={`powers${role.faction === 'maniac' ? ' light' : ''}`}><h2 className="sr">Il tuo potere</h2>{jammed}<Card art={role.id} title={role.power} text={role.detail} state={states[role.id] ?? 'Sempre attivo'} used={used}>
      {!used && aimed?.status === 'waiting' && <p className="power-hint" role="status">Hai sparato a {name(aimed.victim)}. Nessuno muore finché il Mastermind non conferma.</p>}
      {me.canShoot && aimed?.status === 'refused' && <p className="power-hint">Il Mastermind ha rifiutato il colpo contro {name(aimed.victim)}. Ce l’hai ancora.</p>}
      {me.canShoot && (
        <ShotForm targets={view.players.filter((p) => p.alive && p.id !== me.id)} warning="Prima lo conferma il Mastermind. Poi la vittima muore e tutti sapranno che lo Sceriffo sei tu. Se è innocente, perdi il diritto di voto." busy={busy} ask={ask} now={now} onShot={(shot) => act({ type: 'fire', ...shot })} />
      )}
      {role.id === 'giudice' && !used && !jammed && (me.canVeto && last?.condemned
        ? <button type="button" className="btn btn-ink" disabled={busy} onClick={async () => { if (await ask({ title: last.condemned === me.id ? 'Salvi te stesso?' : `Salvi ${name(last.condemned!)}?`, text: 'La condanna è annullata per sempre. Il veto è uno solo.', yes: 'Usa il veto' })) void act({ type: 'useVeto' }); }}>{last.condemned === me.id ? 'Salvati' : `Salva ${name(last.condemned)}`}</button>
        : playing && <p className="power-hint">Dopo una condanna, qui compare il pulsante per annullarla. Vale fino alla seduta successiva.</p>)}
      {me.shield && <p className="power-hint">Stai proteggendo {name(me.shield.target)} ancora per {left(me.shield.until - now)}.</p>}
      {usable && <Use view={view} act={act} busy={busy} ask={ask} now={now} onShow={onShow} />}
      {me.drink && <p className="power-hint">Hai offerto da bere a {name(me.drink.target)}: l’effetto dura ancora {left(me.drink.until - now)}.</p>}
      {me.defending && <p className="power-hint">In questa seduta difendi {name(me.defending)}.</p>}
      {me.canForge && playing && <p className="power-hint">Lo trovi nel modulo “Segnala un delitto”, qui sotto.</p>}
      {role.id === 'cacciatore' && !me.jester && me.prey && <p className="prey"><span>Il tuo bersaglio</span><b>{name(me.prey)}</b></p>}
      {me.jester && <p className="power-hint">{role.id === 'giullare' ? 'Ti hanno condannato: era proprio quello che volevi.' : 'Il tuo bersaglio è stato condannato.'} Non dirlo a nessuno fino alla fine.</p>}
    </Card>{watches}{findings}{role.faction === 'maniac' && me.powers.length > 0 && <Team view={view} act={act} busy={busy} ask={ask} />}</div>;
  }
  return <div className="powers light"><h2 className="sr">I tuoi poteri</h2>{jammed}<Team view={view} act={act} busy={busy} ask={ask} /></div>;
}

/** Blackout e Occultamento, divisi tra i Maniac. */
function Team({ view, act, busy, ask }: Omit<Props, 'onShow'>) {
  const { me, game } = view;
  const off = view.blackout !== null && !me.canBlackout;
  return (
    <>
      {me.powers.includes('blackout') && (
        <Card art="blackout" {...POWER.blackout} state={off ? 'In corso' : me.canBlackout ? 'Una volta per partita' : 'Non disponibile'} used={!me.canBlackout}>
          {me.canBlackout && <button type="button" className="btn btn-ink" disabled={busy} onClick={async () => { if (await ask({ title: 'Spegnere la città?', text: 'Tutti vedranno il Blackout, nessuno saprà chi è stato. Non si può annullare.', yes: 'Spegni tutto' })) void act({ type: 'blackout' }); }}>Spegni la città</button>}
        </Card>
      )}
      {me.powers.includes('conceal') && <Card art="conceal" {...POWER.conceal} state={me.concealed ? 'Già usato' : 'Una volta per partita'} used={me.concealed}>{!me.concealed && game.status === 'running' && <p className="power-hint">Si accende quando segnali un delitto, qui sotto.</p>}</Card>}
      {!me.powers.length && <section className="power-card no-power"><div className="power-text"><p className="power-state">Nessun potere</p><h3>Colpisci e basta</h3><p>Blackout e Occultamento sono andati ai tuoi complici. Mettetevi d’accordo nel canale segreto.</p></div></section>}
    </>
  );
}
