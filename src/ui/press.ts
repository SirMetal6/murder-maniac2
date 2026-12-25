const PRESS = '.btn, .round, .mini, .chip, .send, .mark, .contact, .file, .tabs button, .stage-figure, .stepper button';
const RIPPLE = '.btn, .mini, .chip, .contact, .file';
const still = () => document.documentElement.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
const button = (e: Event, list: string) => {
  const el = (e.target as Element).closest?.<HTMLElement>(list);
  return !el || (el as HTMLButtonElement).disabled || still() || !el.animate ? null : el;
};

/** Il colore si allarga dal punto toccato; al rilascio il pulsante si schiaccia e rimbalza. */
export function startPress() {
  document.addEventListener('pointerdown', (e) => {
    const el = button(e, RIPPLE);
    if (!el) return;
    const box = el.getBoundingClientRect();
    const at = `${e.clientX - box.left}px ${e.clientY - box.top}px`;
    const size = Math.hypot(box.width, box.height);
    el.animate(
      [{ opacity: 0.32, clipPath: `circle(0 at ${at})` }, { opacity: 0.22, clipPath: `circle(${size}px at ${at})`, offset: 0.6 }, { opacity: 0, clipPath: `circle(${size}px at ${at})` }],
      { duration: 620, easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)', pseudoElement: '::after' },
    );
  });
  // "click" arriva anche dalla tastiera.
  document.addEventListener('click', (e) => {
    button(e, PRESS)?.animate(
      { scale: ['0.94 0.86', '1.05 0.96', '0.98 1.03', '1.01 0.995', '1'], offset: [0, 0.35, 0.6, 0.8, 1] },
      { duration: 480, easing: 'ease-out' },
    );
  }, true);
}
