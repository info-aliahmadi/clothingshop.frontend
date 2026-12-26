import {afterAll, afterEach, beforeAll, beforeEach, expect, it, vi} from 'vitest';
import {renderHook} from '@testing-library/react';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {http, HttpResponse} from 'msw';
import {setupServer} from 'msw/node';
import {useCartMerge} from '@(home)/_hooks/use-cart-merge';
import {useCartStore} from '@(home)/_lib/store';
import {item, resetCart} from './cart';

const server = setupServer();
const api = 'https://api.test/Order/';
const requests: string[] = [];
beforeAll(() => {
  server.events.on('request:start', ({request}) => requests.push(new URL(request.url).pathname));
  server.listen({onUnhandledRequest: 'error'});
});
beforeEach(resetCart);
afterEach(() => {
  server.resetHandlers();
  requests.length = 0;
});
afterAll(() => server.close());

async function login() {
  const client = new QueryClient({defaultOptions: {queries: {gcTime: Infinity}}});
  client.setQueryData(['serverCart'], []);
  const {result} = renderHook(useCartMerge, {
    wrapper: ({children}) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });
  await result.current.mergeLocalCartWithServer('test-token');
  return client.getQueryState(['serverCart'])?.isInvalidated;
}

it('loads the account cart without clearing it when the guest cart is empty', async () => {
  let authorization: string | null = null;
  server.use(http.get(api + 'GetMyCartItems', ({request}) => {
    authorization = request.headers.get('authorization');
    return HttpResponse.json({succeeded: true, data: [item(7, 2)]});
  }));
  expect(await login()).toBe(true);
  expect(authorization).toBe('Bearer test-token');
  expect(requests).toEqual(['/Order/GetMyCartItems']);
  expect(useCartStore.getState().items).toEqual([item(7, 2)]);
});

it('clears the account cart before uploading each guest variant and quantity', async () => {
  useCartStore.getState().setItems([item(2, 2), item(3)]);
  const uploads: unknown[] = [];
  server.use(
    http.post(api + 'ClearCart', () => HttpResponse.json({succeeded: true})),
    http.post(api + 'AddToCart', async ({request}) => {
      uploads.push(await request.json());
      return HttpResponse.json({succeeded: true});
    }),
  );
  expect(await login()).toBe(true);
  expect(requests).toEqual(['/Order/ClearCart', '/Order/AddToCart', '/Order/AddToCart']);
  expect(uploads).toEqual([{variantId: 2, quantity: 2}, {variantId: 3, quantity: 1}]);
});

it('preserves guest items and stops uploads if clearing fails', async () => {
  useCartStore.getState().setItems([item()]);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  server.use(http.post(api + 'ClearCart', () => HttpResponse.json({succeeded: false, message: 'Rejected'})));
  expect(await login()).toBe(false);
  expect(requests).toEqual(['/Order/ClearCart']);
  expect(useCartStore.getState().items).toEqual([item()]);
});
