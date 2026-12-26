'use client';

import {useSession} from 'next-auth/react';
import {useCartStore, useWishlistStore} from '../_lib/store';

/** Prefer live session token; fall back to store jwt set by SessionProvider. */
export function useAuthJwt(): string | undefined {
  const {data: session} = useSession();
  const cartJwt = useCartStore((s) => s.jwt);
  const wishlistJwt = useWishlistStore((s) => s.jwt);

  return (
    (session?.user?.accessToken as string | undefined) ||
    (session?.accessToken as string | undefined) ||
    cartJwt ||
    wishlistJwt
  );
}
