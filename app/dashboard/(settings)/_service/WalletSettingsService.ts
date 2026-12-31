import Fetch from '@root/utils/Fetch';
import type Result from '@root/app/types/Result';
import CONFIG from '@root/config';

export type Limits = {
  enabled:boolean;
  minimumAmount:number|null;
  maximumAmount:number|null;
  presets:number[]|null;
};
export type Wallet = {
  currency:string;
  enabled:boolean;
  allowCheckout:boolean;
  allowPartialPayment:boolean;
  topUp:Limits;
  withdrawal:Limits;
};
export type GiftCard = Limits & {
  currency:string;
  allowPurchase:boolean;
  allowRedemption:boolean;
  allowEmailDelivery:boolean;
  expirationMonths:number;
};
type Snapshot<T> = {revision:string; value:T};
export type WalletSettingsModel = {
  currency:string;
  online:boolean;
  smtpAvailable:boolean;
  defaults:Limits & {precision:number};
  wallet:Snapshot<Wallet>;
  giftCard:Snapshot<GiftCard>;
};
export type Section = 'Wallet'|'GiftCard';

const endpoint = CONFIG.API_BASEPATH + '/Order/WalletSettings';

export default class WalletSettingsService {
  constructor(private jwt:string, private locale:string) {}
  private headers() {
    return Fetch.SetDefaultHeader(this.jwt,'application/json',this.locale);
  }
  get() {
    return Fetch.Get<Result<WalletSettingsModel>>(endpoint,{...this.headers(),cache:'no-store'});
  }
  update(section:Section, currency:string, revision:string, options?:Wallet|GiftCard) {
    return Fetch.Post<Result<unknown>>(endpoint + '/' + (options ? section : 'Reset'),
      {section,currency,revision,options},this.headers());
  }
}
