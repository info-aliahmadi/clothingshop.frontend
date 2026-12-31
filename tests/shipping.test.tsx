import {render, screen, within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {NextIntlClientProvider} from 'next-intl';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {expect, it, vi} from 'vitest';
import ShippingSettings from '@dashboard/(settings)/_components/ShippingSettings';
import {shippingFee, collectShippingNow} from '@(home)/checkout/shipping';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import messages from '../public/locales/en/translation.json';

const api = vi.hoisted(() => ({get: vi.fn(), save: vi.fn(), reset: vi.fn()}));
vi.mock('next-auth/react', () => ({useSession: () => ({data: {accessToken: 'test'}})}));
vi.mock('@dashboard/(settings)/_service/ShippingSettingsService', () => ({
  default: class { get = api.get; save = api.save; reset = api.reset; },
}));

it('previews the shop currency and sends only active fields with the original revision', async () => {
  const user = userEvent.setup();
  const data = {currency: 'USD', policy: 'FixedRate', paymentMode: 'PayNow',
    cost: 5, freeShippingThreshold: 60, revision: 'v1', available: true};
  api.get.mockResolvedValue({succeeded: true, data});
  api.save.mockResolvedValue({succeeded: true, data: {...data, revision: 'v2', freeShippingThreshold: null}});
  render(<NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
    <QueryClientProvider client={new QueryClient()}><ShippingSettings /></QueryClientProvider>
  </NextIntlClientProvider>);
  expect(await screen.findByText('Shipping fee 5 USD')).toBeInTheDocument();
  await user.click(screen.getByText('Offer free shipping above a threshold'));
  await user.click(screen.getByRole('button', {name: 'Save settings'}));
  expect(api.save).toHaveBeenCalledWith({...data, freeShippingThreshold: null});
  expect(await screen.findByText('Shipping settings saved.')).toBeInTheDocument();

  // A reset must explicitly confirm the latest saved revision.
  api.reset.mockResolvedValue({succeeded:true, data});
  await user.click(screen.getByRole('button', {name:'Restore defaults'}));
  expect(api.reset).not.toHaveBeenCalled();
  await user.click(within(await screen.findByRole('dialog')).getByRole('button',{name:'Restore defaults'}));
  expect(api.reset).toHaveBeenCalledWith(expect.objectContaining({revision:'v2'}));
});

it('applies thresholds after discounts and honors collection rules', () => {
  const rate = {currency: CurrencyTypes.Dollar, shippingCost: 5.25, freeShippingThreshold: 20, shippingAvailable: true};
  expect(shippingFee(rate, 19.99)).toBe(5.25);
  expect(shippingFee(rate, 20)).toBe(0);
  expect(shippingFee({...rate, freeShippingThreshold: null}, 100)).toBe(5.25);
  expect(collectShippingNow('PayNow', false)).toBe(true);
  expect(collectShippingNow('PayOnDelivery', true)).toBe(false);
  expect(collectShippingNow('CustomerChoice', false)).toBe(false);
});
