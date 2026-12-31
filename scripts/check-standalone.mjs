import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {once} from 'node:events';
import {readdirSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';

// Smoke-test a single artifact twice without a database or external DNS.
const output = '.next/standalone';
assert(!readdirSync(output).some(name => /^\.env(?:\.|$)/.test(name)), 'Unexpected environment file');
for (const [shop, port] of [['one', '3511'], ['two', '3512']]) {
  const origin = 'https://' + shop + '.example.org';
  const local = 'http://127.0.0.1:' + port;
  const key = randomUUID();
  const child = spawn(process.execPath, [output + '/server.js'], {
    stdio: 'inherit',
    env: {
      ...process.env, HOSTNAME: '127.0.0.1', PORT: port, NODE_ENV: 'production',
      HYDRA_PUBLIC_ORIGIN: origin, HYDRA_VAPID_PUBLIC_KEY: key,
      NEXTAUTH_URL: origin + '/internal/auth', NEXTAUTH_SECRET: randomUUID(),
      INTERNAL_API_URL: 'http://127.0.0.1:5000',
    },
  });
  const exited = once(child, 'exit');
  try {
    const signal = AbortSignal.timeout(20000);
    while (true) {
      assert.equal(child.exitCode, null, 'Standalone server exited early');
      try {
        const response = await fetch(local + '/internal/ready', {
          signal, headers: {'X-Hydra-Origin': origin, 'X-Hydra-Push-Key': key},
        });
        assert.equal(response.status, 204);
        break;
      } catch (error) {
        if (error.cause?.code !== 'ECONNREFUSED') throw error;
        await delay(150, undefined, {signal});
      }
    }
    const robots = await (await fetch(local + '/robots.txt', {signal})).text();
    assert(robots.includes('Sitemap: ' + origin + '/sitemap.xml'));
    console.log('Verified ' + origin);
  } finally {
    child.kill();
    await exited;
  }
}
