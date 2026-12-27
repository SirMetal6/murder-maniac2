import { useSyncExternalStore } from 'react';

type InstallEvent = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: string }> };
let offer: InstallEvent | null = null;
const listeners = new Set<() => void>();
const changed = (next: InstallEvent | null) => {
  offer = next;
  listeners.forEach((f) => f());
};

export const isInstalled = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
/** iPhone e iPad; l'iPad si presenta come un Mac, ma ha il tocco. */
export const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export function startApp() {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    changed(e as InstallEvent);
  });
  addEventListener('appinstalled', () => changed(null));
  if ('serviceWorker' in navigator) addEventListener('load', () => void navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {}));
}

/** Pulsante di installazione dove il browser lo permette. */
export function useInstall() {
  const ready = useSyncExternalStore((f) => (listeners.add(f), () => listeners.delete(f)), () => offer);
  return ready && (async () => {
    await ready.prompt();
    await ready.userChoice;
    changed(null);
  });
}
