import {render,screen,within} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {NextIntlClientProvider} from 'next-intl';
import {expect,it,vi} from 'vitest';
import PaymentSettings from '@dashboard/(settings)/_components/PaymentSettings';
import messages from '../public/locales/en/translation.json';

const api = vi.hoisted(()=>({get:vi.fn(),save:vi.fn(),reset:vi.fn()}));
vi.mock('next-auth/react',()=>({useSession:()=>({data:{accessToken:'test'}})}));
vi.mock('@dashboard/(settings)/_service/PaymentSettingsService',()=>({
  default:class {get=api.get;save=api.save;reset=api.reset;}
}));

const settings = {
  revision:'one',currency:'USD',onlineEnabled:true,provider:null,activeProvider:null,
  providers:[
    {name:'PayPal',configured:true,compatible:true,currencies:['USD','EUR']},
    {name:'Zarinpal',configured:true,compatible:false,currencies:['IRT']}
  ]
};
function show() {
  render(<NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
    <PaymentSettings/>
  </NextIntlClientProvider>);
}

it('keeps selection separate from activation and resets the latest revision',async()=>{
  const user=userEvent.setup();
  api.get.mockResolvedValue({succeeded:true,data:settings});
  const active={...settings,revision:'two',provider:'PayPal',activeProvider:'PayPal'};
  api.save.mockResolvedValue({succeeded:true,data:active});
  api.reset.mockResolvedValue({succeeded:true,data:settings});
  show();
  expect(await screen.findByRole('radio',{name:'Zarinpal'})).toBeDisabled();
  await user.click(screen.getByRole('radio',{name:'PayPal'}));
  expect(screen.getByText('Online payments inactive')).toBeInTheDocument();
  await user.click(screen.getByRole('button',{name:'Save settings'}));
  expect(api.save).toHaveBeenCalledWith(settings,'PayPal');
  expect(await screen.findByText('Active · PayPal')).toBeInTheDocument();
  await user.click(screen.getByRole('button',{name:'Restore defaults'}));
  await user.click(within(await screen.findByRole('dialog')).getByRole('button',{name:'Restore defaults'}));
  expect(api.reset).toHaveBeenCalledWith(active);
});

it('allows an unavailable selection to be explicitly switched off',async()=>{
  const user=userEvent.setup();
  const unavailable={...settings,provider:'PayPal',providers:[{...settings.providers[0],configured:false}]};
  api.get.mockResolvedValue({succeeded:true,data:unavailable});
  api.save.mockResolvedValue({succeeded:true,data:settings});
  show();
  expect(await screen.findByRole('radio',{name:'PayPal'})).toBeDisabled();
  await user.click(screen.getByRole('radio',{name:'Turn off online payments'}));
  await user.click(screen.getByRole('button',{name:'Save settings'}));
  expect(api.save).toHaveBeenLastCalledWith(unavailable,null);
});
