import {existsSync, readdirSync} from 'node:fs';
import {join} from 'node:path';
import {expect, it} from 'vitest';
import CONFIG from '@root/config';
import {NextRequest} from 'next/server';
import {POST as sendOtp} from '@internal/auth/send-otp/route';
import {POST as verifyOtp} from '@internal/auth/verify-otp/route';
import {POST as forgotPassword} from '@internal/auth/forgotPassword/route';

it('reserves the public /api prefix for Hydra.Web', () => {
  const routes = readdirSync('app', {recursive: true, encoding: 'utf8'})
    .map(path => path.replaceAll('\\', '/').replace(/\([^)]+\)\//g, ''));
  expect(routes.filter(path => /^api\/.*(?:route|page)\.[jt]sx?$/.test(path))).toEqual([]);
});

it('keeps all authentication routes under the shared NextAuth base path', () => {
  expect(CONFIG.AUTH_BASE_PATH).toBe('/internal/auth');
  for (const name of ['[...nextauth]', 'register', 'send-otp', 'verify-otp', 'forgotPassword', 'resetPassword']) {
    const file = join('app', CONFIG.AUTH_BASE_PATH, name, 'route.ts');
    expect(existsSync(file), file).toBe(true);
  }
});

it.each([
  ['send-otp', sendOtp],
  ['verify-otp', verifyOtp],
  ['forgotPassword', forgotPassword],
] as const)('%s rejects an empty payload locally', async (name, handler) => {
  const request = new NextRequest('https://shop.test' + CONFIG.AUTH_BASE_PATH + '/' + name, {
    method: 'POST',
    body: '{}',
  });
  const response = await handler(request);
  expect(response.status).toBe(400);
  expect(await response.json()).toMatchObject({succeeded: false});
});
