import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import {GlobalSearchResponse} from '@dashboard/_types/GlobalSearch';

export default class GlobalSearchService {
  config?: RequestInit;

  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  search = async (
    q: string,
    takePerType = 5,
  ): Promise<Result<GlobalSearchResponse>> => {
    const params = new URLSearchParams({
      q,
      takePerType: takePerType.toString(),
    });
    return Fetch.Get<Result<GlobalSearchResponse>>(
      `${CONFIG.API_BASEPATH}/Search/Global?${params.toString()}`,
      this.config,
    );
  };
}
