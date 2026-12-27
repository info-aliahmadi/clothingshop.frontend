'use client';

import CONFIG from '@root/config';
import {SessionProvider as NextAuthSessionProvider} from 'next-auth/react';
import {type ReactNode, useEffect, useRef} from 'react';
import {useSession} from 'next-auth/react';
import {useCartStore, useWishlistStore} from '../_lib/store';
import {useCartMerge} from '../_hooks/use-cart-merge';
import {useWishlistMerge} from '../_hooks/use-wishlist-merge';
import PushNotificationEnabler from '@root/app/_components/push-notification-enabler';
import AuthSessionGuard from '@root/app/_components/auth-session-guard';

const CART_MERGED_KEY_PREFIX = 'ecommerce-cart-merged:';

function cartMergedKey(userId: string | number) {
  return `${CART_MERGED_KEY_PREFIX}${userId}`;
}

export function SessionProvider({children}: {children: ReactNode}) {
  return (
    <NextAuthSessionProvider basePath={CONFIG.AUTH_BASE_PATH} refetchOnWindowFocus refetchInterval={4 * 60}>
      <AuthSessionGuard>
        <InnerSync>{children}</InnerSync>
        <PushNotificationEnabler client="storefront" />
      </AuthSessionGuard>
    </NextAuthSessionProvider>
  );
}

function InnerSync({children}: {children: ReactNode}) {
  const {data: session, status} = useSession();
  const setJwt = useCartStore((s) => s.setJwt);
  const setWishlistJwt = useWishlistStore((s) => s.setJwt);
  const {mergeLocalCartWithServer} = useCartMerge();
  const {mergeLocalWishlistWithServer} = useWishlistMerge();
  const prevAccessTokenRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (status === 'loading') {
      return;
    }

    const accessToken = session?.user?.accessToken as string | undefined;
    const userId = session?.user?.id;
    const prevAccessToken = prevAccessTokenRef.current;
    const wasAuthenticated = !!prevAccessToken;
    const isAuthenticated = !!accessToken;

    setJwt(accessToken);
    setWishlistJwt(accessToken);

    if (wasAuthenticated && !isAuthenticated) {
      useCartStore.getState().clearCart();
      useWishlistStore.getState().setItems([]);
      try {
        const keysToRemove: string[] = [];
        for (let i = 0; i < sessionStorage.length; i++) {
          const key = sessionStorage.key(i);
          if (key?.startsWith(CART_MERGED_KEY_PREFIX)) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach((key) => sessionStorage.removeItem(key));
      } catch {
        // sessionStorage may be unavailable
      }
    }

    if (isAuthenticated && userId != null) {
      let alreadyMerged = false;
      try {
        alreadyMerged = sessionStorage.getItem(cartMergedKey(userId)) === '1';
      } catch {
        alreadyMerged = false;
      }

      if (!alreadyMerged) {
        try {
          sessionStorage.setItem(cartMergedKey(userId), '1');
        } catch {
          // ignore quota / private mode
        }
        mergeLocalCartWithServer(accessToken!);
        mergeLocalWishlistWithServer(accessToken!);
      }
    }

    prevAccessTokenRef.current = accessToken;
  }, [
    session,
    status,
    setJwt,
    setWishlistJwt,
    mergeLocalCartWithServer,
    mergeLocalWishlistWithServer,
  ]);

  return <>{children}</>;
}
