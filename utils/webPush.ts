import CONFIG from '@root/config';
import Fetch from '@root/utils/Fetch';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

async function ensureServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }
  return navigator.serviceWorker.register('/sw.js');
}

/**
 * Registers the push service worker (no install/PWA prompt) and subscribes
 * the current authenticated user for browser notifications.
 */
export async function enableWebPushNotifications(
  jwt: string,
  client: 'dashboard' | 'storefront' = 'dashboard',
): Promise<{ok: boolean; reason?: string}> {
  if (typeof window === 'undefined') {
    return {ok: false, reason: 'ssr'};
  }
  if (!('Notification' in window) || !('PushManager' in window)) {
    return {ok: false, reason: 'unsupported'};
  }

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') {
    return {ok: false, reason: 'denied'};
  }

  const registration = await ensureServiceWorker();
  if (!registration) {
    return {ok: false, reason: 'no-sw'};
  }

  const vapidRes = await fetch(`${CONFIG.API_BASEPATH}/Crm/GetPushVapidPublicKey`);
  if (!vapidRes.ok) {
    return {ok: false, reason: 'vapid-fetch'};
  }
  const vapid = (await vapidRes.json()) as {publicKey?: string; enabled?: boolean};
  if (!vapid.enabled || !vapid.publicKey) {
    return {ok: false, reason: 'vapid-disabled'};
  }

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapid.publicKey),
    });
  }

  const json = subscription.toJSON();
  const config = Fetch.SetDefaultHeader(jwt);
  await Fetch.Post(
    `${CONFIG.API_BASEPATH}/Crm/SubscribePush`,
    {
      endpoint: json.endpoint,
      p256dh: json.keys?.p256dh,
      auth: json.keys?.auth,
      client,
    },
    config,
  );

  return {ok: true};
}
