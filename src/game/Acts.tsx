import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fake, RoleId } from '../../supabase/functions/_shared/types.ts';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { ROLES } from '../content/game';
import { Bond, Coffin, Cut, Forged, Gazette, Guard, Objection, Peephole, Pour, Puppet, Snapshot, Triumph, Wanted } from '../ui/ActArt';
import { Aura } from '../ui/Aura';
import { ROLE_SOUND, SCENE_SOUND } from '../ui/scores';
import { EFFECTS, play } from '../ui/sound';
import { Letters, longest } from './Reveal';
import type { Seen } from './seen';
import type { SiteAction } from './useGame';
import { when } from './ui';

export type Show =
  | { kind: 'sabotage' | 'drink' | 'watch' | 'defend' | 'protect' | 'moved' | 'prey'; who: string }
  | { kind: 'mimic'; who: string; text: string }
  | { kind: 'article'; text: string }
  | { kind: 'forge'; real: Fake; fake: Fake }
  | { kind: 'exhume'; who: string; role: RoleId }
  | { kind: 'sense'; who: string; with: string; same: boolean }
  | { kind: 'scene'; who: string; place: string; lie: boolean }
  | { kind: 'win'; role: RoleId };

/** La scena di un potere appena usato. Quelli che scoprono qualcosa la fanno partire dalla scoperta. */
export function showOf(a: SiteAction): Show | null {
  switch (a.type) {
    case 'sabotage': case 'drink': case 'watch': case 'defend': case 'protect': return { kind: a.type, who: a.target };
    case 'mimic': return { kind: 'mimic', who: a.target, text: a.text };
    case 'article': return { kind: 'article', text: a.text };
    default: return null;
  }
}

/** Cosa c'è di nuovo nel fascicolo. Parte solo da aperto: direbbe a chi guarda che ruolo hai. */
export function secrets(view: PlayerView, seen: Seen['has']): { ids: string[]; show: Show }[] {
  const { me } = view;
  if (view.game.status !== 'running') return [];
  const here = (id: string) => view.players.some((p) => p.id === id);
  const out: { ids: string[]; show: Show }[] = [];
  if (me.prey && me.alive && !me.jester && here(me.prey)) out.push({ ids: [`prey-${me.prey}`], show: { kind: 'prey', who: me.prey } });
  for (const f of me.findings) {
    if (!here(f.who) || (f.kind === 'pair' && !here(f.with))) continue;
    out.push({ ids: [`act-${f.id}`], show: f.kind === 'role' ? { kind: 'exhume', who: f.who, role: f.role } : f.kind === 'pair' ? { kind: 'sense', who: f.who, with: f.with, same: f.same } : { kind: 'scene', who: f.who, place: f.place, lie: f.lie } });
  }
  for (const w of me.watches) if (w.moved && here(w.target)) out.push({ ids: [`moved-${w.id}`], show: { kind: 'moved', who: w.target } });
  if (me.jester && me.role) out.push({ ids: [`won-${me.id}`], show: { kind: 'win', role: me.role } });
  return out.filter((x) => !seen(x.ids[0]));
}

const COLOR: Record<Exclude<Show['kind'], 'win'>, RoleId> = { sabotage: 'sabotatore', drink: 'barista', watch: 'portinaia', moved: 'portinaia', defend: 'avvocato', protect: 'medico', prey: 'cacciatore', mimic: 'ventriloquo', article: 'giornalista', scene: 'giornalista', forge: 'falsario', exhume: 'becchino', sense: 'sensitiva' };

export function ActScene({ show: s, view, onDone }: { show: Show; view: PlayerView; onDone: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const [skip, setSkip] = useState(false);
  useEffect(() => {
    box.current!.showModal();
    box.current!.focus();
    // Come per la scoperta del ruolo: chi cambia app non lascia niente in vista.
    const hide = () => document.visibilityState === 'hidden' && onDone();
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, []);
  const person = (id: string) => view.players.find((p) => p.id === id);
  const name = (id: string) => person(id)?.name ?? 'Qualcuno';
  // L'avatar di chi guarda è solo una riserva: chi esce dalla partita proprio ora non ha più il suo.
  const look = (id: string) => person(id)?.avatar ?? view.me.avatar;
  const [kicker, title, after, art] = ((): [string, string, string, ReactNode] => {
    switch (s.kind) {
      case 'sabotage': return ['Zac.', 'Fuori uso', `${name(s.who)} resta senza potere per 24 ore.`, <Cut />];
      case 'drink': return ['Offre la casa', `Salute, ${name(s.who)}!`, 'Se è un Maniac, il prossimo agguato sarà un disastro.', <Pour />];
      case 'watch': return ['Occhio allo spioncino', name(s.who), 'Se si muove nelle prossime 12 ore, lo saprai.', <Peephole />];
      case 'moved': return ['Dallo spioncino', name(s.who), 'Si è mosso qualcosa: un potere usato o un delitto segnalato.', <Peephole caught />];
      case 'defend': return ['Vostro onore', 'Mi oppongo!', `I voti contro ${name(s.who)} valgono la metà.`, <Objection />];
      case 'protect': return ['Al sicuro', name(s.who), 'Per 12 ore sopravvive al primo agguato. E non lo sa.', <Guard look={look(s.who)} />];
      case 'prey': return ['Il tuo bersaglio', name(s.who), 'Fai in modo che il Tribunale scelga questo nome.', <Wanted look={look(s.who)} name={name(s.who)} />];
      case 'mimic': return ['Parli con la voce di', name(s.who), 'Tutti ci crederanno. Quasi tutti.', <Puppet look={look(s.who)} text={s.text} />];
      case 'article': return ['Fermate le rotative', 'In edicola', 'Lo leggono tutti. Nessuno sa chi lo ha scritto.', <Gazette text={s.text} />];
      case 'scene': return [`Caso ${name(s.who)}`, s.place, s.lie ? 'E il bollettino mentiva: in città c’è un Falsario.' : 'È successo qui. Arma e ora del bollettino sono vere.', <Snapshot place={s.place} lie={s.lie} />];
      case 'forge': return ['Un ritocco e via', 'Verità nuova', 'Quando il Mastermind conferma, tutti leggeranno la tua versione.', <Forged rows={[{ label: 'Arma', real: s.real.weapon, fake: s.fake.weapon }, { label: 'Ora', real: when(s.real.time), fake: when(s.fake.time) }]} />];
      case 'exhume': return [`${name(s.who)} era`, ROLES.find((r) => r.id === s.role)!.name, 'I morti non mentono. Lo sai solo tu.', <Coffin role={s.role} />];
      case 'sense': return [`${name(s.who)} e ${name(s.with)}`, s.same ? 'Stessa fazione' : 'Fazioni diverse', s.same ? 'Quale, però, non si vede.' : 'Uno dei due non è come l’altro.', <Bond one={look(s.who)} two={look(s.with)} same={s.same} />];
      case 'win': return ['Missione compiuta', 'Hai vinto', s.role === 'giullare' ? 'Ti hanno condannato: era tutto quello che volevi. Silenzio fino alla fine.' : 'Il tuo bersaglio è stato condannato. Silenzio fino alla fine.', <Triumph role={s.role} />];
    }
  })();
  const color = s.kind === 'win' ? s.role : COLOR[s.kind];
  const light = ROLES.find((r) => r.id === color)!.faction === 'maniac';
  useEffect(() => (skip ? undefined : play(s.kind === 'win' ? EFFECTS.fanfare : s.kind === 'sabotage' ? SCENE_SOUND.jam : s.kind === 'defend' ? SCENE_SOUND.defense : s.kind === 'moved' ? EFFECTS.knock : ROLE_SOUND[color])), [skip]);
  return (
    <dialog ref={box} tabIndex={-1} className={`event play act is-${s.kind}${light ? ' light' : ''}${skip ? ' skip' : ''}`} style={{ ['--field' as string]: `var(--role-${color})` }} aria-labelledby="act-title" onCancel={(e) => { e.preventDefault(); onDone(); }}>
      <Aura />
      <div className="show-text">
        <p className="kicker">{kicker}</p>
        <h2 id="act-title" style={{ ['--len' as string]: longest(title) }}><Letters text={title} /></h2>
        <p className="after">{after}</p>
        <button type="button" className={`btn ${light ? 'btn-cream' : 'btn-ink'}`} onClick={onDone}>Fatto</button>
      </div>
      <div className="event-art" aria-hidden="true">{art}</div>
      <button type="button" className="skip-btn" onClick={() => setSkip(true)}>Salta</button>
    </dialog>
  );
}
