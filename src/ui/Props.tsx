import type { ReactNode } from 'react';

const Svg = ({ children, name }: { children: ReactNode; name: string }) => (
  <svg viewBox="0 0 120 120" className={`prop prop-${name}`} aria-hidden="true">{children}</svg>
);

export const RULE_ART = [
  <Svg key="eye" name="eye">
    <path d="M4 60Q60-6 116 60Q60 126 4 60Z" fill="var(--ink)" />
    <path d="M16 60Q60 10 104 60Q60 110 16 60Z" fill="var(--cream)" />
    <g className="iris"><circle cx="60" cy="60" r="21" fill="var(--red)" /><circle cx="60" cy="60" r="9" fill="var(--ink)" /></g>
  </Svg>,
  <Svg key="clock" name="clock">
    <circle cx="60" cy="60" r="55" fill="var(--ink)" />
    <circle cx="60" cy="60" r="44" fill="var(--cream)" />
    <path d="M60 60V16A44 44 0 0 1 60 104Z" fill="var(--red)" />
    <path className="hand" d="M60 64V24" stroke="var(--ink)" strokeWidth="8" strokeLinecap="round" />
    <circle cx="60" cy="60" r="8" fill="var(--ink)" />
  </Svg>,
  <Svg key="knife" name="knife">
    <g className="swing">
      <g transform="translate(-8 6) rotate(32 60 60) scale(.88)">
        <path d="M45 72V-8Q78 14 75 72Z" fill="var(--red)" />
        <path d="M34 72H86V84H34Z" fill="var(--ink)" />
        <path d="M49 84H71V118Q60 128 49 118Z" fill="var(--ink)" />
      </g>
    </g>
  </Svg>,
];

export const WEAPON_ART = [
  <Svg key="pistol" name="pistol">
    <path d="M12 34H92V28H102V34H110V54H74Q70 72 56 72H50L44 108H16L26 58Q12 56 12 46Z" fill="var(--role-superstite)" />
    <path d="M54 56H68Q66 65 56 65H52Z" fill="var(--night)" />
    <path d="M30 18H62V34H30Z" fill="var(--cream)" />
  </Svg>,
  <Svg key="lipstick" name="lipstick">
    <path d="M44 56V28Q46 10 76 6V56Z" fill="var(--red)" />
    <path d="M40 54H80V74H40Z" fill="var(--cream)" />
    <path d="M34 72H86V114H34Z" fill="var(--role-celebrita)" />
  </Svg>,
  <Svg key="cocktail" name="cocktail">
    <path d="M10 22H110L66 72V102H88V112H32V102H54V72Z" fill="var(--cream)" />
    <path d="M30 34H90L60 68Z" fill="var(--role-spia)" />
    <circle cx="82" cy="24" r="13" fill="var(--red)" />
    <path d="M82 12Q88 0 100 2" stroke="var(--role-spia)" strokeWidth="5" fill="none" strokeLinecap="round" />
  </Svg>,
];
