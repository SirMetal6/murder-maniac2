import { useState } from 'react';
import type { PlayerView } from '../../supabase/functions/_shared/views.ts';
import { AvatarEditor } from './AvatarEditor';
import { GuideSheet, RolesSheet } from './Handbook';
import type { Go } from './Player';
import { Portrait } from './Portrait';
import { RoleFile } from './RoleFile';
import type { Seen } from './seen';
import { Row, Tile } from './ui';
import type { Act } from './useGame';

const Art = ({ d, line }: { d?: string; line?: string }) => <svg viewBox="0 0 120 120">{d && <path fill="var(--ink)" fillRule="evenodd" d={d} />}{line && <path fill="none" stroke="var(--cream)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" d={line} />}</svg>;
const ART = {
  suspects: <Art d="M52 14a38 38 0 1 0 0 76 38 38 0 0 0 0-76ZM80 78l28 26-10 10-28-26Z" line="M38 44q14-16 28 0-2 8-14 14M52 74v1" />,
  alibis: <Art d="M60 12a48 48 0 1 0 0 96 48 48 0 0 0 0-96Z" line="M60 32v30l20 12" />,
  words: <Art d="M12 20H108V84H62L36 106V84H12Z" line="M32 42H88M32 62H70" />,
  notes: <Art d="M24 10H98V110H24Z" line="M40 36H82M40 56H82M40 76H64" />,
};
const Icon = ({ d }: { d: string }) => <svg viewBox="0 0 24 24" fill="currentColor"><path d={d} /></svg>;

/** Tu in grande, poi il fascicolo e tutto quello che è solo tuo. Con il fascicolo aperto resta solo il ruolo. */
export function Me({ view, act, busy, seen, secret, go, onLeave }: { view: PlayerView; act: Act; busy: boolean; seen: Seen; secret: number; go: Go; onLeave: () => void }) {
  const [opened, setOpened] = useState(false);
  const [sheet, setSheet] = useState<'roles' | 'guide' | 'avatar' | null>(null);
  const { me, game } = view;
  const marks = Object.keys(me.marks).length;
  const close = () => setSheet(null);
  return (
    <>
      {!opened && (
        <Portrait look={me.avatar} dead={!me.alive} title={me.name} label={me.alive ? 'In vita' : 'Fantasma'}>
          {(me.alive || game.status !== 'running') && <button type="button" className="btn btn-ink persona-edit" onClick={() => setSheet('avatar')}>Cambia avatar</button>}
        </Portrait>
      )}
      <RoleFile view={view} act={act} busy={busy} seen={seen} secret={secret} onSecret={() => go('chat:maniac')} onOpen={setOpened} />
      {!opened && (
        <>
          <div className="tiles">
            <Tile title="Sospetti" text={marks ? `${marks} ${marks === 1 ? 'segnato' : 'segnati'}` : 'Segna chi non ti convince'} field="var(--role-spia)" art={ART.suspects} onClick={() => go('suspects')} />
            <Tile title="Alibi" text={me.alibis.length ? `${me.alibis.length} nel diario` : 'Dove sei adesso?'} field="var(--role-giudice)" art={ART.alibis} onClick={() => go('alibis')} />
            {(me.alive || me.lastWords?.text) && <Tile title="Ultime parole" text={me.lastWords?.text ? 'Pronte' : 'Se ti trovano'} field="var(--role-celebrita)" art={ART.words} onClick={() => go('words')} />}
            <Tile title="Appunti" text="Li vedi solo tu" field="var(--role-giornalista)" art={ART.notes} onClick={() => go('notes')} />
          </div>
          <ul className="menu is-plain" aria-label="Altro">
            <Row title="Ruoli in partita" art={<Icon d="M5 3h9l5 5v13H5zM8 12h8v2H8zm0 4h6v2H8z" />} onClick={() => setSheet('roles')} />
            <Row title="Come si gioca" art={<Icon d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20m-1.500 14h3v3h-3zm5-6.500c0 3-2.500 3-2.500 5h-2.500c0-3.500 2.300-3.500 2.300-5 0-1.500-2.600-1.500-2.800.5H7.500C7.700 4.500 15.500 4.500 15.500 9.500" />} onClick={() => setSheet('guide')} />
            <Row title="Notifiche e suoni" art={<Icon d="M12 2q6 0 6 8 0 4 3 6H3q3-2 3-6 0-8 6-8M9 18h6q-1 3-3 3t-3-3" />} onClick={() => go('settings')} />
            <Row title="Novità del sito" art={<Icon d="M12 2l2.800 6.700 7.200.6-5.500 4.700 1.700 7L12 17.200 5.800 21l1.700-7L2 9.300l7.200-.6z" />} href="#/novita" />
            <Row title="Esci" art={<Icon d="M3 3h11v4h-3V6H6v12h5v-1h3v4H3zM16 7l6 5-6 5v-3.500H9v-3h7z" />} onClick={onLeave} />
          </ul>
        </>
      )}
      {sheet === 'roles' && <RolesSheet view={view} onClose={close} />}
      {sheet === 'guide' && <GuideSheet onClose={close} />}
      {sheet === 'avatar' && <AvatarEditor look={me.avatar} act={act} busy={busy} onClose={close} />}
    </>
  );
}
