import { useEffect, useState } from 'react';
import { read, write } from '../storage';

const KEY = 'mm-motion';

/** Interruttore delle animazioni, ricordato sul telefono. */
export function useMotion() {
  const [on, setOn] = useState(() => read(KEY) !== 'off');
  useEffect(() => {
    document.documentElement.dataset.motion = on ? 'on' : 'off';
    write(KEY, on ? 'on' : 'off');
  }, [on]);
  return { on, toggle: () => setOn(!on) };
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
