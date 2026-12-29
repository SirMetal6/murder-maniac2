import { Figure } from './Figure';

export type Kind = 'home' | 'enter' | 'play' | 'ranking' | 'updates' | 'videos' | 'exit';
const TITLE: Record<Kind, string> = { home: '', enter: 'Chi va là?', play: 'Si entra in città', ranking: 'La classifica', updates: 'Ultime notizie', videos: 'Tutti i video', exit: 'A presto' };

/** Un attimo a tutto schermo tra una pagina e l'altra: copre, la pagina cambia sotto, scopre. */
export function Passage({ kind, out }: { kind: Kind; out: boolean }) {
  return (
    <div className={`passage is-${kind}${out ? ' is-out' : ''}`} aria-hidden="true">
      <i className="pane lead" /><i className="pane" /><i className="pane two" />
      <div className="passage-light"><i /><i />{Array.from({ length: 14 }, (_, i) => <b key={i} style={{ ['--i' as string]: i, ['--a' as string]: `${i * 26 + (i % 3) * 7}deg` }} />)}</div>
      <div className="passage-in">
        {kind === 'home' && <svg className="passage-knife" viewBox="0 0 40 120"><path fill="var(--ink)" d="M11 4Q20-3 29 4V34H11ZM1 32H39V42H1Z" /><path fill="var(--cream)" d="M9 44H31V80Q29 104 9 118Z" /></svg>}
        {kind === 'enter' && <svg className="passage-key" viewBox="0 0 120 160"><path fill="var(--cream)" d="M60 10a42 42 0 0 1 20 79l14 61H26l14-61a42 42 0 0 1 20-79" /><g className="peep"><path fill="var(--ink)" d="M30 52Q60 24 90 52 60 80 30 52Z" /><circle cx="60" cy="52" r="12" fill="var(--red)" /></g></svg>}
        {(kind === 'play' || kind === 'exit') && <div className="passage-face"><Figure id="maniac" /></div>}
        {kind === 'ranking' && <div className="passage-podium">{[2, 1, 3].map((n) => <b key={n} style={{ ['--h' as string]: [100, 72, 52][n - 1], ['--i' as string]: 3 - n }}>{n}</b>)}</div>}
        {kind === 'updates' && <svg className="passage-paper" viewBox="0 0 160 190"><path fill="var(--cream)" d="M8 6H152V184H8Z" /><path fill="var(--ink)" d="M20 20H140V42H20ZM20 100H76V106H20ZM20 114H76V120H20ZM20 128H76V134H20ZM20 142H76V148H20ZM20 156H60V162H20ZM86 144H140V150H86ZM86 158H140V164H86ZM20 52H140V58H20Z" /><path fill="var(--red)" d="M20 66H140V92H20ZM86 100H140V136H86Z" /></svg>}
        {kind === 'videos' && <svg className="passage-clap" viewBox="0 0 160 140"><path fill="var(--cream)" d="M8 52H152V134H8Z" /><path fill="var(--red)" d="M66 70 104 93 66 116Z" /><g className="clap"><path fill="var(--cream)" d="M8 24H152V48H8Z" /><path fill="var(--ink)" d="M20 24H44L32 48H8ZM68 24H92L80 48H56ZM116 24H140L128 48H104Z" /></g></svg>}
        {TITLE[kind] && <strong>{TITLE[kind]}</strong>}
      </div>
    </div>
  );
}
