import { Fragment } from 'react';
import type { Avatar as Look } from '../../supabase/functions/_shared/avatar.ts';
import type { Stat, StoryScene } from '../../supabase/functions/_shared/film.ts';
import { INTEL } from '../../supabase/functions/_shared/intel.ts';
import { ROLES, type RoleId } from '../content/game';
import { Avatar } from './Avatar';
import { Figure } from './Figure';
import { PowerArt } from './PowerArt';
import { ClockArt } from './Props';
import { Gavel, IntelArt } from './Scenes';
import { SCENE_SOUND } from './scores';
import { at, Bars, Stamp, Tag } from './StoryArt';
import type { Step } from './Videos';

export type Actor = { name: string; role: RoleId | null; alive: boolean; points?: number; avatar?: Look };

const roleName = (id: string | null) => ROLES.find((r) => r.id === id)?.name ?? 'Senza ruolo';
const list = (names: string[]) => new Intl.ListFormat('it').format(names);
/** Nessuno resta fuori: se sono tanti, si dividono in più scene. */
const groups = <T,>(all: T[], max: number): T[][] => {
  const n = Math.ceil(all.length / Math.ceil(all.length / max));
  return Array.from({ length: Math.ceil(all.length / max) }, (_, i) => all.slice(i * n, i * n + n)).filter((g) => g.length);
};
/** Dentro una frase l'articolo va minuscolo: "era il Giudice". */
const said = (id: string | null) => roleName(id).replace(/^(Il|Lo|La|L’|L') ?/, (x) => x.toLowerCase());
/** Un nome lungo si stringe, non si taglia. */
const size = (name: string, w: number) => Math.min(16, Math.max(8, (w * 1.75) / name.length));

type FaceProps = { name: string; x: number; y: number; w: number; d?: number; fx?: string; dead?: boolean };
const NIGHT = '#171d3a';
const Confetti = () => <>{Array.from({ length: 16 }, (_, i) => <i key={i} className="bit fx-fall" style={at(6 + ((i * 83) % 284), (i * 47) % 190, 10, 0.7 + (i % 5) * 0.14)} />)}</>;
const Floor = () => <div className="floor" style={at(0, 236, 300)} />;
const Mask = ({ id = 'maniac', x, y, w, d = 0, fx = 'pop' }: { id?: RoleId; x: number; y: number; w: number; d?: number; fx?: string }) => <div className={`who fx-${fx}`} style={at(x, y, w, d)}><Figure id={id} /></div>;

const SHADOWS = [
  (v: string) => `Attorno a ${v} non c’è nessuno. O quasi.`,
  (v: string) => `Un passo alle spalle di ${v}. Poi silenzio.`,
  (v: string) => `Qualcuno segue ${v} da un po’.`,
  (v: string) => `${v} sente un rumore. Troppo tardi.`,
];

/** Dal racconto del server alle scene disegnate, con gli avatar veri. È un giallo: i colpevoli si scoprono solo all'ultimo atto. */
export function filmSteps(story: StoryScene[], cast: Actor[], stats: Stat[] = []): Step[] {
  const who = (name: string) => cast.find((p) => p.name === name);
  const Face = ({ name, x, y, w, d = 0, fx = 'pop', dead }: FaceProps) => {
    const look = who(name)?.avatar;
    return <div className={`who fx-${fx}`} style={at(x, y, w, d)}>{look ? <Avatar look={look} dead={dead} /> : <span className="who-lost">?</span>}<b style={{ fontSize: size(name, w) }}>{name}</b></div>;
  };
  /** Fino a nove volti, tre per riga, sempre centrati. */
  const Faces = ({ names, y, d, dead }: { names: string[]; y: number; d: number; dead?: boolean }) => {
    const n = names.length, w = n > 6 ? 62 : n > 3 ? 78 : n === 3 ? 84 : n === 2 ? 108 : 128, step = n > 6 ? 80 : 104, gap = 16;
    return <>{names.map((name, i) => {
      const row = Math.floor(i / 3), inRow = Math.min(3, n - row * 3);
      return <Face key={name} name={name} dead={dead} x={150 - (inRow * (w + gap) - gap) / 2 + (i % 3) * (w + gap)} y={y + (n > 3 ? row * step : 40)} w={w} d={d + i * 0.18} />;
    })}</>;
  };
  const start = story[0]?.at ?? 0;
  const time = new Intl.DateTimeFormat('it', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Rome' });
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome' });
  const nth = (t: number) => Math.max(1, Math.round((Date.parse(day.format(t)) - Date.parse(day.format(start))) / 86_400_000) + 1);
  const when = (t: number) => `Giorno ${nth(t)}, ${time.format(t)}`;
  const crimes = story.filter((s): s is Extract<StoryScene, { by: string | null; victim: string }> => s.kind === 'crime');
  let left = cast.length, deaths = 0;
  /** Quanti restano dopo questa uscita di scena. */
  const down = (): [string, string] => { left--; return ['Ancora in gioco', left === 1 ? 'Una persona sola' : `${left} persone`]; };

  /** L'ultimo atto: chi era chi, e chi ha fatto cosa. */
  const truth = (maniacs: string[]): Step[] => {
    const hand = [...new Set([...maniacs, ...crimes.flatMap((c) => c.by ?? [])])];
    if (!hand.length) return [];
    const lost = crimes.filter((c) => !c.by).map((c) => c.victim);
    return [
      { field: NIGHT, light: true, sound: 'beat', time: 4200, text: 'Ultimo atto. Giù le maschere.', art: <><Mask x={6} y={90} w={92} d={0.3} fx="rise" /><Mask x={202} y={90} w={92} d={0.6} fx="rise" /><Mask x={84} y={44} w={132} d={0.9} fx="rise" /><Stamp x={40} y={226} w={220} d={1.9}>La verità</Stamp></> },
      ...hand.map((name): Step => {
        const role = who(name)?.role ?? 'maniac', guilty = maniacs.includes(name), victims = crimes.filter((c) => c.by === name).map((c) => c.victim);
        return {
          field: guilty ? 'var(--red)' : 'var(--role-giudice)', light: guilty, sound: SCENE_SOUND.stab,
          text: `${name}${guilty ? ` era ${said(role)}` : ` non era un Maniac, ma ${said(role)}`}. ${victims.length ? `Ha ucciso ${list(victims)}.` : 'Nessun delitto porta il suo nome.'}`,
          pop: victims.length ? ['A suo nome', victims.length === 1 ? 'Un delitto' : `${victims.length} delitti`] : undefined,
          art: <><div className="who fx-leave" style={at(84, 8, 132, 1.1)}><Figure id="maniac" /></div><Face name={name} x={90} y={22} w={120} d={1.6} />
            {victims.slice(0, 5).map((v, i) => <Face key={v + i} name={v} dead x={150 - (Math.min(5, victims.length) * 58 - 6) / 2 + i * 58} y={184} w={52} d={2.3 + i * 0.25} />)}
            {!victims.length && <Tag x={40} y={196} w={220} d={2.3} tone="is-ink">{roleName(role)}</Tag>}</>,
        };
      }),
      ...(lost.length ? [{ field: NIGHT, light: true, text: `Chi ha ucciso ${list(lost)}? Questo non si è mai saputo.`, art: <><Faces names={lost.slice(0, 9)} y={6} d={0.4} dead /><Stamp x={50} y={248} w={200} d={2}>Mistero</Stamp></> }] : []),
    ];
  };

  const maniacs = story.flatMap((s) => (s.kind === 'cast' ? s.names : []));
  const opening: Step[] = [
    { field: NIGHT, light: true, sound: SCENE_SOUND.bell, text: 'Murder Maniac presenta: una città, un segreto, nessuno di cui fidarsi.', art: <><Mask x={70} y={14} w={160} d={0.3} fx="rise" /><Tag x={50} y={226} w={200} d={1.3}>Il film</Tag></> },
    ...groups(cast.map((p) => p.name).sort((a, b) => a.localeCompare(b, 'it')), 9).map((g, i): Step => ({ field: ['var(--role-celebrita)', 'var(--role-superstite)', 'var(--role-medico)'][i % 3], text: `${i ? 'E con' : 'Con'} ${list(g)}.`, art: <Faces names={g} y={14} d={0.2} /> })),
  ];
  // Il finale comincia dal primo momento da ricordare: subito prima si svela tutto.
  const turn = story.findIndex((s) => ['best', 'numbers', 'end'].includes(s.kind));

  const scenes = story.flatMap((s, n): Step[] => {
    const before = n === turn ? truth(maniacs) : [];
    const tag = 'at' in s && <Tag x={60} y={6} w={180} d={0.1} tone="is-ink">{when(s.at)}</Tag>;
    const scene = (): Step[] => {
      switch (s.kind) {
        case 'draw': return [{
          field: 'var(--role-sceriffo)',
          text: `Tutto comincia con un sorteggio: ${s.count} ruoli segreti, ${s.sides.maniac === 1 ? 'un solo Maniac' : `${s.sides.maniac} Maniac`}.`,
          art: <>{[0, 1, 2].map((i) => <Fragment key={i}><div className="secret is-back fx-turn-out" style={{ ...at(14 + i * 94, 20, 84, 1 + i * 0.3), height: 136, fontSize: 18 }}>Top secret</div><div className="secret fx-turn-in" style={{ ...at(14 + i * 94, 20, 84, 1.25 + i * 0.3), height: 136 }}><Figure id={(['sceriffo', 'maniac', 'giullare'] as const)[i]} /></div></Fragment>)}
            {([['Superstiti', s.sides.superstiti], ['Maniac', s.sides.maniac], ['Neutrali', s.sides.neutrale]] as const).filter(([, k]) => k > 0).map(([k, v], i) => <p key={k} className="score fx-left" style={at(30, 172 + i * 43, 240, 2 + i * 0.25)}>{k}<b>{v}</b></p>)}</>,
        }];
        case 'cast': return [{
          field: 'var(--red)', light: true, sound: 'beat',
          text: s.names.length === 1 ? 'Tra loro si nasconde un Maniac. Chi sarà?' : `Tra loro si nascondono ${s.names.length} Maniac. Chi saranno?`,
          art: <>{s.names.slice(0, 6).map((_, i, all) => <Mask key={i} x={150 - (Math.min(3, all.length) * 96 - 6) / 2 + (i % 3) * 96} y={(all.length > 3 ? 0 : 50) + Math.floor(i / 3) * 104} w={90} d={0.3 + i * 0.25} fx="rise" />)}<Stamp x={70} y={226} w={160} d={1.8}>Chi è?</Stamp></>,
        }];
        case 'crime': {
          const first = deaths === 0, shadow = SHADOWS[deaths++ % SHADOWS.length];
          const wait: Step = {
            field: NIGHT, light: true, sound: 'beat', time: 4300, text: `${s.place ? `${s.place}. ` : ''}${shadow(s.victim)}`,
            art: <>{tag}<Floor /><Face name={s.victim} x={34} y={110} w={108} fx="still" /><Mask x={190} y={86} w={104} d={0.8} fx="sneak" /></>,
          };
          return [...(crimes.length <= 8 ? [wait] : []), {
            field: 'var(--red)', light: true, sound: SCENE_SOUND.stab, pop: down(),
            text: `${first ? 'Il primo a cadere è' : 'Tocca a'} ${s.victim}, ${said(s.role)}.${s.fake ? ' E il bollettino mentiva.' : s.polluted ? ' Le prove sono sparite.' : first ? ' Chi è stato?' : ''}`,
            art: <>{tag}<Floor /><Face name={s.victim} x={84} y={66} w={132} fx="still" /><Face name={s.victim} x={84} y={66} w={132} d={1} dead /><Stamp x={70} y={46} w={160} d={1.1}>Ucciso</Stamp>{s.weapon && <Tag x={24} y={254} w={252} d={1.7}>{s.weapon}</Tag>}</>,
          }];
        }
        case 'shot': return [{
          field: 'var(--role-sceriffo)', sound: 'shot', pop: down(),
          text: `${s.by ?? 'Lo Sceriffo'} spara a ${s.victim}. ${s.maniac ? 'Ed era davvero un Maniac: bel colpo.' : `Ma era ${said(s.role)}: ${s.role && ['giullare', 'cacciatore'].includes(s.role) ? 'uno che giocava da solo' : 'un innocente'}.`}`,
          art: <><Floor />{tag}
            {s.by ? <Face name={s.by} x={22} y={104} w={112} d={0.3} /> : <Mask id="sceriffo" x={22} y={104} w={112} d={0.3} />}
            <Face name={s.victim} x={166} y={104} w={112} fx="still" /><Face name={s.victim} x={166} y={104} w={112} d={2} dead />
            <Stamp x={86} y={56} w={128} d={1.5}>Bang</Stamp><Tag x={24} y={256} w={252} d={2.6}>{s.maniac ? 'Era un Maniac' : 'Non era un Maniac'}</Tag></>,
        }];
        case 'verdict': return [{
          field: 'var(--role-sindaco)', sound: 'gavel', pop: s.vetoed ? undefined : down(),
          text: s.vetoed ? `Il Tribunale condanna ${s.victim}, ma il Giudice annulla tutto.` : `Il Tribunale condanna ${s.victim}. ${s.maniac ? 'Avevano ragione: era un Maniac.' : `Ma era ${said(s.role)}.`}`,
          art: <>{tag}<Face name={s.victim} x={92} y={50} w={116} fx="still" /><div className="hammer fx-hit" style={at(204, 126, 88, 0.8)}><Gavel /></div>
            {!s.vetoed && <Bars x={84} y={44} w={132} d={1.5} />}<Stamp x={50} y={224} w={200} d={2.4}>{s.vetoed ? 'Salvo' : s.maniac ? 'Colpevole' : 'Innocente'}</Stamp></>,
        }];
        case 'gone': return [{
          field: 'var(--role-becchino)', pop: down(), text: `${s.victim} esce di scena: lo decide il Mastermind.`,
          art: <>{tag}<Face name={s.victim} x={84} y={62} w={132} fx="still" /><Face name={s.victim} x={84} y={62} w={132} d={1.2} dead /><Stamp x={50} y={226} w={200} d={1.8}>Fuori</Stamp></>,
        }];
        case 'acquit': return [{
          field: 'var(--role-sindaco)', sound: 'gavel', text: 'Il Tribunale si riunisce, discute… e non condanna nessuno.',
          art: <>{tag}<div className="hammer fx-hit" style={at(80, 70, 140, 0.6)}><Gavel /></div><Tag x={20} y={246} w={260} d={1.8}>Nessuna condanna</Tag></>,
        }];
        case 'saved': return [{
          field: 'var(--role-spia)', text: `Un agguato va storto: ${s.victim} respira ancora, grazie ${s.by === 'medico' ? 'al Medico' : 'al Barista'}.`,
          art: <>{tag}<Face name={s.victim} x={84} y={58} w={132} d={0.4} /><div className="tool fx-stamp" style={at(196, 128, 76, 1.4)}><PowerArt id={s.by} /></div><Stamp x={50} y={226} w={200} d={2.2}>È vivo!</Stamp></>,
        }];
        case 'intel': return [{
          field: '#4fd1a0', sound: 'signal', text: `Interviene l’Intelligence: ${INTEL[s.id].name}. ${INTEL[s.id].text}`,
          art: <>{tag}<div className="fx-pop" style={at(80, 64, 140, 0.4)}><IntelArt id={s.id} /></div><Tag x={10} y={242} w={280} d={1.5}>{INTEL[s.id].name}</Tag></>,
        }];
        case 'blackout': return [{
          field: NIGHT, light: true, sound: 'thunder', text: 'Si spengono le luci: 30 minuti di Blackout. Qualcuno sorride al buio.',
          art: <><Tag x={60} y={6} w={180} d={0.1}>{when(s.at)}</Tag><div className="tool fx-pop" style={at(80, 60, 140, 0.4)}><PowerArt id="blackout" /></div><Stamp x={60} y={222} w={180} d={1.6}>Buio</Stamp></>,
        }];
        case 'best': return (s.names.length ? groups(s.names, 9) : [[]]).map((g, i): Step => ({
          field: 'var(--role-celebrita)', text: `${i ? '' : 'Momenti migliori. '}${s.title}: ${g.length ? `${list(g)}. ` : ''}${s.text}.`,
          art: <><Tag x={20} y={4} w={260} d={0.1} tone="is-ink">{s.title}</Tag>{g.length ? <Faces names={g} y={g.length > 3 ? 52 : 28} d={0.5} /> : <div className="wait-clock is-now fx-pop" style={at(70, 62, 160, 0.4)}><ClockArt /></div>}{g.length <= 3 && s.text.split(',')[0].length < 32 && <Tag x={20} y={240} w={260} d={1.6}>{s.text.split(',')[0]}</Tag>}</>,
        }));
        case 'numbers': return groups(stats.length ? stats : s.items.map(([label, v]): Stat => ({ label, value: String(v) })), 4).map((g, i): Step => ({
          field: ['var(--role-superstite)', 'var(--role-giudice)', 'var(--role-portinaia)'][i % 3], text: `${i ? 'E ancora' : 'La partita in numeri'}. ${g.map((x) => `${x.label}: ${x.value}`).join('. ')}.`,
          art: <>{g.map((x, k) => <p key={x.label} className="score is-tall fx-left" style={at(10, 14 + k * 70, 280, 0.3 + k * 0.4)}>{x.label}<b>{x.value}</b></p>)}</>,
        }));
        case 'end': {
          const paid = cast.filter((p) => p.points !== undefined).sort((a, b) => b.points! - a.points! || a.name.localeCompare(b.name, 'it'));
          const bad = s.winner === 'maniac', title = bad ? 'Vincono i Maniac' : 'Vincono i Superstiti';
          return [
            ...(s.names.length ? groups(s.names, 9) : [[]]).map((g, i): Step => ({
              field: bad ? 'var(--red)' : 'var(--role-spia)', light: bad, sound: i ? undefined : 'fanfare', text: `${i ? 'E con loro' : title}${g.length ? `: ${list(g)}` : ''}.`,
              art: <><Confetti /><Faces names={g} y={4} d={0.4} /><Stamp x={20} y={g.length > 6 ? 248 : 232} w={260} d={2}>{bad ? 'Vincono i Maniac' : 'Vince la città'}</Stamp></>,
            })),
            ...groups(paid, 5).map((g, i): Step => ({
              field: NIGHT, light: true, text: `${i ? 'E poi' : 'Titoli di coda'}: ${g.map((p) => `${p.name} ${p.points}`).join(', ')}.`,
              art: <>{g.map((p, k) => <div key={p.name} className="credit fx-up" style={at(8, 4 + k * 58, 284, 0.2 + k * 0.3)}>{p.avatar && <Avatar look={p.avatar} dead={!p.alive} />}<span><b style={{ fontSize: Math.min(19, 260 / p.name.length) }}>{p.name}</b>{roleName(p.role)}</span><strong>+{p.points}</strong></div>)}</>,
            })),
            { field: 'var(--red)', light: true, sound: SCENE_SOUND.bell, time: 4600, text: 'Fine. Alla prossima, il Maniac potresti essere tu.', art: <><Mask x={62} y={20} w={176} d={0.3} fx="rise" /><Stamp x={80} y={226} w={140} d={1.4}>Fine</Stamp></> },
          ];
        }
      }
    };
    return [...before, ...scene()];
  });
  return [...opening, ...scenes];
}
