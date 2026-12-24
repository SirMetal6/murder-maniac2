// Notifiche Web Push: cifratura RFC 8291 e firma VAPID RFC 8292, con i soli strumenti standard del web.
import type { Device } from './store.ts';

const text = new TextEncoder();
const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const join = (...parts: Uint8Array[]) => new Uint8Array(parts.flatMap((p) => [...p]));

export type Keys = { publicKey: string; jwk: JsonWebKey };

export async function newKeys(): Promise<Keys> {
  const pair = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair;
  return { publicKey: b64(new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey))), jwk: await crypto.subtle.exportKey('jwk', pair.privateKey) };
}

/** Il server spedisce solo ai servizi di notifica dei browser: un indirizzo qualsiasi sarebbe un varco. */
export function isPushService(endpoint: string) {
  try {
    const { protocol, hostname, port } = new URL(endpoint);
    return protocol === 'https:' && !port && (hostname === 'fcm.googleapis.com' || ['.push.apple.com', '.push.services.mozilla.com', '.notify.windows.com'].some((end) => hostname.endsWith(end)));
  } catch {
    return false;
  }
}

/** Le due chiavi del telefono, nella misura prevista. */
export const validKeys = (p256dh: string, auth: string) => {
  try {
    const key = unb64(p256dh);
    return key.length === 65 && key[0] === 4 && unb64(auth).length === 16;
  } catch {
    return false;
  }
};

async function hkdf(salt: Uint8Array<ArrayBuffer>, secret: Uint8Array<ArrayBuffer>, info: Uint8Array<ArrayBuffer>, bits: number) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, bits));
}

export async function encrypt(message: string, p256dh: string, auth: string) {
  const theirs = unb64(p256dh);
  const pair = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])) as CryptoKeyPair;
  const ours = new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey));
  const peer = await crypto.subtle.importKey('raw', theirs, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: peer }, pair.privateKey, 256));
  const secret = await hkdf(unb64(auth), shared, join(text.encode('WebPush: info\0'), theirs, ours), 256);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, secret, text.encode('Content-Encoding: aes128gcm\0'), 128), 'AES-GCM', false, ['encrypt']);
  const iv = await hkdf(salt, secret, text.encode('Content-Encoding: nonce\0'), 96);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, join(text.encode(message), new Uint8Array([2]))));
  return join(salt, new Uint8Array([0, 0, 16, 0, 65]), ours, sealed);
}

export async function sign(endpoint: string, keys: Keys, site: string, now: number) {
  const part = (o: unknown) => b64(text.encode(JSON.stringify(o)));
  const body = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: site })}`;
  const key = await crypto.subtle.importKey('jwk', keys.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const mark = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, text.encode(body));
  return `vapid t=${body}.${b64(new Uint8Array(mark))}, k=${keys.publicKey}`;
}

export type Send = (device: Device, message: string, keys: Keys) => Promise<'ok' | 'gone' | 'failed'>;

export const webPush = (site: string): Send => async (device, message, keys) => {
  const res = await fetch(device.endpoint, {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(10_000),
    headers: { authorization: await sign(device.endpoint, keys, site, Date.now()), 'content-encoding': 'aes128gcm', 'content-type': 'application/octet-stream', ttl: '86400', urgency: 'high' },
    body: await encrypt(message, device.p256dh, device.auth),
  });
  await res.body?.cancel();
  return res.ok ? 'ok' : res.status === 404 || res.status === 410 ? 'gone' : 'failed';
};
