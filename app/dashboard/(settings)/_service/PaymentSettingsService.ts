import Fetch from '@root/utils/Fetch';
import type Result from '@root/app/types/Result';
import CONFIG from '@root/config';

export type ProviderStatus = {
  name: string;
  configured: boolean;
  compatible: boolean;
  currencies: string[];
};

export type PaymentSettingsModel = {
  revision: string;
  currency: string;
  provider: string | null;
  activeProvider: string | null;
  onlineEnabled: boolean;
  providers: ProviderStatus[];
};

const endpoint = CONFIG.API_BASEPATH + '/Order/PaymentSettings';

export default class PaymentSettingsService {
  constructor(private jwt: string, private locale: string) {}

  private headers() {
    return Fetch.SetDefaultHeader(this.jwt, 'application/json', this.locale);
  }

  get() {
    return Fetch.Get<Result<PaymentSettingsModel>>(endpoint, {...this.headers(), cache:'no-store'});
  }

  // Only the selection can change. Readiness and currency compatibility are evaluated by the API.
  save({revision, currency}:PaymentSettingsModel, provider:string|null) {
    return Fetch.Post<Result<PaymentSettingsModel>>(endpoint, {revision, currency, provider}, this.headers());
  }

  reset({revision, currency}:PaymentSettingsModel) {
    return Fetch.Post<Result<PaymentSettingsModel>>(endpoint + '/Reset', {revision, currency}, this.headers());
  }
}
