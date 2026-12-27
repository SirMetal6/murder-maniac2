import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { INTEL } from '../../supabase/functions/_shared/intel.ts';
import { Avatar } from '../ui/Avatar';
import { Gavel, IntelArt } from '../ui/Scenes';
import { Bulletins } from './Bulletins';
import { ChatFace } from './Chat';
import { canCast } from './Court';
import { Finale } from './Finale';
import { GhostGuesses } from './GhostRace';
import { Letters } from './Letters';
import { pushState } from './notify';
import type { Go } from './Player';
import { Stage } from './Stage';
import { left, Row } from './ui';
import type { Act } from './useGame';

const asked = (n: number, needed: number) => `${n} ${n === 1 ? 'richiesta' : 'richieste'} su ${needed}`;

type Props = { view: PlayerView; act: Act; busy: boolean; now: number; unread: Record<string, number>; fresh: boolean; onVote: () => void; onRole: () => void; go: Go };

/** La cosa da fare in cima, sotto le altre attività. Uguale per tutti i ruoli: qui niente dice chi sei. */
export function Now({ view, act, busy, now, unread, fresh, onVote, onRole, go }: Props) {
  const { me, game, tribunal: t, intel } = view;
  const running = game.status === 'running';
  const canReact = me.alive && running;
  // Il canale segreto non compare: direbbe a chi sbircia che sei dei Maniac.
  const chats = Object.keys(unread).filter((id) => id !== 'maniac' && (id === 'all' || id === 'master' || view.players.some((p) => p.id === id)));
  const court = canCast(view) ? 'Vota ora' : t.open ? (me.vote ? 'Hai votato. Si aspettano gli altri' : 'La seduta è aperta') : asked(t.asked, t.needed);
  const wait = intel.nextAt === null ? 0 : intel.nextAt - now;
  const rule = intel.active[0];
  const push = import.meta.env.VITE_DEMO ? 'on' : pushState();
  const martial = running && me.alive && intel.active.some((x) => x.id === 'marziale');
  return (
    <>
      <Stage view={view} now={now} unopened={fresh} onVote={onVote} onRole={onRole} />
      <Finale view={view} />
      <GhostGuesses view={view} act={act} busy={busy} />
      <section className="later" aria-labelledby="later">
        <h2 id="later">Attività</h2>
        <ul className="menu">
          {chats.slice(0, 3).map((id) => <Row key={id} fresh title={id === 'all' ? 'Generale' : id === 'master' ? 'Mastermind' : view.players.find((p) => p.id === id)!.name} text={unread[id] === 1 ? 'Un messaggio nuovo' : `${unread[id]} messaggi nuovi`} art={id === 'all' || id === 'master' ? <ChatFace id={id} view={view} /> : <Avatar look={view.players.find((p) => p.id === id)!.avatar} />} onClick={() => go(`chat:${id}`)} />)}
          {martial && <Row fresh title="Segnala un delitto" text="Legge Marziale: oggi può uccidere chiunque" field="var(--red)" art={<IntelArt id="marziale" />} onClick={() => go('kill')} />}
          {running && <Row title="Tribunale" text={court} field="var(--role-giudice)" art={<Gavel />} onClick={() => go('court')} />}
          {running && <Row title="Intelligence" text={rule ? `Regola attiva: ${INTEL[rule.id].name}` : wait > 0 ? `Torna tra ${left(wait)}` : asked(intel.asked, intel.needed)} field="#0c3a2a" art={<IntelArt id={rule?.id ?? 'satellite'} />} onClick={() => go('intel')} />}
          {(push === 'off' || push === 'install') && <Row title="Attiva le notifiche" text="Per non perdere i delitti" field="var(--role-sceriffo)" art={<svg viewBox="0 0 120 120"><path fill="var(--ink)" d="M60 18Q88 20 88 56 88 76 100 86H20Q32 76 32 56 32 20 60 18ZM46 92H74Q70 106 60 106T46 92Z" /></svg>} onClick={() => go('settings')} />}
        </ul>
      </section>
      <Bulletins list={view.bulletins} onReact={canReact ? (id, value) => void act({ type: 'react', id, value }, true) : undefined} />
      <Letters view={view} />
    </>
  );
}
