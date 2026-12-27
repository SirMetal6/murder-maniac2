import type { ReactNode } from 'react';
import { TutorialPoster } from './Videos';
import { ClockArt, WEAPON_ART } from './Props';

const Icon = ({ children }: { children: ReactNode }) => <svg viewBox="0 0 120 120" aria-hidden="true">{children}</svg>;

/** Il gioco in sei riquadri, per chi non vuole leggere tutto il regolamento. */
export const BRIEF: { title: string; text: string; field: string; art: ReactNode }[] = [
  { title: 'Hai un segreto', text: 'Il telefono ti dà un ruolo. Non dirlo a nessuno.', field: 'var(--role-sceriffo)', art: <Icon><path d="M26 12H94V108H26Z" fill="var(--ink)" /><path d="M46 46Q46 28 60 28T74 46Q74 56 60 64V74" fill="none" stroke="var(--cream)" strokeWidth="10" strokeLinecap="round" /><circle cx="60" cy="91" r="7" fill="var(--cream)" /></Icon> },
  { title: 'Si uccide per finta', text: 'Il Maniac usa un oggetto innocuo, come un rossetto.', field: 'var(--role-medico)', art: WEAPON_ART[1] },
  { title: 'Mai farsi vedere', text: 'Se c’è un testimone, il colpo non vale.', field: 'var(--role-superstite)', art: <Icon><path d="M6 60Q60 2 114 60 60 118 6 60Z" fill="var(--ink)" /><circle cx="60" cy="60" r="25" fill="var(--cream)" /><circle cx="60" cy="60" r="12" fill="var(--ink)" /></Icon> },
  { title: 'La notizia arriva', text: 'Poco dopo, tutti sanno chi è morto.', field: 'var(--role-celebrita)', art: <ClockArt /> },
  { title: 'Si indaga e si vota', text: 'Chi prende più voti è fuori dal gioco.', field: 'var(--role-sindaco)', art: <Icon><path d="M14 56H106V110H14Z" fill="var(--ink)" /><path d="M34 66H86" stroke="var(--cream)" strokeWidth="8" strokeLinecap="round" /><path d="M40 8H80V54H40Z" fill="var(--cream)" /><path d="M49 28L57 37 71 19" fill="none" stroke="var(--red)" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></Icon> },
  { title: 'Chi vince?', text: 'La città, se scopre tutti i Maniac. Se no, vincono loro.', field: 'var(--role-spia)', art: <Icon><path d="M30 12H90V44Q90 74 60 74T30 44Z" fill="var(--ink)" /><path d="M30 22H12Q12 50 34 52M90 22H108Q108 50 86 52" fill="none" stroke="var(--ink)" strokeWidth="9" /><path d="M52 70H68V92H88V108H32V92H52Z" fill="var(--ink)" /><path d="M60 24L65 36 78 37 68 45 71 58 60 51 49 58 52 45 42 37 55 36Z" fill="var(--cream)" /></Icon> },
];

export const Brief = ({ onPlay }: { onPlay: () => void }) => (
  <section className="brief wrap" aria-labelledby="in-breve" data-quiet>
    <h2 id="in-breve">Tutorial</h2>
    <p className="story-lead">Un minuto e mezzo, e sai giocare.</p>
    <TutorialPoster onPlay={onPlay} />
    <a className="btn btn-line more-videos" href="#/video">Altri video</a>
    <h3 className="brief-title">In breve</h3>
    <ul>{BRIEF.map((b) => <li key={b.title} style={{ background: b.field }}>{b.art}<h3>{b.title}</h3><p>{b.text}</p></li>)}</ul>
  </section>
);
