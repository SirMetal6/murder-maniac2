import { useMute } from './sound';

/** Spegne e riaccende musica e suoni insieme. */
export function SoundButton() {
  const [on, toggle] = useMute();
  return (
    <button type="button" className="round" aria-label={on ? 'Spegni i suoni' : 'Accendi i suoni'} onClick={toggle}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path fill="currentColor" d="M3 9.500h4L12 5v14l-5-4.500H3z" />{on ? <path d="M16 9q2.500 3 0 6M18.500 6q5 6 0 12" /> : <path d="M16 9.500l5 5M21 9.500l-5 5" />}</svg>
    </button>
  );
}
