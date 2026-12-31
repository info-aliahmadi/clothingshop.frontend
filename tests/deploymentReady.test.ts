import {afterEach,expect,it,vi} from 'vitest';
import {GET} from '../app/internal/ready/route';

afterEach(()=>vi.unstubAllEnvs());

it('only confirms the matching storefront configuration and never returns secrets',async()=>{
  const origin='https://example.org';
  vi.stubEnv('HYDRA_PUBLIC_ORIGIN',origin);
  vi.stubEnv('HYDRA_VAPID_PUBLIC_KEY','test-key');
  vi.stubEnv('NEXTAUTH_URL',origin+'/internal/auth');
  vi.stubEnv('NEXTAUTH_SECRET','test-secret');
  const check=(key:string)=>GET(new Request(origin+'/internal/ready',{headers:{
    'X-Hydra-Origin':origin,'X-Hydra-Push-Key':key
  }}));
  expect((await check('wrong')).status).toBe(404);
  const ready=await check('test-key');
  expect(ready.status).toBe(204);
  expect(await ready.text()).toBe('');
  vi.stubEnv('NEXTAUTH_SECRET','');
  expect((await check('test-key')).status).toBe(404);
});
