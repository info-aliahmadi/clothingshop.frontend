import {afterEach,expect,it,vi} from 'vitest';
import {render,screen} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {NextIntlClientProvider} from 'next-intl';
import ShopSettingsProvider,{useShopSettings,refreshShopSettings} from '@root/app/ShopSettingsProvider';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import CurrencyReview from '@dashboard/(settings)/_components/CurrencyReview';
import messages from '../public/locales/en/translation.json';

const get = vi.hoisted(()=>vi.fn());
vi.mock('@dashboard/(settings)/_service/BusinessSettingsService',()=>({default:class {get=get;}}));
afterEach(()=>vi.unstubAllGlobals());

function Prices(){
  const {currencyType}=useShopSettings();
  return <><span>{CurrencyViewer(9.25,currencyType)}</span>
    <span>{CurrencyViewer(500,CurrencyTypes.Toman)}</span>
    <button onClick={refreshShopSettings}>Refresh</button></>;
}

it('refreshes default units without relabeling historical prices', async()=>{
  const user=userEvent.setup();
  const response=(currencyType:CurrencyTypes)=>({ok:true,json:async()=>({succeeded:true,data:{currencyType}})});
  vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(response(CurrencyTypes.Dollar))
    .mockResolvedValue(response(CurrencyTypes.Euro)));
  render(<ShopSettingsProvider><Prices/></ShopSettingsProvider>);
  expect(await screen.findByText('$9.25')).toBeInTheDocument();
  await user.click(screen.getByText('Refresh'));
  expect(await screen.findByText(/€/)).toBeInTheDocument();
  expect(screen.getByText(/تومان/)).toBeInTheDocument();
});

it('previews affected records and requires confirmation for the proposed currency',async()=>{
  const confirm=vi.fn();
  const user=userEvent.setup();
  get.mockResolvedValue({succeeded:true,data:{target:'USD',products:5,wallets:3,cards:2,shipping:true,wrapping:true}});
  render(<NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
    <CurrencyReview current="IRT" target="USD" reset={false} jwt="test" close={vi.fn()} confirm={confirm}/>
  </NextIntlClientProvider>);
  expect(await screen.findByText(/5 products, 3 wallets/)).toBeInTheDocument();
  expect(get).toHaveBeenCalledWith('General/CurrencyImpact?currency=USD');
  expect(confirm).not.toHaveBeenCalled();
  await user.click(screen.getByText('Confirm and save'));
  expect(confirm).toHaveBeenCalledWith('USD');
});

it('blocks confirmation when the reset preview fails',async()=>{
  get.mockRejectedValue(new Error());
  render(<NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
    <CurrencyReview current="USD" target="USD" reset jwt="test" close={vi.fn()} confirm={vi.fn()}/>
  </NextIntlClientProvider>);
  expect(await screen.findByText(/Could not review/)).toBeInTheDocument();
  expect(screen.getByText('Confirm and save')).toBeDisabled();
});
