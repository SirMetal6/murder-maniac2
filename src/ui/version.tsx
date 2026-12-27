import { useEffect, useState } from 'react';

declare const __BUILD__: string;
const TRIED = 'mm-tried', UPDATED = 'mm-updated';
const session = {
  get: (k: string) => { try { return sessionStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string | null) => { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch { /* si va avanti senza */ } },
};
/** La pagina si è appena ricaricata da sola: niente intro. */
export const justUpdated = () => session.get(UPDATED) !== null;

/** Qualcuno sta scrivendo o ha qualcosa di aperto: ricaricare adesso gli farebbe perdere il lavoro. */
export const isBusy = () => !!document.querySelector('dialog[open], .codes') || [...document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input:not([type=checkbox], [type=radio], [type=range]), textarea')].some((e) => e.value !== '');

/** Chi ha il sito sulla schermata Home non deve fare niente: se ne esce uno nuovo, si aggiorna da solo appena non disturba. */
export function NewVersion() {
  // Resta il pulsante solo se da soli non ci si è riusciti.
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    session.set(UPDATED, null);
    if (import.meta.env.VITE_DEMO || !import.meta.env.PROD) return;
    let fresh: string | null = null, alive = true, last = Date.now();
    const update = async () => {
      if (!fresh || !alive || isBusy()) return;
      const build = fresh;
      if (session.get(TRIED) === build) return setStuck(true);
      session.set(TRIED, build);
      try {
        await (await navigator.serviceWorker?.getRegistration())?.update();
        // Rimpiazza la copia della pagina che il browser si era tenuto.
        await fetch('./', { cache: 'reload' });
      } catch {
        // Si ricarica lo stesso: al peggio si riprova dopo.
      }
      if (!alive || isBusy()) return session.set(TRIED, null);
      session.set(UPDATED, '1');
      location.reload();
    };
    const look = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch('version.json', { cache: 'no-store' });
        const { build } = await res.json();
        if (res.ok && typeof build === 'string' && build !== __BUILD__) fresh = build;
      } catch {
        // Senza rete si riprova dopo.
      }
    };
    // All'apertura e tornando sull'app si aggiorna subito; se la si sta usando, dopo un po' che nessuno tocca niente.
    const back = () => { if (document.visibilityState === 'visible') void look().then(update); };
    const touch = () => { last = Date.now(); };
    back();
    const check = setInterval(look, 300_000);
    const calm = setInterval(() => { if (fresh && Date.now() - last > 20_000) void update(); }, 5_000);
    document.addEventListener('visibilitychange', back);
    addEventListener('pageshow', back);
    for (const e of ['pointerdown', 'keydown', 'scroll']) document.addEventListener(e, touch, { capture: true, passive: true });
    return () => {
      alive = false;
      clearInterval(check);
      clearInterval(calm);
      document.removeEventListener('visibilitychange', back);
      removeEventListener('pageshow', back);
      for (const e of ['pointerdown', 'keydown', 'scroll']) document.removeEventListener(e, touch, { capture: true });
    };
  }, []);
  return stuck ? <div className="new-version" role="status"><span>C’è una versione nuova</span><button type="button" onClick={() => location.reload()}>Aggiorna</button></div> : null;
}
