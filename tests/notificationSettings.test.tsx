import {render, screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {NextIntlClientProvider} from 'next-intl';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {expect, it, vi} from 'vitest';
import NotificationSettings from '@dashboard/(settings)/_components/NotificationSettings';
import messages from '../public/locales/en/translation.json';

const api = vi.hoisted(() => ({get: vi.fn(), save: vi.fn(), verify: vi.fn()}));
vi.mock('next-auth/react', () => ({useSession: () => ({data: {accessToken: 'test'}})}));
vi.mock('@dashboard/(settings)/_service/BusinessSettingsService', () => ({
  default: class { get = api.get; save = api.save; verify = api.verify; },
}));

it('requires replacement credentials for a new server and drops them after saving', async () => {
  const user = userEvent.setup();
  const mail = {server:'smtp.example.org',port:587,username:'test',security:'StartTls',isEnabled:true};
  api.get.mockImplementation(async path=>({succeeded:true,data:{revision:path,hasSecret:true,
    value:path.endsWith('Sms')?{isEnabled:false,accountSid:'AC123',fromNumber:'+1234'}:
      path.endsWith('Imap')?{...mail,server:'imap.example.org'}:mail}}));
  api.save.mockResolvedValue({succeeded:true,data:{revision:'new',hasSecret:true,value:mail}});
  render(<NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
    <QueryClientProvider client={new QueryClient()}><NotificationSettings /></QueryClientProvider>
  </NextIntlClientProvider>);
  await user.type(await screen.findByDisplayValue('smtp.example.org'),'b');
  const save = screen.getAllByRole('button',{name:'Save settings'})[0];
  expect(save).toBeDisabled();
  const password = screen.getAllByLabelText(/^Password/)[0];
  await user.type(password,'replacement');
  await user.click(save);
  expect(api.save).toHaveBeenCalledWith('Notifications/Smtp',expect.objectContaining({
    value:{...mail,server:'smtp.example.orgb',password:'replacement'}
  }),false,false);
  expect(await screen.findByText('Settings saved')).toBeInTheDocument();
  expect(password).toHaveValue('');
  await user.click(screen.getByLabelText('Remove the saved credential when saving'));
  await user.click(screen.getAllByRole('button',{name:'Save settings'})[2]);
  expect(api.save).toHaveBeenLastCalledWith('Notifications/Sms',expect.anything(),false,true);
});

it('checks drafts without sending or saving and confirms actual sends', async () => {
  const user = userEvent.setup();
  const confirm = vi.spyOn(window,'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
  const value = {server:'mail.example.org',port:587,username:'user@example.org',security:'StartTls',isEnabled:true};
  api.get.mockImplementation(async path=>({succeeded:true,data:{revision:path,hasSecret:true,
    value:path.endsWith('Sms')?{isEnabled:false,accountSid:'AC123',fromNumber:'+1234'}:value}}));
  api.verify.mockResolvedValue({succeeded:true,message:'Connection verified'});
  api.save.mockClear();
  render(<NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
    <NotificationSettings />
  </NextIntlClientProvider>);
  await user.type(await screen.findByLabelText('Test email address'),'to@example.org');
  await user.type(screen.getAllByLabelText(/^Password/)[0],'draft');
  await user.click(screen.getAllByRole('button',{name:'Test connection'})[0]);
  expect(api.verify).toHaveBeenCalledWith('Notifications/Smtp',expect.objectContaining({
    value:{...value,password:'draft'}
  }),'en',undefined);
  const send = screen.getByRole('button',{name:'Send test email'});
  await user.click(send);
  expect(api.verify).toHaveBeenCalledTimes(1);
  await user.click(send);
  expect(api.verify).toHaveBeenLastCalledWith('Notifications/Smtp',expect.anything(),'en','to@example.org');
  expect(api.save).not.toHaveBeenCalled();
  confirm.mockRestore();
});
