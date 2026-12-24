import { createECDH, randomBytes } from 'node:crypto';
import { decrypt } from 'http_ece';
import { expect, test } from 'vitest';
import { encrypt, isPushService, newKeys, sign, unb64, validKeys } from '../supabase/functions/_shared/push.ts';

test('un telefono decifra il messaggio con un’altra implementazione dello standard', async () => {
  const phone = createECDH('prime256v1');
  const p256dh = phone.generateKeys('base64url');
  const auth = randomBytes(16).toString('base64url');
  const sealed = Buffer.from(await encrypt('{"title":"Città è già in allarme"}', p256dh, auth));
  expect(sealed.toString()).not.toContain('allarme');
  expect(decrypt(sealed, { version: 'aes128gcm', privateKey: phone, authSecret: auth }).toString()).toBe('{"title":"Città è già in allarme"}');
  expect(validKeys(p256dh, auth)).toBe(true);
  expect(validKeys('abc', auth)).toBe(false);
});

test('la firma è valida, scade e nomina il servizio giusto', async () => {
  const keys = await newKeys();
  const now = Date.UTC(2026, 11, 24);
  const [, token, k] = (await sign('https://web.push.apple.com/abc', keys, 'https://sito.test/', now)).match(/^vapid t=(.+), k=(.+)$/)!;
  const [head, body, mark] = token.split('.');
  expect(JSON.parse(Buffer.from(body, 'base64url').toString())).toEqual({ aud: 'https://web.push.apple.com', exp: now / 1000 + 43_200, sub: 'https://sito.test/' });
  const pub = await crypto.subtle.importKey('raw', unb64(k), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
  expect(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, pub, unb64(mark), new TextEncoder().encode(`${head}.${body}`))).toBe(true);
});

test('si spedisce solo ai servizi dei browser', () => {
  for (const ok of ['https://fcm.googleapis.com/fcm/send/x', 'https://web.push.apple.com/x', 'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://wns2-par02p.notify.windows.com/w/?t=x']) expect(isPushService(ok)).toBe(true);
  for (const no of ['http://fcm.googleapis.com/x', 'https://localhost/x', 'https://169.254.169.254/', 'https://fcm.googleapis.com.evil.test/', 'https://evilpush.apple.com/', 'https://fcm.googleapis.com:8443/', 'boh']) expect(isPushService(no)).toBe(false);
});
