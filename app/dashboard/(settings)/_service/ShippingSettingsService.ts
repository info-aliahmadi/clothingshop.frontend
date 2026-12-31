import Fetch from '@root/utils/Fetch';
import type Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import type {ShippingSettingsModel} from '../_types/ShippingSettingsModel';

const endpoint = CONFIG.API_BASEPATH + '/Order/ShippingSettings';

export default class ShippingSettingsService {
  constructor(private jwt: string) {}

  get() {
    return Fetch.Get<Result<ShippingSettingsModel>>(endpoint, {...Fetch.SetDefaultHeader(this.jwt), cache: 'no-store'});
  }

  reset({revision, currency}: ShippingSettingsModel) {
    return Fetch.Post<Result<ShippingSettingsModel>>(endpoint + '/Reset', {revision, currency}, Fetch.SetDefaultHeader(this.jwt));
  }

  save(settings: ShippingSettingsModel) {
    return Fetch.Post<Result<ShippingSettingsModel>>(endpoint, settings, Fetch.SetDefaultHeader(this.jwt));
  }
}
