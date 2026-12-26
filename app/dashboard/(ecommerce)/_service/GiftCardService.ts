import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import GridDataBound from '@root/app/types/GridDataBound';
import CONFIG from '@root/config';
import AdminGiftCardModel from '../_types/GiftCard/AdminGiftCardModel';

export default class GiftCardService {
  config?: RequestInit;
  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getAdminList = async (searchParams: GridDataBound): Promise<Result<PaginatedList<AdminGiftCardModel>>> => {
    return Fetch.Post<Result<PaginatedList<AdminGiftCardModel>>>(
      CONFIG.API_BASEPATH + '/GiftCard/GetAdminList',
      searchParams,
      this.config
    );
  };

  getAdminById = async (giftCardId: number): Promise<Result<AdminGiftCardModel>> => {
    const params = new URLSearchParams({giftCardId: giftCardId.toString()});
    return Fetch.Get<Result<AdminGiftCardModel>>(
      CONFIG.API_BASEPATH + `/GiftCard/GetAdminById?${params.toString()}`,
      this.config
    );
  };

  disableByAdmin = async (giftCardId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({giftCardId: giftCardId.toString()});
    return Fetch.Post<Result<null>>(
      CONFIG.API_BASEPATH + `/GiftCard/DisableByAdmin?${params.toString()}`,
      undefined,
      this.config
    );
  };

  enableByAdmin = async (giftCardId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({giftCardId: giftCardId.toString()});
    return Fetch.Post<Result<null>>(
      CONFIG.API_BASEPATH + `/GiftCard/EnableByAdmin?${params.toString()}`,
      undefined,
      this.config
    );
  };
}
