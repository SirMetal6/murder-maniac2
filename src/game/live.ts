import { request } from './client';

/** Ascolta il canale delle novità: arriva solo un "guarda", poi l'app chiede al server. */
export function listen(onNews: () => void, onState: (connected: boolean) => void): () => void {
  let socket: WebSocket | null = null;
  let beat: ReturnType<typeof setInterval> | undefined;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let tries = 0;
  let over = false;
  const later = () => {
    clearInterval(beat);
    onState(false);
    if (!over) retry = setTimeout(open, Math.min(60_000, 2_000 * 2 ** tries++));
  };
  const open = async () => {
    try {
      const { live } = await request({ type: 'live' });
      if (!live || over) return;
      const topic = `realtime:${live.topic}`;
      const ws = new WebSocket(`${live.url}?apikey=${encodeURIComponent(live.key)}&vsn=1.0.0`);
      socket = ws;
      let ref = 0;
      const send = (to: string, event: string, payload: unknown) => ws.send(JSON.stringify({ topic: to, event, payload, ref: String(++ref) }));
      ws.onopen = () => {
        send(topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } });
        beat = setInterval(() => send('phoenix', 'heartbeat', {}), 25_000);
      };
      ws.onmessage = (e) => {
        const m = JSON.parse(String(e.data));
        if (m.topic !== topic) return;
        if (m.event === 'phx_reply' && m.payload?.status === 'ok') {
          tries = 0;
        } else if (m.event === 'phx_reply' || m.event === 'phx_error' || m.event === 'phx_close') ws.close();
        else if (m.event === 'broadcast') {
          // Ci si fida del canale solo dopo che ha portato davvero una novità.
          onState(true);
          onNews();
        }
      };
      ws.onclose = later;
    } catch {
      later();
    }
  };
  void open();
  return () => {
    over = true;
    clearTimeout(retry);
    clearInterval(beat);
    socket?.close();
  };
}
