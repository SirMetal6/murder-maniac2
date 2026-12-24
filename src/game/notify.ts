import { isApple, isInstalled } from '../pwa';
import { read, write } from '../storage';
import { request } from './client';

const KEY = 'mm-push';
export type PushState = 'install' | 'unsupported' | 'denied' | 'off' | 'on';

const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export function pushState(): PushState {
  if (!supported()) return isApple() && !isInstalled() ? 'install' : 'unsupported';
  if (Notification.permission === 'denied') return 'denied';
  return Notification.permission === 'granted' && read(KEY) === 'on' ? 'on' : 'off';
}

const bytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const same = (a: ArrayBuffer | null | undefined, b: Uint8Array) => !!a && a.byteLength === b.length && new Uint8Array(a).every((x, i) => x === b[i]);

/** Registra questo telefono per chi è entrato ora. Ripeterlo non fa danni. */
async function register() {
  const { pushKey } = await request({ type: 'pushKey' });
  const key = bytes(pushKey!);
  const { pushManager } = await navigator.serviceWorker.ready;
  let sub = await pushManager.getSubscription();
  if (sub && !same(sub.options.applicationServerKey, key)) {
    await sub.unsubscribe();
    sub = null;
  }
  sub ??= await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  const { endpoint, keys } = sub.toJSON();
  await request({ type: 'subscribe', endpoint, p256dh: keys!.p256dh, auth: keys!.auth });
}

export async function enablePush() {
  if ((await Notification.requestPermission()) !== 'granted') return;
  await register();
  write(KEY, 'on');
  await request({ type: 'testPush' });
}

export async function disablePush() {
  write(KEY, null);
  if (!supported()) return;
  const reg = await navigator.serviceWorker.getRegistration();
  const sub = await reg?.pushManager.getSubscription();
  if (!sub) return;
  await request({ type: 'unsubscribe', endpoint: sub.endpoint }).catch(() => {});
  await sub.unsubscribe();
}

/** All'apertura: il telefono può aver cambiato indirizzo o persona. */
export const refreshPush = () => (pushState() === 'on' ? register().catch(() => {}) : Promise.resolve());
