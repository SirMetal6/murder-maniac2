/** La luce dietro le scene: raggi, un'onda d'urto quando arriva il titolo, polvere che sale. Uguale per tutte, prende il colore dalla scena. */
export const Aura = () => (
  <div className="aura" aria-hidden="true">
    <i className="aura-beams" /><i className="aura-light" /><i className="aura-ring" /><i className="aura-ring two" />
    {Array.from({ length: 12 }, (_, i) => <i key={i} className="aura-dust" style={{ ['--i' as string]: i, ['--x' as string]: `${(i * 37 + 6) % 97}%`, ['--s' as string]: `${5 + ((i * 5) % 9)}px` }} />)}
  </div>
);
