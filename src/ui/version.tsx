import { useEffect, useState } from 'react';

declare const __BUILD__: string;

/** Confronta la versione aperta con quella pubblicata, quando si torna sull'app e ogni dieci minuti. */
export function NewVersion() {
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    if (import.meta.env.VITE_DEMO || !import.meta.env.PROD) return;
    const look = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const res = await fetch('version.json', { cache: 'no-store' });
        const { build } = await res.json();
        if (res.ok && typeof build === 'string' && build !== __BUILD__) setFresh(true);
      } catch {
        // Senza rete si riprova dopo.
      }
    };
    void look();
    const timer = setInterval(look, 600_000);
    document.addEventListener('visibilitychange', look);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', look);
    };
  }, []);
  return fresh ? <div className="new-version" role="status"><span>C’è una versione nuova</span><button type="button" onClick={() => location.reload()}>Aggiorna</button></div> : null;
}
