import { useEffect, useRef, useState } from 'react';
import type { ChatView, View } from '../../supabase/functions/_shared/views.ts';
import { read, write } from '../storage';
import { left, when } from './ui';
import type { Act } from './useGame';

/** Unisce i messaggi nuovi a quelli già sul telefono. */
export function mergeChat(old: ChatView | undefined, next: ChatView): ChatView {
  if (next.full || !old || old.rev !== next.rev) return next;
  const last = old.messages.at(-1)?.seq ?? 0;
  return { ...next, messages: [...old.messages, ...next.messages.filter((m) => m.seq > last)].slice(-200) };
}

const mine = (view: View) => (view.kind === 'master' ? 'master' : view.me.id);

/** Quanti messaggi altrui non sono ancora stati visti su questo telefono. */
export function useUnread(view: View, watching: boolean) {
  const key = `mm-chat-${mine(view)}`;
  const { messages } = view.chat;
  const last = messages.at(-1)?.seq ?? 0;
  const [seen, setSeen] = useState(() => Number(read(key)) || 0);
  useEffect(() => {
    if (!watching || last <= seen) return;
    write(key, String(last));
    setSeen(last);
  }, [watching, last, seen]);
  return messages.filter((m) => m.seq > seen && m.by !== mine(view)).length;
}

export function Chat({ view, act, now, onRemove }: { view: View; act: Act; now: number; onRemove?: (seq: number) => void }) {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const near = useRef(true);
  const { chat, blackout, game } = view;
  const me = mine(view);
  const dark = blackout !== null && blackout.until > now;
  const last = chat.messages.at(-1);
  const closed = view.kind === 'master' ? null
    : !chat.open ? 'Il Mastermind ha chiuso la chat.'
    : game.status !== 'running' ? null
    : !view.me.alive ? 'I fantasmi leggono soltanto.'
    : dark ? `Blackout: la linea torna tra ${left(blackout.until - now)}.` : null;

  // Chi sta rileggendo più su non viene riportato in fondo.
  useEffect(() => {
    if (list.current && onRemove) list.current.scrollTop = list.current.scrollHeight;
    else if (near.current || last?.by === me) end.current?.scrollIntoView?.({ block: 'end' });
  }, [last?.seq]);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => (near.current = e.isIntersecting), { rootMargin: '120px' });
    watch.observe(end.current!);
    return () => watch.disconnect();
  }, []);

  return (
    <section className={`chat${dark ? ' is-dark' : ''}`} aria-labelledby="chat-title">
      <h2 id="chat-title">Chat</h2>
      <p className="chat-note">Leggono tutti, Mastermind compreso.</p>
      <div ref={list} className="chat-log" role="log" aria-label="Messaggi" tabIndex={0}><ol>
        {!chat.messages.length && <li className="chat-empty">Silenzio sospetto. Rompi il ghiaccio.</li>}
        {chat.messages.map((m, i) => {
          const follows = chat.messages[i - 1]?.by === m.by && m.at - chat.messages[i - 1].at < 300_000;
          return (
            <li key={m.seq} className={`${m.by === me ? 'mine' : m.by === 'master' ? 'boss' : 'other'}${follows ? ' follows' : ''}`}>
              {!follows && <small><b>{m.by === me ? 'Tu' : m.name}</b> <time dateTime={new Date(m.at).toISOString()}>{when(m.at)}</time></small>}
              <p>{m.text}</p>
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
          if ((await act({ type: 'chat', text })).ok) setText('');
          setSending(false);
        }}>
          <input aria-label="Messaggio" placeholder="Scrivi a tutti" maxLength={500} autoComplete="off" enterKeyHint="send" value={text} onChange={(e) => setText(e.target.value)} />
          <button className="send" aria-label="Invia" disabled={sending || !text.trim()}><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 3 22 12 3 21 6 13.500 14 12 6 10.500Z" /></svg></button>
        </form>
      )}
    </section>
  );
}
