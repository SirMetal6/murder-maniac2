import { Senses } from '../game/Senses';
import { Sheet } from '../game/Sheet';
import { Panel, Switch } from '../game/ui';
import { useWanted } from './motion';

/** Le animazioni che si possono spegnere. */
export function Shows() {
  const [motion, setMotion] = useWanted('mm-motion');
  const [intro, setIntro] = useWanted('mm-intro');
  const [passage, setPassage] = useWanted('mm-passage');
  return (
    <Panel title="Animazioni">
      <Switch label="Intro all’avvio" hint="Gli occhi nel buio, quando apri il sito." on={motion && intro} disabled={!motion} onChange={setIntro} />
      <Switch label="Schermate tra le pagine" hint="Quelle a tutto schermo, quando entri o apri la classifica." on={motion && passage} disabled={!motion} onChange={setPassage} />
      <Switch label="Tutte le animazioni" hint="Spente, il sito resta fermo e più leggero." on={motion} onChange={setMotion} />
    </Panel>
  );
}

export const SettingsSheet = ({ onClose }: { onClose: () => void }) => <Sheet title="Impostazioni" onClose={onClose}><div className="settings"><Shows /><Senses /></div></Sheet>;
