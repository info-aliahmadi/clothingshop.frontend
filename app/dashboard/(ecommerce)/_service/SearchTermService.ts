import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import GridDataBound from '@root/app/types/GridDataBound';
import CONFIG from '@root/config';
import SearchTermModel from '../_types/Common/SearchTermModel';

export default class SearchTermService {
  config?: RequestInit;
  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getSearchTermList = async (searchParams: GridDataBound): Promise<Result<SearchTermModel[]>> => {
    return Fetch.Post<Result<SearchTermModel[]>>(
      CONFIG.API_BASEPATH + '/Common/GetSearchTermList',
      searchParams,
      this.config
    );
  };

  getZeroResultSearchTerms = async (searchParams: GridDataBound): Promise<Result<SearchTermModel[]>> => {
    return Fetch.Post<Result<SearchTermModel[]>>(
      CONFIG.API_BASEPATH + '/Common/GetZeroResultSearchTerms',
      searchParams,
      this.config
    );
  };

  getSearchTermById = async (searchTermId: number): Promise<Result<SearchTermModel>> => {
    const params = new URLSearchParams({ searchTermId: searchTermId.toString() });
    return Fetch.Get<Result<SearchTermModel>>(
      CONFIG.API_BASEPATH + `/Common/GetSearchTermById?${params.toString()}`,
      this.config
    );
  };

  addSearchTerm = async (searchTerm: SearchTermModel): Promise<Result<SearchTermModel>> => {
    return Fetch.Post<Result<SearchTermModel>>(
      CONFIG.API_BASEPATH + '/Common/AddSearchTerm',
      searchTerm,
      this.config
    );
  };

  updateSearchTerm = async (searchTerm: SearchTermModel): Promise<Result<SearchTermModel>> => {
    return Fetch.Post<Result<SearchTermModel>>(
      CONFIG.API_BASEPATH + '/Common/UpdateSearchTerm',
      searchTerm,
      this.config
    );
  };

  deleteSearchTerm = async (searchTermId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({ searchTermId: searchTermId.toString() });
    return Fetch.Get<Result<null>>(
      CONFIG.API_BASEPATH + `/Common/DeleteSearchTerm?${params.toString()}`,
      this.config
    );
  };
}
