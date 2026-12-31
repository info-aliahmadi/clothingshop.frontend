// One build serves many installations. Only the server needs the private API address.
export function publicOrigin() {
  if (typeof window !== 'undefined') return window.location.origin;
  return new URL(process.env.NEXTAUTH_URL || 'http://localhost:3000').origin;
}

export function publicApi() {
  return process.env.NODE_ENV === 'production' ? '/api' : process.env.NEXT_PUBLIC_API_BASE_URL || '/api';
}

export function internalApi() {
  if (typeof window !== 'undefined') return publicApi();
  return (process.env.INTERNAL_API_URL || 'http://127.0.0.1:5000').replace(/\/$/, '');
}

// Server-side fetch needs an absolute URL. Leave unrelated requests unchanged.
export function requestUrl(url: string) {
  return typeof window === 'undefined' && /^\/api(?:\/|\?|$)/.test(url)
    ? internalApi() + url.slice(4) : url;
}
