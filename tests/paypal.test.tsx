import {render, waitFor} from '@testing-library/react';
import {beforeEach, expect, it, vi} from 'vitest';
import PaypalCallbackPage from '@(home)/payment/paypal/callback/page';

// Exercise the return page independently of real PayPal sessions and network requests.
const mocks = vi.hoisted(() => ({
  replace: vi.fn(), confirm: vi.fn(), clear: vi.fn(), reset: vi.fn(),
  params: new URLSearchParams(),
}));
vi.mock('next/navigation', () => ({
  useSearchParams: () => mocks.params,
  useRouter: () => ({replace: mocks.replace}),
}));
vi.mock('next-auth/react', () => ({
  useSession: () => ({status: 'authenticated', data: {user: {accessToken: 'test'}}}),
}));
vi.mock('next-intl', () => ({useTranslations: () => (key: string) => key}));
vi.mock('@(home)/_hooks/use-cart-queries', () => ({useClearCart: () => ({mutate: mocks.clear})}));
vi.mock('@(home)/_lib/store', () => ({
  useCheckoutPersistStore: (select: (state: object) => unknown) => select({clearCheckoutPersist: mocks.reset}),
}));
vi.mock('@(home)/_services/MyOrderService', () => ({
  default: class { confirmOrder = mocks.confirm; },
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.params = new URLSearchParams('token=ORDER123');
});

it('cancellation never requests a capture or clears the cart', () => {
  mocks.params.set('cancelled', '1');
  render(<PaypalCallbackPage />);
  expect(mocks.confirm).not.toHaveBeenCalled();
  expect(mocks.clear).not.toHaveBeenCalled();
  expect(mocks.replace).toHaveBeenCalledWith('/checkout?paymentResult=failed');
});

it('clears the cart only after confirmation and handles a repeated render once', async () => {
  mocks.confirm.mockResolvedValue({succeeded: true, data: {paymentTrackingCode: 'ABC', orderId: 42}});
  const page = render(<PaypalCallbackPage />);
  page.rerender(<PaypalCallbackPage />);
  await waitFor(() => expect(mocks.clear).toHaveBeenCalledTimes(1));
  expect(mocks.confirm).toHaveBeenCalledExactlyOnceWith({authority: 'ORDER123', status: 'OK'});
  expect(mocks.replace).toHaveBeenCalledWith('/checkout?paymentResult=success&tracking=ABC&orderId=42');
});

it('keeps the cart for a failed or uncertain payment', async () => {
  mocks.confirm.mockResolvedValue({succeeded: false});
  render(<PaypalCallbackPage />);
  await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith('/checkout?paymentResult=failed'));
  expect(mocks.reset).not.toHaveBeenCalled();
  expect(mocks.clear).not.toHaveBeenCalled();
});
