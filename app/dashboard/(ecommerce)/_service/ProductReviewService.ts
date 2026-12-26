import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import GridDataBound from '@root/app/types/GridDataBound';
import CONFIG from '@root/config';
import ProductReviewModel from '../_types/Product/ProductReviewModel';

export default class ProductReviewService {
  config?: RequestInit;
  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getProductReviewList = async (
    searchParams: GridDataBound,
  ): Promise<Result<PaginatedList<ProductReviewModel>>> => {
    return Fetch.Post<Result<PaginatedList<ProductReviewModel>>>(
      CONFIG.API_BASEPATH + '/Product/GetProductReviewList',
      searchParams,
      this.config,
    );
  };

  getProductReviewById = async (
    productReviewId: number,
  ): Promise<Result<ProductReviewModel>> => {
    const params = new URLSearchParams({
      productReviewId: productReviewId.toString(),
    });
    return Fetch.Get<Result<ProductReviewModel>>(
      `${CONFIG.API_BASEPATH}/Product/GetProductReviewById?${params.toString()}`,
      this.config,
    );
  };

  updateProductReview = async (
    review: ProductReviewModel,
  ): Promise<Result<ProductReviewModel>> => {
    return Fetch.Post<Result<ProductReviewModel>>(
      CONFIG.API_BASEPATH + '/Product/UpdateProductReview',
      review,
      this.config,
    );
  };
}
