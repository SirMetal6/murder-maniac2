import { useEffect, useSyncExternalStore } from 'react';
import { read, write } from '../storage';

/** Tutte le animazioni, l'intro all'avvio, le schermate tra una pagina e l'altra. Accese finché non si spengono, ricordate sul telefono. */
type Key = 'mm-motion' | 'mm-intro' | 'mm-passage';
const listeners = new Set<() => void>();
export const isWanted = (key: Key) => read(key) !== 'off';
export const startMotion = () => {
  document.documentElement.dataset.motion = isWanted('mm-motion') ? 'on' : 'off';
};
export function useWanted(key: Key) {
  const on = useSyncExternalStore((f) => { listeners.add(f); return () => { listeners.delete(f); }; }, () => isWanted(key));
  return [on, (next: boolean) => {
    write(key, next ? null : 'off');
    startMotion();
    listeners.forEach((f) => f());
  }] as const;
}

export const isStill = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Gli elementi con data-pop entrano in scena quando arrivano sullo schermo. */
export function usePop() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.remove('wait');
        observer.unobserve(e.target);
      }),
      { threshold: 0.15 },
    );
    document.querySelectorAll('[data-pop]').forEach((el) => {
      el.classList.add('wait');
      observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);
}
