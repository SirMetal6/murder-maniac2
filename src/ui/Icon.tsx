import type { ReactNode } from 'react';
import type { RoleId } from '../content/game';

// Disegni 24x24 a tratto pieno, uno per ruolo.
const shapes: Record<RoleId, ReactNode> = {
  sceriffo: <path d="m12 2.5 2.8 6 6.5.8-4.8 4.5 1.3 6.5L12 17l-5.8 3.3 1.3-6.5L2.700 9.300l6.500-.8z" />,
  giudice: (
    <>
      <path d="m13.500 3 6 6-2 2-6-6zM8 8.500l6 6-2 2-6-6zM10.800 6l5.700 5.700-1.800 1.800L9 7.800z" />
      <path d="m9.200 12.700 2.100 2.100-6 6a1.500 1.500 0 0 1-2.100-2.100zM13 19h8v2.500h-8z" />
    </>
  ),
  spia: (
    <path
      fillRule="evenodd"
      d="M10.500 3a7.500 7.500 0 1 0 4.300 13.600l4.500 4.500 2-2-4.500-4.500A7.500 7.500 0 0 0 10.500 3m0 2.800a4.700 4.700 0 1 1 0 9.400 4.700 4.700 0 0 1 0-9.400"
    />
  ),
  celebrita: <path d="M2.500 7 7 10.500 12 4l5 6.500L21.500 7 20 17H4zM4 18.500h16V21H4z" />,
  sindaco: <path d="M12 2.500 2.500 7.500V10h19V7.500zM4.500 11.500h3V17h-3zm6 0h3V17h-3zm6 0h3V17h-3zM2.500 18.500h19V21h-19z" />,
  superstite: <path d="M12 2.500 4 5.500v6c0 4.700 3.200 8.400 8 10 4.800-1.600 8-5.300 8-10v-6z" />,
  maniac: (
    <path
      fillRule="evenodd"
      d="M12 2.500A8.500 8.500 0 0 0 6 17v2.500A1.500 1.500 0 0 0 7.500 21h9a1.500 1.500 0 0 0 1.500-1.500V17a8.500 8.500 0 0 0-6-14.500M8.700 9.300a2 2 0 1 1 0 4 2 2 0 0 1 0-4m6.600 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4M12 14l1.300 2.500h-2.600z"
    />
  ),
};

export function RoleIcon({ id, className, color }: { id: RoleId; className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={color ?? 'currentColor'} aria-hidden="true">
      {shapes[id]}
    </svg>
  );
}

export function Chevron() {
  return (
    <svg viewBox="0 0 24 24" className="chevron" fill="none" stroke="currentColor" strokeWidth="2.500" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
