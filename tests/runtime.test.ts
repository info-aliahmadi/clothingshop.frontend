import {afterEach, expect, it, vi} from 'vitest';
import {internalApi, publicApi, publicOrigin, requestUrl} from '../utils/runtime';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('uses each installation without a module reload or a browser-specific build', () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubGlobal('window', undefined);
  for (const shop of ['one', 'two']) {
    const origin = 'https://' + shop + '.example.org';
    vi.stubEnv('NEXTAUTH_URL', origin + '/internal/auth');
    vi.stubEnv('INTERNAL_API_URL', 'http://' + shop + ':5000/');
    expect(publicOrigin()).toBe(origin);
    expect(publicApi()).toBe('/api');
    expect(requestUrl('/api/items?q=1')).toBe('http://' + shop + ':5000/items?q=1');
    expect(requestUrl('/apiary')).toBe('/apiary');
    expect(requestUrl('https://other.example/api')).toBe('https://other.example/api');
  }
});

it('keeps internal addresses out of browser requests', () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubGlobal('window', {location: {origin: 'https://shop.example.org'}});
  expect(publicOrigin()).toBe('https://shop.example.org');
  expect(internalApi()).toBe('/api');
  expect(requestUrl('/api/items')).toBe('/api/items');
});
