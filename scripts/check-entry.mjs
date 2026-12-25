// Prova l'ingresso con il sito e il server veri, senza rete: link, QR, codice scaduto, invito alle notifiche, guida per iPhone.
// Uso: node scripts/check-entry.mjs [cartella-immagini]
import { createRequire } from 'node:module';
import { mkdtempSync, readFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { build } from 'vite';
import { createApi } from '../supabase/functions/_shared/api.ts';
import { memoryStore } from '../supabase/functions/_shared/store.ts';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axe = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const shots = process.argv[2];
const SITE = 'https://prova.test/gioco/';
const API = 'https://api.prova.test/';
const out = mkdtempSync(path.join(os.tmpdir(), 'mm-entry-'));
process.env.VITE_API_URL = API;
await build({ root: path.join(import.meta.dirname, '..'), logLevel: 'error', build: { outDir: out } });

const api = createApi({ store: memoryStore({ game: null, sessions: {}, attempts: {}, matches: [], devices: {}, settings: {} }, () => {}), masterPassword: 'prova-prova', pepper: 'prova', send: async () => 'ok' });
const post = async (body, token) => (await api(new Request(API, { method: 'POST', body: JSON.stringify(body), headers: token ? { authorization: `Bearer ${token}` } : {} }))).json();
const { token: master } = await post({ type: 'login', name: 'Mastermind', code: 'prova-prova' });
const act = (action) => post({ type: 'act', opId: crypto.randomUUID(), action }, master);
const { codes } = await act({ type: 'addPlayers', names: ['Zoe', 'Niccolò D’Alò', 'Teo'] });

const problems = [];
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', png: 'image/png' };
const browser = await chromium.launch();
/** apple: come Safari su iPhone, dove le notifiche richiedono l'app installata. */
const phone = async ({ apple = false } = {}) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce', locale: 'it', ...(apple ? { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' } : {}) });
  await context.route(`${API}**`, async (route) => {
    const q = route.request();
    if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    const r = await api(new Request(API, { method: 'POST', body: q.postData(), headers: q.headers().authorization ? { authorization: q.headers().authorization } : {} }));
    return route.fulfill({ status: r.status, headers: Object.fromEntries(r.headers), body: await r.text() });
  });
  await context.route(`${SITE}**`, (route) => {
    const file = new URL(route.request().url()).pathname.replace('/gioco/', '') || 'index.html';
    try {
      return route.fulfill({ contentType: TYPES[file.split('.').pop()] ?? 'text/plain', body: readFileSync(path.join(out, file)) });
    } catch {
      return route.fulfill({ status: 404, body: '' });
    }
  });
  // Il permesso e l'iscrizione veri li dà solo un telefono: qui si simula la risposta.
  await context.addInitScript((isApple) => {
    if (isApple) { delete window.PushManager; return; }
    let permission = 'default';
    window.Notification = class { static get permission() { return permission; } static async requestPermission() { permission = window.name === 'nega' ? 'denied' : 'granted'; return permission; } };
    const worker = { register: async () => {}, getRegistration: async () => null, ready: Promise.resolve({ pushManager: { getSubscription: async () => null, subscribe: async () => ({ toJSON: () => ({ endpoint: 'https://fcm.googleapis.com/fcm/send/prova', keys: window.__keys }) }) } }) };
    Object.defineProperty(navigator, 'serviceWorker', { value: worker });
  }, apple);
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  page.on('pageerror', (e) => problems.push(`errore: ${e.message}`));
  // Chiavi valide qualunque, come le darebbe un telefono.
  const pair = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const p256dh = Buffer.from(await crypto.subtle.exportKey('raw', pair.publicKey)).toString('base64url');
  await page.addInitScript((keys) => (window.__keys = keys), { p256dh, auth: Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64url') });
  return page;
};
const link = (c, code = c.code) => `${SITE}#/entra/${encodeURIComponent(c.name)}/${code}`;
const tap = (page, name) => page.getByRole('button', { name, exact: true }).click();
const see = (page, text) => page.locator('main').getByText(text).first().waitFor();
const check = async (page, name) => {
  await page.evaluate(axe);
  for (const [width, zoom] of [[320, ''], [390, ''], [320, '200%']]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate((z) => (document.documentElement.style.fontSize = z), zoom);
    const found = await page.evaluate(async () => [
      ...(document.documentElement.scrollWidth > innerWidth ? ['scorrimento orizzontale'] : []),
      ...(await axe.run({ runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] })).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`),
    ]);
    problems.push(...found.map((f) => `${name} ${width} ${zoom}: ${f}`));
    if (shots && width === 390) await page.screenshot({ path: path.join(shots, `${name}.png`) });
  }
  await page.evaluate(() => (document.documentElement.style.fontSize = ''));
  await page.setViewportSize({ width: 390, height: 844 });
};
const step = async (name, work) => {
  try { await work(); console.log(`ok  ${name}`); } catch (e) { problems.push(`${name}: ${e.message.split('\n')[0]}`); }
};
const [zoe, nic, teo] = codes;

await Promise.all([
  step('il link fa entrare con un tocco e sparisce dall’indirizzo', async () => {
    const page = await phone();
    await page.goto(link(zoe));
    await see(page, 'Ciao, Zoe.');
    if (page.url().includes(zoe.code)) problems.push('il codice resta nell’indirizzo');
    await check(page, 'ingresso-link');
    await tap(page, 'Entra in partita');
    await see(page, 'Vuoi saperlo subito?'); await check(page, 'invito-notifiche');
    await tap(page, 'Attiva le notifiche'); await see(page, 'Sei dei nostri.'); await tap(page, 'Entra in partita');
    await see(page, 'Manca poco');
    await page.reload(); await see(page, 'Manca poco');
    if (await page.locator('.welcome').count()) problems.push('l’invito si ripete');
    // Il link di un'altra persona sullo stesso telefono non scalza nessuno senza chiedere.
    await page.goto(link(teo)); await see(page, 'qualcuno è già dentro'); await tap(page, 'Resta come sei');
    await page.locator('.game-top h1', { hasText: 'Zoe' }).waitFor();
    await page.goto(link(teo)); await tap(page, 'Entra in partita'); await page.locator('.game-top h1', { hasText: 'Teo' }).waitFor();
  }),
  step('nomi con accenti e apostrofi, e notifiche negate', async () => {
    const page = await phone();
    await page.goto(link(nic)); await see(page, 'Ciao, Niccolò D’Alò.');
    await page.evaluate(() => (window.name = 'nega'));
    await tap(page, 'Entra in partita'); await tap(page, 'Attiva le notifiche'); await see(page, 'Le notifiche sono bloccate'); await tap(page, 'Continua'); await see(page, 'Manca poco');
  }),
  step('un link scaduto lo dice e lascia scrivere il codice', async () => {
    const page = await phone();
    await page.goto(link(zoe, zoe.code === '000000' ? '111111' : '000000')); await tap(page, 'Entra in partita');
    await see(page, 'Questo link non vale più'); await check(page, 'link-scaduto');
    if ((await page.getByLabel('Il tuo nome').inputValue()) !== 'Zoe') problems.push('il nome si perde');
    await page.getByLabel(/Codice/).fill(zoe.code); await tap(page, 'Entra'); await tap(page, 'Più tardi'); await see(page, 'Manca poco');
  }),
  step('su iPhone la guida ricorda nome e codice', async () => {
    const page = await phone({ apple: true });
    await page.goto(link(teo)); await tap(page, 'Entra in partita');
    await see(page, 'Aggiungi alla schermata Home'); await see(page, `${teo.code.slice(0, 3)} ${teo.code.slice(3)}`); await check(page, 'guida-iphone');
    await tap(page, 'Continua'); await see(page, 'Manca poco');
  }),
  step('il Mastermind crea link e QR', async () => {
    const page = await phone();
    await page.goto(`${SITE}#/entra`); await tap(page, 'Sono il Mastermind'); await page.getByLabel('Password', { exact: true }).fill('prova-prova'); await tap(page, 'Entra'); await tap(page, 'Più tardi');
    await page.getByLabel('Nomi, uno per riga').fill('Mina'); await tap(page, 'Aggiungi'); await see(page, 'Codici da consegnare');
    await page.evaluate(() => { delete Navigator.prototype.share; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => (window.__copied = t) } }); });
    await page.getByRole('button', { name: 'Manda il link a Mina' }).click(); await see(page, 'Link di Mina copiato.');
    const url = await page.evaluate(() => window.__copied);
    await page.getByRole('button', { name: 'Mostra il QR di Mina' }).click();
    if (shots) await page.locator('.qr').screenshot({ path: path.join(shots, 'qr.png'), scale: 'css' });
    console.log(`link: ${url.replace(/\d{6}$/, '······')}`);
    const guest = await phone(); await guest.goto(url); await see(guest, 'Ciao, Mina.'); await tap(guest, 'Entra in partita'); await see(guest, 'Vuoi saperlo subito?');
  }),
]);
// Spaventi: con l'app aperta un falso avviso da toccare, entrando dalla notifica lo spavento parte subito.
await step('gli Spaventi arrivano come falsi avvisi', async () => {
  const names = (await post({ type: 'state' }, master)).view.players.map((p) => p.name);
  await act({ type: 'assignRoles', counts: { maniac: 2, superstite: names.length - 2 } });
  await act({ type: 'start', durationMs: 86_400_000 });
  const { players } = (await post({ type: 'state' }, master)).view;
  const bad = players.filter((p) => p.role === 'maniac');
  const victim = players.find((p) => p.role !== 'maniac');
  const enter = async (p) => { const { codes: [c] } = await act({ type: 'renewCode', id: p.id }); return { ...c, name: p.name }; };
  const scare = async (p) => { const c = await enter(p); const { token } = await post({ type: 'login', name: c.name, code: c.code }); const r = await post({ type: 'act', opId: crypto.randomUUID(), action: { type: 'scare', target: victim.id, kind: 'porta' } }, token); if (r.error) throw new Error(r.error); };
  const page = await phone();
  await page.goto(link(await enter(victim))); await tap(page, 'Entra in partita'); await tap(page, 'Più tardi'); await see(page, 'Scopri chi sei');
  await page.waitForTimeout(5500);
  await scare(bad[0]);
  await page.locator('.false-alarm', { hasText: 'Nuovo bollettino' }).waitFor({ timeout: 14_000 });
  if (await page.locator('.scare').count()) problems.push('lo spavento non aspetta il tocco');
  await check(page, 'falso-avviso');
  await page.locator('.false-alarm button').click(); await page.locator('.scare .btn').click();
  await page.goto('about:blank'); await scare(bad[1]);
  await page.goto(`${SITE}#/gioco`); await page.locator('.scare .btn').click();
  await page.reload(); await see(page, 'Scopri chi sei'); await page.waitForTimeout(300);
  if (await page.locator('.scare, .false-alarm').count()) problems.push('lo spavento si ripete');
});
await browser.close();
console.log(problems.length ? problems.join('\n') : 'Ingresso a posto');
process.exit(problems.length ? 1 : 0);
