import Fetch from '@root/utils/Fetch';
import type Result from '@root/app/types/Result';
import CONFIG from '@root/config';

export type Values = Record<string, string | number | boolean>;
type Revision = {value: Values; revision: string};
export type Snapshot = Revision & {currency: string};
export type NotificationSnapshot = Revision & {hasSecret: boolean};
type Choice = {id: number; name: string};
export type Choices = {countries: Choice[]; labels: Choice[]};

export default class BusinessSettingsService {
  constructor(private jwt: string) {}
  get<T>(path: string) {
    return Fetch.Get<Result<T>>(CONFIG.API_BASEPATH + '/Setting/' + path,
      {...Fetch.SetDefaultHeader(this.jwt), cache: 'no-store'});
  }
  verify(path: string, draft: NotificationSnapshot, locale: string, recipient?: string) {
    // Recipients belong only to this request and never to the saved configuration.
    return Fetch.Post<Result<string>>(CONFIG.API_BASEPATH + '/Setting/' + path + '/Verify',
      {revision: draft.revision, value: draft.value, recipient},
      Fetch.SetDefaultHeader(this.jwt, 'application/json', locale));
  }
  save<T extends Revision>(path: string, snapshot: T, reset: boolean, clearSecret = false, confirmCurrency?:string) {
    return Fetch.Post<Result<T>>(CONFIG.API_BASEPATH + '/Setting/' + path + (reset ? '/Reset' : ''),
      {revision: snapshot.revision, value: reset ? null : snapshot.value, clearSecret, confirmCurrency}, Fetch.SetDefaultHeader(this.jwt));
  }
}
