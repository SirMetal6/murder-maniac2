import type { MasterView } from '../../supabase/functions/_shared/views.ts';
import type { Act } from './useGame';
import type { Ask } from './ui';

/** Stessi giocatori, stessi ruoli rimescolati, si riparte subito. A partita in corso si riscrive il nome: quella che c'è va persa. */
export function Restart({ game, act, busy, ask }: { game: MasterView['game']; act: Act; busy: boolean; ask: Ask }) {
  if (game.status === 'setup') return null;
  const over = game.status === 'ended';
  return (
    <button type="button" className={`btn ${over ? 'btn-red' : 'btn-cream'}`} disabled={busy} onClick={async () => {
      if (await ask({ title: 'Ricominciare la partita?', text: `Stessi giocatori, codici e regole. I ruoli si rimescolano e si riparte subito, con la stessa durata. Delitti, voti, chat e appunti si cancellano${over ? '. La partita finita resta in classifica.' : ', e questa partita non va in classifica.'}`, yes: 'Ricomincia', ...(over ? {} : { match: game.name }) })) void act({ type: 'restart', confirm: game.name });
    }}>{over ? 'Gioca di nuovo' : 'Ricomincia la partita'}</button>
  );
}
