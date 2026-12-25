// Controlla che le novità immediate arrivino davvero: ascolta il canale e chiede al server un avviso di prova.
// Uso: GETTONE=... node scripts/check-live.mjs <indirizzo del server>. Stampa solo l'esito, mai chiavi o canale.
const api = process.argv[2];
const post = async (body) => {
  const res = await fetch(api, { method: 'POST', body: JSON.stringify(body), headers: { authorization: `Bearer ${process.env.GETTONE}` } });
  const reply = await res.json();
  if (!res.ok) throw new Error(`il server risponde ${res.status}`);
  return reply;
};
const end = (code, text) => {
  console.log(text);
  process.exit(code);
};
setTimeout(() => end(1, 'Novità immediate: nessun avviso in 20 secondi'), 20_000);
try {
  const { live } = await post({ type: 'live' });
  if (!live) end(1, 'Novità immediate: il server non le offre');
  const topic = `realtime:${live.topic}`;
  const ws = new WebSocket(`${live.url}?apikey=${encodeURIComponent(live.key)}&vsn=1.0.0`);
  let asked = 0;
  ws.onopen = () => ws.send(JSON.stringify({ topic, event: 'phx_join', ref: '1', payload: { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } } }));
  ws.onmessage = async (e) => {
    const m = JSON.parse(String(e.data));
    if (m.topic !== topic) return;
    if (m.event === 'phx_reply' && m.payload?.status !== 'ok') end(1, 'Novità immediate: il canale rifiuta il collegamento');
    if (m.event === 'phx_reply') {
      asked = Date.now();
      await post({ type: 'live', prova: true }).catch(() => end(1, 'Novità immediate: il server non riesce a mandare l’avviso'));
    }
    if (m.event === 'broadcast') end(0, `Novità immediate: arrivate in ${Date.now() - asked} ms`);
  };
  ws.onerror = () => end(1, 'Novità immediate: collegamento non riuscito');
} catch (e) {
  end(1, `Novità immediate: ${e.message}`);
}
