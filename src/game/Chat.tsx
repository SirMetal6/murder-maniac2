import { useEffect, useRef, useState } from 'react';
import type { Message } from '../../supabase/functions/_shared/types.ts';
import type { ChatView, View } from '../../supabase/functions/_shared/views.ts';
import { read, write } from '../storage';
import { Avatar as Portrait } from '../ui/Avatar';
import { Figure } from '../ui/Figure';
import { left, when } from './ui';
import type { Act } from './useGame';

/** Unisce i messaggi nuovi a quelli già sul telefono. */
export function mergeChat(old: ChatView | undefined, next: ChatView): ChatView {
  if (next.full || !old || old.rev !== next.rev) return next;
  const last = old.messages.at(-1)?.seq ?? 0;
  return { ...next, messages: [...old.messages, ...next.messages.filter((m) => m.seq > last)].slice(-1500) };
}

const mine = (view: View) => (view.kind === 'master' ? 'master' : view.me.id);
/** 'all', 'maniac', 'master' oppure l'altra persona. */
export const threadOf = (m: Message, me: string) => (!m.to ? 'all' : m.to === 'maniac' ? 'maniac' : m.by === me ? m.to : m.by);

const load = (key: string, before: string): Record<string, number> => {
  try {
    return JSON.parse(read(key) ?? '') ?? {};
  } catch {
    return { all: Number(read(before)) || 0 };
  }
};

export type Threads = { open: string | null; setOpen: (id: string | null) => void; unread: Record<string, number>; alert: boolean };

/** Quale conversazione è aperta e cosa resta da leggere su questo telefono. */
export function useThreads(view: View, watching: boolean, control?: [string | null, (id: string | null) => void]): Threads {
  const me = mine(view);
  const key = `mm-threads-${me}`;
  const own = useState<string | null>(null);
  const [open, setOpen] = control ?? own;
  const [seen, setSeen] = useState(() => load(key, `mm-chat-${me}`));
  const { messages } = view.chat;
  const last = open === null ? 0 : (messages.filter((m) => threadOf(m, me) === open).at(-1)?.seq ?? 0);
  useEffect(() => {
    if (!watching || open === null || last <= (seen[open] ?? 0)) return;
    const next = { ...seen, [open]: last };
    write(key, JSON.stringify(next));
    setSeen(next);
  }, [watching, open, last, seen]);
  const unread: Record<string, number> = {};
  for (const m of messages) {
    const id = threadOf(m, me);
    if (m.by !== me && m.seq > (seen[id] ?? 0)) unread[id] = (unread[id] ?? 0) + 1;
  }
  // Un avviso visibile sul canale segreto direbbe a tutti chi sono i Maniac.
  return { open, setOpen, unread, alert: Object.keys(unread).some((id) => (id !== 'maniac' || view.kind === 'master') && (['all', 'maniac', 'master'].includes(id) || view.players.some((p) => p.id === id))) };
}

export const ChatFace = ({ id, view }: { id: string; view: View }) => {
  const person = view.players.find((p) => p.id === id);
  return person ? <Portrait look={person.avatar} dead={!person.alive} className="avatar" /> : <span className={`avatar${id === 'all' ? ' is-all' : id === 'maniac' ? ' is-secret' : ' is-boss'}`} aria-hidden="true">
    {id === 'all' ? <svg viewBox="0 0 24 24"><path d="M8 5a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M1.500 19q0-6 6.500-6t6.500 6zM17 7a2.800 2.800 0 1 0 0 5.600A2.800 2.800 0 0 0 17 7M16.500 19q0-3-1.500-5 7.500-1.500 7.500 5z" /></svg>
      : id === 'maniac' ? <svg viewBox="0 0 24 24"><path d="M6 10V8a6 6 0 0 1 12 0v2h1.500v11h-15V10zm3 0h6V8a3 3 0 0 0-6 0z" /></svg>
      : id === 'master' ? 'M' : '?'}
  </span>;
};

type Props = { view: View; act: Act; now: number; threads: Threads; onRemove?: (seq: number) => void };

/** Rubrica: tutti, Mastermind e canale segreto; le persone stanno sotto, tra i Giocatori. Il Mastermind trova qui anche i giocatori. La riga del canale segreto è identica per tutti. */
export function Chats(props: Props) {
  const { view, threads } = props;
  const { open, setOpen, unread } = threads;
  const me = mine(view);
  const secret = open === 'maniac' && view.kind === 'player';
  useEffect(() => {
    scrollTo(0, 0);
    if (!secret) return;
    const hide = () => document.visibilityState === 'hidden' && setOpen(null);
    document.addEventListener('visibilitychange', hide);
    return () => document.removeEventListener('visibilitychange', hide);
  }, [open]);

  const people = view.players.filter((p) => p.id !== me);
  if (open !== null) {
    const person = people.find((p) => p.id === open);
    if (open === 'all' || open === 'maniac' || (open === 'master' && view.kind === 'player') || person) return <Thread key={open} {...props} id={open} name={open === 'all' ? 'Generale' : open === 'maniac' ? 'Canale segreto' : open === 'master' ? 'Mastermind' : person!.name} ghost={person?.alive === false} />;
  }

  const lastOf = (id: string) => view.chat.messages.filter((m) => threadOf(m, me) === id).at(-1);
  const row = (id: string, name: string, empty: string) => {
    const last = id === 'maniac' && view.kind === 'player' ? undefined : lastOf(id);
    const count = id === 'maniac' && view.kind === 'player' ? 0 : unread[id] ?? 0;
    return (
      <li key={id}>
        <button type="button" className={`contact${count ? ' fresh' : ''}`} onClick={() => setOpen(id)}>
          <ChatFace id={id} view={view} />
          <span className="contact-text"><b>{name}</b><span className="contact-last">{last ? `${last.by === me ? 'Tu: ' : id === 'all' || id === 'maniac' ? `${last.name}: ` : ''}${last.text}` : empty}</span></span>
          <span className="contact-side">{last && <time dateTime={new Date(last.at).toISOString()}>{when(last.at)}</time>}{count > 0 && <em>{count}<span className="sr"> da leggere</span></em>}</span>
        </button>
      </li>
    );
  };
  const talked = view.kind === 'master' ? people.filter((p) => lastOf(p.id)).sort((a, b) => lastOf(b.id)!.seq - lastOf(a.id)!.seq) : [];
  const silent = view.kind === 'master' ? people.filter((p) => !lastOf(p.id)) : [];
  return (
    <section className="contacts" aria-labelledby="chat-title">
      <h2 id="chat-title">Chat</h2>
      <ul>
        {row('all', 'Generale', 'Tutti, Mastermind compreso')}
        {view.kind === 'player' && row('master', 'Mastermind', 'In privato, fuori dal gioco')}
        {row('maniac', 'Canale segreto', view.kind === 'master' ? 'Solo i Maniac e tu' : 'Aprilo quando nessuno guarda')}
        {talked.map((p) => row(p.id, p.name, ''))}
      </ul>
      {silent.length > 0 && <details className="write-to"><summary>Scrivi in privato a un giocatore</summary><ul>{silent.map((p) => row(p.id, p.name, 'Fuori dal gioco'))}</ul></details>}
    </section>
  );
}

function Thread({ view, act, now, threads, onRemove, id, name, ghost }: Props & { id: string; name: string; ghost: boolean }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const near = useRef(true);
  const { chat, blackout, game } = view;
  const me = mine(view);
  const denied = id === 'maniac' && view.kind === 'player' && !view.me.maniac;
  const messages = chat.messages.filter((m) => threadOf(m, me) === id);
  const last = messages.at(-1);
  const dark = blackout !== null && blackout.until > now && id !== 'maniac' && id !== 'master' && view.kind === 'player';
  const running = game.status === 'running';
  const offGame = view.kind === 'master' ? id !== 'all' && id !== 'maniac' : id === 'master';
  const hush = id !== 'maniac' ? view.intel.active.find((x) => x.id === 'silenzio') : undefined;
  const closed = view.kind === 'master' || offGame ? null
    : !chat.open ? 'Il Mastermind ha chiuso la chat.'
    : !running ? null
    : !view.me.alive ? 'I fantasmi leggono soltanto.'
    : ghost ? `${name} è un fantasma e non risponde più.`
    : hush ? `Silenzio Radio: si parla di persona${hush.until && hush.until > now ? ` per altre ${left(hush.until - now)}` : ''}.`
    : dark ? `Blackout: la linea torna tra ${left(blackout.until - now)}.` : null;

  // Chi sta rileggendo più su non viene riportato in fondo.
  useEffect(() => {
    if (list.current && onRemove) list.current.scrollTop = list.current.scrollHeight;
    else if (last && (near.current || last.by === me)) end.current?.scrollIntoView?.({ block: 'end' });
  }, [last?.seq]);
  useEffect(() => {
    if (!end.current) return;
    const watch = new IntersectionObserver(([e]) => (near.current = e.isIntersecting), { rootMargin: '120px' });
    watch.observe(end.current);
    return () => watch.disconnect();
  }, []);

  return (
    <section className={`chat${dark ? ' is-dark' : ''}`} aria-labelledby="chat-title">
      <header className="chat-top">
        <button type="button" className="round" aria-label="Torna ai contatti" onClick={() => threads.setOpen(null)}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg></button>
        <ChatFace id={id} view={view} />
        <div><h2 id="chat-title">{name}</h2><p>{denied ? 'Linea protetta' : id === 'all' ? 'Tutti, Mastermind compreso' : id === 'maniac' ? 'Solo i Maniac e il Mastermind' : offGame ? 'Solo voi due, fuori dal gioco' : ghost ? 'Fantasma' : 'Solo voi due'}</p></div>
      </header>
      {denied ? (
        <div className="denied"><h3>Accesso negato</h3><p>Qui parlano i Maniac. Tu non sei dei loro… vero?</p><div className="stalker"><Figure id="maniac" /></div></div>
      ) : (
        <>
          <div ref={list} className="chat-log" role="log" aria-label="Messaggi" tabIndex={0}><ol>
            {!messages.length && <li className="chat-empty">{id === 'all' ? 'Silenzio sospetto. Rompi il ghiaccio.' : id === 'maniac' ? 'Nessun piano, per ora. Questo canale funziona anche durante il Blackout.' : id === 'master' ? 'Un dubbio, un problema, un imprevisto? Scrivi qui: ti legge solo il Mastermind. Funziona sempre, anche in pausa o da fantasma.' : `Scrivi a ${name}. Nell’app non vi legge nessun altro.`}</li>}
            {messages.map((m, i) => {
              const follows = messages[i - 1]?.by === m.by && m.at - messages[i - 1].at < 300_000;
              return (
                <li key={m.seq} className={`${m.by === me ? 'mine' : m.by === 'master' ? 'boss' : 'other'}${follows ? ' follows' : ''}`}>
                  {!follows && <small>{id === 'all' || id === 'maniac' ? m.by !== me && <ChatFace id={m.by} view={view} /> : null}<b>{m.by === me ? 'Tu' : m.name}</b> <time dateTime={new Date(m.at).toISOString()}>{when(m.at)}</time></small>}
                  <p>{m.text}</p>
                  {m.fake && <small className="fake">Scritto da {view.players.find((p) => p.id === m.fake)?.name ?? 'un giocatore uscito'}, con il potere del Ventriloquo</small>}
                  {onRemove && <button type="button" className="link" aria-label={`Cancella il messaggio di ${m.name}`} onClick={() => onRemove(m.seq)}>Cancella</button>}
                </li>
              );
            })}
          </ol></div>
          <div ref={end} className="chat-end" />
          {closed ? <p className="chat-closed" role="status">{closed}</p> : (
            <form className="chat-form" onSubmit={async (e) => {
              e.preventDefault();
              if (!text.trim() || sending) return;
              setSending(true);
              if ((await act({ type: 'chat', text, ...(id === 'all' ? {} : { to: id }) })).ok) setText('');
              setSending(false);
            }}>
              <input aria-label="Messaggio" placeholder={id === 'all' ? 'Scrivi a tutti' : id === 'maniac' ? 'Scrivi ai Maniac' : id === 'master' ? 'Scrivi al Mastermind' : `Scrivi a ${name}`} maxLength={500} autoComplete="off" enterKeyHint="send" value={text} onChange={(e) => setText(e.target.value)} />
              <button className="send" aria-label="Invia" disabled={sending || !text.trim()}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 3 22 12 3 21 6 13.500 14 12 6 10.500Z" /></svg></button>
            </form>
          )}
        </>
      )}
    </section>
  );
}
