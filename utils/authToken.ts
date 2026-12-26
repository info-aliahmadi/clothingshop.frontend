/** Refresh when less than this remains on the backend JWT. */
export const ACCESS_TOKEN_REFRESH_BUFFER_MS = 5 * 60 * 1000;

/** Cover RememberMe (6 months). Short sessions still end via accessTokenExpires. */
export const AUTH_SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 183;

export const REFRESH_ACCESS_TOKEN_ERROR = 'RefreshAccessTokenError';

export const AUTH_TOKEN_EXPIRED_EVENT = 'auth:token-expired';

/** Normalize backend DateTime string / epoch seconds / ms → epoch ms. */
export function toExpiryMs(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value < 1e12 ? value * 1000 : value;
  }
  if (typeof value === 'string' && value.trim()) {
    const asNumber = Number(value);
    if (Number.isFinite(asNumber) && asNumber > 0) {
      return asNumber < 1e12 ? asNumber * 1000 : asNumber;
    }
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }
  return undefined;
}

/** Read `exp` from a JWT payload without verifying the signature. */
export function getExpiryFromJwt(accessToken: string | undefined | null): number | undefined {
  if (!accessToken) {
    return undefined;
  }
  try {
    const parts = accessToken.split('.');
    if (parts.length < 2) {
      return undefined;
    }
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '=',
    );
    const json =
      typeof atob === 'function'
        ? atob(padded)
        : Buffer.from(padded, 'base64').toString('utf8');
    const payload = JSON.parse(json) as {exp?: number};
    if (typeof payload.exp === 'number') {
      return payload.exp * 1000;
    }
  } catch {
    // ignore malformed tokens
  }
  return undefined;
}

export function resolveAccessTokenExpires(
  accessToken: string | undefined | null,
  explicitExpires?: unknown,
): number | undefined {
  return toExpiryMs(explicitExpires) ?? getExpiryFromJwt(accessToken);
}

export function isAccessTokenExpired(
  accessToken: string | undefined | null,
  accessTokenExpires?: unknown,
  now = Date.now(),
): boolean {
  if (!accessToken) {
    return true;
  }
  const expires = resolveAccessTokenExpires(accessToken, accessTokenExpires);
  if (expires == null) {
    return false;
  }
  return now >= expires;
}

export function shouldRefreshAccessToken(
  accessToken: string | undefined | null,
  accessTokenExpires?: unknown,
  now = Date.now(),
): boolean {
  if (!accessToken) {
    return false;
  }
  const expires = resolveAccessTokenExpires(accessToken, accessTokenExpires);
  if (expires == null) {
    return false;
  }
  return now >= expires - ACCESS_TOKEN_REFRESH_BUFFER_MS && now < expires;
}
