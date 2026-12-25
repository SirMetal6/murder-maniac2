import { canBuzz, play, useSwitch } from '../ui/sound';
import { Panel, Switch } from './ui';

export function Senses() {
  const [sound, setSound] = useSwitch('mm-sound');
  const [buzz, setBuzz] = useSwitch('mm-buzz');
  return (
    <Panel title="Suoni">
      <Switch label="Suoni" hint="Sparo, martello e tuono. Con il telefono in silenzioso, su iPhone tacciono." on={sound} onChange={setSound} />
      {canBuzz() && <Switch label="Vibrazione" on={buzz} onChange={setBuzz} />}
      {(sound || (buzz && canBuzz())) && <div className="buttons"><button type="button" className="mini" onClick={() => play('shot')}>Sparo</button><button type="button" className="mini" onClick={() => play('gavel')}>Martello</button><button type="button" className="mini" onClick={() => play('thunder')}>Tuono</button></div>}
    </Panel>
  );
}
