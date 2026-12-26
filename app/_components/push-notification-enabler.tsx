'use client';

import {useEffect, useRef} from 'react';
import {useSession} from 'next-auth/react';
import {enableWebPushNotifications} from '@root/utils/webPush';

type Props = {
  client: 'dashboard' | 'storefront';
};

/**
 * Silently registers browser push for the signed-in user.
 * No PWA install prompt — service worker + Notification permission only.
 */
export default function PushNotificationEnabler({client}: Props) {
  const {data: session, status} = useSession();
  const attemptedRef = useRef(false);

  useEffect(() => {
    const jwt = session?.accessToken || session?.user?.accessToken;
    if (status !== 'authenticated' || !jwt) return;
    if (attemptedRef.current) return;
    attemptedRef.current = true;

    // Defer so it doesn't block first paint; some browsers prefer a user gesture.
    const timer = window.setTimeout(() => {
      enableWebPushNotifications(jwt, client).catch(() => {
        /* ignore */
      });
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [status, session?.accessToken, session?.user?.accessToken, client]);

  return null;
}
