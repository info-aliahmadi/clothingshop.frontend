import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {NextIntlClientProvider} from 'next-intl';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {expect, it, vi} from 'vitest';
import BusinessSettings from '@dashboard/(settings)/_components/BusinessSettings';
import messages from '../public/locales/en/translation.json';

const api = vi.hoisted(() => ({get: vi.fn(), save: vi.fn()}));
vi.mock('next-auth/react', () => ({useSession: () => ({data: {accessToken: 'test'}})}));
vi.mock('@dashboard/(settings)/_service/BusinessSettingsService', () => ({
  default: class { get = api.get; save = api.save; },
}));

it('saves only the edited order policy and preserves the wrapping draft', async () => {
  const user = userEvent.setup();
  const values:Record<string,object> = {
    'Order/Expiry': {unpaidOrderExpiryMinutes:30},
    'Order/Wrapping': {enabled:true,amount:5,currency:'USD'},
    'Order/Reminders': {enabled:true,delayHours:1,maximumReminders:3,reminderIntervalHours:24}
  };
  api.get.mockImplementation(async path=>({succeeded:true,data:{revision:path,currency:'USD',value:values[path]}}));
  api.save.mockImplementation(async (_,data)=>({succeeded:true,data}));
  render(<NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
    <QueryClientProvider client={new QueryClient()}><BusinessSettings group="Order" /></QueryClientProvider>
  </NextIntlClientProvider>);
  const expiry = await screen.findByDisplayValue('30');
  await user.clear(expiry);
  await user.type(expiry,'45');
  await user.type(screen.getByDisplayValue('5'),'0');
  await user.click(screen.getAllByRole('button',{name:'Save settings'})[0]);
  expect(await screen.findByText('Settings saved')).toBeInTheDocument();
  expect(api.save).toHaveBeenCalledExactlyOnceWith('Order/Expiry',
    {revision:'Order/Expiry',currency:'USD',value:{unpaidOrderExpiryMinutes:45}},false);
  expect(screen.getByDisplayValue('50')).toBeInTheDocument();
});
