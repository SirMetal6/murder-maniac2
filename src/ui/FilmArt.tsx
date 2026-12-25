import { Fragment } from 'react';
import type { Avatar as Look } from '../../supabase/functions/_shared/avatar.ts';
import type { StoryScene } from '../../supabase/functions/_shared/film.ts';
import { INTEL } from '../../supabase/functions/_shared/intel.ts';
import { ROLES } from '../content/game';
import { Avatar } from './Avatar';
import { Figure } from './Figure';
import { PowerArt } from './PowerArt';
import { ClockArt } from './Props';
import { Gavel, IntelArt } from './Scenes';
import { at, Bars, Stamp, Tag } from './StoryArt';
import type { Step } from './Videos';

const ONE: Record<string, string> = { Delitti: 'delitto', Condanne: 'condanna', 'Messaggi in chat': 'messaggio in chat' };
type Looks = (name: string) => Look | undefined;
const roleName = (id: string | null) => ROLES.find((r) => r.id === id)?.name ?? 'Senza ruolo';
const list = (names: string[]) => new Intl.ListFormat('it').format(names);
const some = (names: string[], max = 4) => (names.length > max ? `${names.slice(0, max).join(', ')} e altri ${names.length - max}` : list(names));

const Face = ({ name, looks, x, y, w, d = 0, fx = 'pop', dead, bare }: { name: string; looks: Looks; x: number; y: number; w: number; d?: number; fx?: string; dead?: boolean; bare?: boolean }) => {
  const look = looks(name);
  return <div className={`who fx-${fx}`} style={at(x, y, w, d)}>{look ? <Avatar look={look} dead={dead} /> : <span className="who-lost">?</span>}{!bare && <b>{name}</b>}</div>;
};
/** Fino a sei volti in due righe, sempre centrati. */
const Faces = ({ names, looks, y, d }: { names: string[]; looks: Looks; y: number; d: number }) => {
  const shown = names.slice(0, 6), cols = Math.min(3, shown.length) || 1, two = shown.length > 3;
  const w = cols === 1 ? 128 : cols === 2 ? 108 : 80;
  return <>{shown.map((n, i) => {
    const row = Math.floor(i / 3), inRow = row ? shown.length - 3 : cols;
    return <Face key={n} name={n} looks={looks} x={150 - (inRow * (w + 14) - 14) / 2 + (i % 3) * (w + 14)} y={y + (two ? row * 108 : 30)} w={w} d={d + i * 0.25} />;
  })}</>;
};
const Confetti = () => <>{Array.from({ length: 16 }, (_, i) => <i key={i} className="bit fx-fall" style={at(6 + ((i * 83) % 284), (i * 47) % 190, 10, 0.7 + (i % 5) * 0.14)} />)}</>;
const Floor = () => <div className="floor" style={at(0, 236, 300)} />;

/** Dal racconto del server alle scene disegnate, con gli avatar veri di chi ha giocato. */
export function filmSteps(story: StoryScene[], looks: Looks, people: string[]): Step[] {
  const start = story[0]?.at ?? 0;
  const time = new Intl.DateTimeFormat('it', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' });
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' });
  const nth = (t: number) => Math.max(1, Math.round((Date.parse(day.format(t)) - Date.parse(day.format(start))) / 86_400_000) + 1);
  const when = (t: number) => `Giorno ${nth(t)}, ${time.format(t)}`;
  let deaths = 0;
  return story.map((s): Step => {
    switch (s.kind) {
      case 'draw': return {
        field: 'var(--role-sceriffo)',
        text: `Tutto comincia con un sorteggio: ${s.count} persone, ${s.sides.maniac === 1 ? 'un solo Maniac' : `${s.sides.maniac} Maniac`}.`,
        art: <>{people.slice(0, 8).map((n, i) => <Face key={n} name={n} looks={looks} bare x={8 + (i % 4) * 73} y={i < 4 ? 6 : 82} w={64} d={0.1 + i * 0.1} />)}
          {[0, 1, 2].map((i) => <Fragment key={i}><div className="secret is-back fx-turn-out" style={{ ...at(18 + i * 92, 158, 80, 1.4 + i * 0.3), height: 130, fontSize: 18 }}>Top secret</div><div className="secret fx-turn-in" style={{ ...at(18 + i * 92, 158, 80, 1.65 + i * 0.3), height: 130 }}><Figure id={(['sceriffo', 'maniac', 'spia'] as const)[i]} /></div></Fragment>)}</>,
      };
      case 'cast': return {
        field: 'var(--red)', light: true,
        text: s.names.length === 1 ? `Il Maniac era ${s.names[0]}. E nessuno lo sapeva.` : `I Maniac erano ${some(s.names, 6)}. E nessuno lo sapeva.`,
        art: <><Faces names={s.names} looks={looks} y={6} d={0.5} /><Stamp x={50} y={222} w={200} d={2.4}>{s.names.length === 1 ? 'Maniac' : 'I Maniac'}</Stamp></>,
      };
      case 'crime': {
        const first = deaths++ === 0;
        return {
          field: ['var(--role-giudice)', 'var(--role-medico, #ff9f9a)', 'var(--role-celebrita)'][deaths % 3],
          text: `${first ? 'Il primo a cadere è' : 'Tocca a'} ${s.victim}, ${roleName(s.role)}. ${s.by ? `L’ha ucciso ${s.by}` : 'Il colpevole non è mai stato indicato'}${s.place ? `. Luogo: ${s.place}` : ''}.${s.fake ? ' E il bollettino mentiva.' : s.polluted ? ' Le prove sono sparite.' : ''}`,
          art: <><Floor /><Tag x={60} y={8} w={180} d={0.2} tone="is-ink">{when(s.at)}</Tag>
            <Face name={s.victim} looks={looks} x={22} y={104} w={112} fx="still" /><Face name={s.victim} looks={looks} x={22} y={104} w={112} d={2.2} dead />
            {s.by ? <Face name={s.by} looks={looks} x={166} y={104} w={112} d={0.9} fx="sneak" /> : <div className="who fx-sneak" style={at(166, 104, 112, 0.9)}><Figure id="maniac" /></div>}
            <Stamp x={18} y={70} w={130} d={2.3}>Ucciso</Stamp>{s.weapon && <Tag x={24} y={256} w={252} d={1.6}>{s.weapon}</Tag>}</>,
        };
      }
      case 'shot': return {
        field: 'var(--role-sceriffo)', sound: 'shot',
        text: `${s.by ?? 'Lo Sceriffo'} spara a ${s.victim}. ${s.maniac ? 'Ed era davvero un Maniac: bel colpo.' : `Ma era ${roleName(s.role)}: un innocente.`}`.replace('un innocente', s.role && ['giullare', 'cacciatore'].includes(s.role) ? 'uno che giocava da solo' : 'un innocente'),
        art: <><Floor /><Tag x={60} y={8} w={180} d={0.2} tone="is-ink">{when(s.at)}</Tag>
          {s.by ? <Face name={s.by} looks={looks} x={22} y={104} w={112} d={0.3} /> : <div className="who fx-pop" style={at(22, 104, 112, 0.3)}><Figure id="sceriffo" /></div>}
          <Face name={s.victim} looks={looks} x={166} y={104} w={112} fx="still" /><Face name={s.victim} looks={looks} x={166} y={104} w={112} d={2} dead />
          <Stamp x={86} y={56} w={128} d={1.5}>Bang</Stamp><Tag x={24} y={256} w={252} d={2.6}>{s.maniac ? 'Era un Maniac' : 'Non era un Maniac'}</Tag></>,
      };
      case 'verdict': return {
        field: 'var(--role-sindaco)',
        text: s.vetoed ? `Il Tribunale condanna ${s.victim}, ma il Giudice annulla tutto.` : `Il Tribunale condanna ${s.victim}. ${s.maniac ? 'Avevano ragione: era un Maniac.' : `Ma era ${roleName(s.role)}.`}`,
        art: <><Tag x={60} y={4} w={180} d={0.1} tone="is-ink">{when(s.at)}</Tag><Face name={s.victim} looks={looks} x={92} y={48} w={116} fx="still" /><div className="hammer fx-hit" style={at(204, 126, 88, 0.8)}><Gavel /></div>
          {!s.vetoed && <Bars x={84} y={42} w={132} d={1.5} />}<Stamp x={50} y={222} w={200} d={2.4}>{s.vetoed ? 'Salvo' : s.maniac ? 'Colpevole' : 'Innocente'}</Stamp></>,
      };
      case 'acquit': return {
        field: 'var(--role-sindaco)', text: 'Il Tribunale si riunisce, discute… e non condanna nessuno.',
        art: <><Tag x={60} y={8} w={180} d={0.1} tone="is-ink">{when(s.at)}</Tag><div className="hammer fx-hit" style={at(80, 70, 140, 0.6)}><Gavel /></div><Tag x={20} y={246} w={260} d={1.8}>Nessuna condanna</Tag></>,
      };
      case 'saved': return {
        field: 'var(--role-spia)', text: `Un agguato va storto: ${s.victim} respira ancora, grazie ${s.by === 'medico' ? 'al Medico' : 'al Barista'}.`,
        art: <><Tag x={60} y={8} w={180} d={0.1} tone="is-ink">{when(s.at)}</Tag><Face name={s.victim} looks={looks} x={84} y={58} w={132} d={0.4} /><div className="tool fx-stamp" style={at(196, 128, 76, 1.4)}><PowerArt id={s.by} /></div><Stamp x={50} y={226} w={200} d={2.2}>È vivo!</Stamp></>,
      };
      case 'intel': return {
        field: '#4fd1a0', text: `Interviene l’Intelligence: ${INTEL[s.id].name}. ${INTEL[s.id].text}`,
        art: <><Tag x={60} y={8} w={180} d={0.1} tone="is-ink">{when(s.at)}</Tag><div className="fx-pop" style={at(80, 64, 140, 0.4)}><IntelArt id={s.id} /></div><Tag x={10} y={242} w={280} d={1.5}>{INTEL[s.id].name}</Tag></>,
      };
      case 'blackout': return {
        field: '#171d3a', light: true, sound: 'thunder', text: `Si spengono le luci: 30 minuti di Blackout${s.by ? `, per mano di ${s.by}` : ''}.`,
        art: <><Tag x={60} y={8} w={180} d={0.1}>{when(s.at)}</Tag><div className="tool fx-pop" style={at(80, 60, 140, 0.4)}><PowerArt id="blackout" /></div><Stamp x={60} y={222} w={180} d={1.6}>Buio</Stamp></>,
      };
      case 'best': return {
        field: 'var(--role-celebrita)', text: `Momenti migliori. ${s.title}: ${s.names.length ? `${some(s.names)}. ` : ''}${s.text}.`,
        art: <><Tag x={20} y={4} w={260} d={0.1} tone="is-ink">{s.title}</Tag>{s.names.length ? <Faces names={s.names.slice(0, 3)} looks={looks} y={34} d={0.5} /> : <div className="wait-clock is-now fx-pop" style={at(70, 62, 160, 0.4)}><ClockArt /></div>}{s.text.split(',')[0].length < 32 && <Tag x={20} y={236} w={260} d={1.6}>{s.text.split(',')[0]}</Tag>}</>,
      };
      case 'numbers': return {
        field: 'var(--role-superstite)', text: `La partita in numeri: ${list(s.items.map(([k, n]) => `${n} ${n === 1 ? ONE[k] ?? k.toLowerCase() : k.toLowerCase()}`))}.`,
        art: <>{s.items.map(([k, n], i) => <p key={k} className="score fx-left" style={at(20, 26 + i * 62, 260, 0.3 + i * 0.5)}>{k}<b>{n}</b></p>)}</>,
      };
      case 'end': return {
        field: s.winner === 'maniac' ? 'var(--red)' : 'var(--role-spia)', light: s.winner === 'maniac', sound: 'fanfare',
        text: `${s.winner === 'maniac' ? 'Vincono i Maniac' : 'Vincono i Superstiti'}${s.names.length ? `: ${some(s.names, 6)}` : ''}. Fine.`,
        art: <><Confetti /><Faces names={s.names} looks={looks} y={6} d={0.4} /><Stamp x={20} y={232} w={260} d={2}>{s.winner === 'maniac' ? 'Vincono i Maniac' : 'Vince la città'}</Stamp></>,
      };
    }
  });
}
