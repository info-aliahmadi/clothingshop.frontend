'use client';

import {type ReactNode, useEffect} from 'react';
import {signOut, useSession} from 'next-auth/react';
import CONFIG from '@root/config';
import {
  AUTH_TOKEN_EXPIRED_EVENT,
  REFRESH_ACCESS_TOKEN_ERROR,
} from '@root/utils/authToken';

/**
 * Keeps UI auth state aligned with the backend JWT:
 * - signs out when next-auth reports a refresh failure
 * - signs out when Fetch detects IS-TOKEN-EXPIRED
 */
export default function AuthSessionGuard({children}: {children: ReactNode}) {
  const {data: session} = useSession();

  useEffect(() => {
    if (session?.error === REFRESH_ACCESS_TOKEN_ERROR) {
      void signOut({callbackUrl: CONFIG.LOGIN_PATH});
    }
  }, [session?.error]);

  useEffect(() => {
    const onExpired = () => {
      void signOut({callbackUrl: CONFIG.LOGIN_PATH});
    };
    window.addEventListener(AUTH_TOKEN_EXPIRED_EVENT, onExpired);
    return () => window.removeEventListener(AUTH_TOKEN_EXPIRED_EVENT, onExpired);
  }, []);

  return <>{children}</>;
}
