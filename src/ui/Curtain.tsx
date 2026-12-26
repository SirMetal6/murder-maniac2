import { Figure } from './Figure';
import { enterSite, useSwitch } from './sound';
import { Wordmark } from './Wordmark';

/** I browser non fanno suonare niente prima di un tocco, e un sito non può evitarlo: il primo tocco è questo, così musica e pagina partono insieme. */
export function Curtain() {
  const [, music] = useSwitch('mm-music');
  const [, sound] = useSwitch('mm-sound');
  const mute = () => {
    music(false);
    sound(false);
    enterSite();
  };
  return (
    <section className="gate" onClick={enterSite}>
      <Wordmark />
      <div className="gate-keys">
        <button type="button" className="btn btn-ink" onClick={enterSite}>Entra</button>
        <button type="button" className="gate-mute" onClick={(e) => { e.stopPropagation(); mute(); }}>Entra senza audio</button>
      </div>
      <div className="gate-art" aria-hidden="true"><Figure id="maniac" /></div>
    </section>
  );
}
