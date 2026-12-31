import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {NextIntlClientProvider} from 'next-intl';
import {expect,it,vi} from 'vitest';
import WalletSettings from '@dashboard/(settings)/_components/WalletSettings';
import messages from '../public/locales/en/translation.json';

const api = vi.hoisted(()=>({get:vi.fn(),update:vi.fn()}));
vi.mock('next-auth/react',()=>({useSession:()=>({data:{accessToken:'test'}})}));
vi.mock('@dashboard/(settings)/_service/WalletSettingsService',()=>({
  default:class {get=api.get;update=api.update;}
}));


it('reviews old limits without carrying amounts into a different currency', async()=>{
  const user=userEvent.setup();
  const old={enabled:true,minimumAmount:50000,maximumAmount:100000,presets:[]};
  api.get.mockResolvedValue({succeeded:true,data:{
    currency:'USD', online:true,smtpAvailable:false,
    defaults:{minimumAmount:0.01,maximumAmount:1000,precision:2,presets:[5,10]},
    wallet:{revision:'w',value:{currency:'IRT',enabled:true,allowCheckout:true,allowPartialPayment:true,topUp:old,withdrawal:old}},
    giftCard:{revision:'c',value:{...old,currency:'IRT',expirationMonths:0}}
  }});
  api.update.mockResolvedValue({succeeded:true});
  render(<NextIntlClientProvider locale="en" messages={messages} timeZone="UTC"><WalletSettings/></NextIntlClientProvider>);
  expect(await screen.findByText(/These limits are in تومان/)).toBeInTheDocument();
  await user.click(await screen.findByText('Review limits'));
  expect(screen.getAllByLabelText(/Minimum amount/)[0]).toHaveValue('0.01');
  await user.type(screen.getAllByLabelText(/Suggested amounts/)[0],'۱۵{Enter}');
  expect(screen.getByText('15 USD')).toBeInTheDocument();
  await user.click(screen.getByRole('button',{name:messages.pages.businessSettings.save}));
  expect(api.update).toHaveBeenCalledWith('Wallet','USD','w',expect.objectContaining({
    currency:'USD',topUp:expect.objectContaining({minimumAmount:null,presets:[5,10,15]})
  }));
});

it('saves only the gift card revision and translates no expiry into zero months',async()=>{
  const user=userEvent.setup();
  const amounts={enabled:true,minimumAmount:5,maximumAmount:100,presets:[10]};
  api.get.mockResolvedValue({succeeded:true,data:{
    currency:'USD',online:true,smtpAvailable:false,defaults:{...amounts,precision:2},
    wallet:{revision:'w',value:{currency:'USD',enabled:true,allowCheckout:true,allowPartialPayment:true,topUp:amounts,withdrawal:amounts}},
    giftCard:{revision:'c',value:{...amounts,currency:'USD',allowRedemption:true,allowPurchase:true,allowEmailDelivery:true,expirationMonths:24}}
  }});
  api.update.mockResolvedValue({succeeded:true});
  render(<NextIntlClientProvider locale="en" messages={messages} timeZone="UTC"><WalletSettings/></NextIntlClientProvider>);
  await user.click(await screen.findByRole('tab',{name:'Gift cards'}));
  expect(screen.getByText(messages.pages.walletSettings.smtp)).toHaveAttribute('href','/dashboard/notification-settings');
  await user.click(screen.getByLabelText('Never expire'));
  await user.click(screen.getByRole('button',{name:messages.pages.businessSettings.save}));
  expect(api.update).toHaveBeenLastCalledWith('GiftCard','USD','c',expect.objectContaining({expirationMonths:0}));
});
