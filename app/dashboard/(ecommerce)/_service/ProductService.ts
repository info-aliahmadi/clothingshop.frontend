import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import GridDataBound from '@root/app/types/GridDataBound';
import CONFIG from '@root/config';
import ProductModel from '../_types/Product/ProductModel';
import FileUploadModel from '@root/app/dashboard/(filestorage)/_types/FileUploadModel';


export default class ProductService {
  config?: RequestInit;
  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getProductList = async (searchParams: GridDataBound): Promise<Result<PaginatedList<ProductModel>>> => {
    return Fetch.Post<Result<PaginatedList<ProductModel>>>(CONFIG.API_BASEPATH + '/Product/GetProductList', searchParams, this.config);
  };
  getProductTrashList = async (searchParams: GridDataBound): Promise<Result<PaginatedList<ProductModel>>> => {
    return Fetch.Post<Result<PaginatedList<ProductModel>>>(CONFIG.API_BASEPATH + '/Product/GetProductTrashList', searchParams, this.config);
  };

  getProductItemList = async (productId: number): Promise<Result<ProductModel[]>> => {
    const params = new URLSearchParams({ productId: productId.toString() });
    return Fetch.Get<Result<ProductModel[]>>(CONFIG.API_BASEPATH + `/Product/GetProductItemList?${params.toString()}`, this.config);
  };
  getAllProducts = async (): Promise<Result<ProductModel[]>> => {
    return Fetch.Get<Result<ProductModel[]>>(CONFIG.API_BASEPATH + `/Product/getAllProducts`, this.config);
  };
  getProductById = async (productId: number): Promise<Result<ProductModel>> => {
    const params = new URLSearchParams({ productId: productId.toString() });
    return Fetch.Get<Result<ProductModel>>(CONFIG.API_BASEPATH + `/Product/getProductById?${params.toString()}`, this.config);
  };
  getProductsByIds = async (productIds: number[]): Promise<Result<ProductModel[]>> => {
    const params = new URLSearchParams({ productIds: productIds.join(',') });
    return Fetch.Get<Result<ProductModel[]>>(CONFIG.API_BASEPATH + `/Product/getProductsByIds?${params.toString()}`, this.config);
  };
  getProductsByInput = async (input: string): Promise<Result<ProductModel[]>> => {
    const params = new URLSearchParams({ input: input.toString() });
    return Fetch.Get<Result<ProductModel[]>>(CONFIG.API_BASEPATH + `/Product/getProductsByInput?${params.toString()}`, this.config);
  };
  addProduct = async (product: ProductModel): Promise<Result<ProductModel>> => {
    return Fetch.Post<Result<ProductModel>>(CONFIG.API_BASEPATH + '/Product/addProduct', product, this.config);
  };
  updateProduct = async (product: ProductModel): Promise<Result<ProductModel>> => {
    return Fetch.Post<Result<ProductModel>>(CONFIG.API_BASEPATH + '/Product/updateProduct', product, this.config);
  };
  extractProductFromUrl = async (request: {
    url: string;
    targetLanguage?: string;
    maxImages?: number;
    autoDownloadImages?: boolean;
    onlyContentAndSeo?: boolean;
  }): Promise<Result<{
    product: ProductModel;
    sourceUrl: string;
    extractedBrand?: string;
    extractedPrice?: number;
    imageDownloadStatus?: string;
    warnings?: string[];
    rawExtractedDescription?: string;
  }>> => {
    return Fetch.Post(CONFIG.API_BASEPATH + '/Ai/ExtractProductFromUrl', request, this.config);
  };
  generateProductSeo = async (request: {
    name: string;
    shortDescription?: string;
    fullDescription?: string;
    brand?: string;
    categoryNames?: string[];
    targetLanguage?: string;
  }): Promise<Result<{
    metaTitle: string;
    metaDescription: string;
    metaKeywords: string;
    suggestions?: string[];
  }>> => {
    return Fetch.Post(CONFIG.API_BASEPATH + '/Ai/GenerateProductSeo', request, this.config);
  };
  formatProductDescription = async (request: {
    content: string;
    productName?: string;
    shortDescription?: string;
    brand?: string;
    categoryNames?: string[];
    targetLanguage?: string;
  }): Promise<Result<{
    formattedDescription: string;
    shortDescription?: string;
  }>> => {
    return Fetch.Post(CONFIG.API_BASEPATH + '/Ai/FormatProductDescription', request, this.config);
  };
  generateProductImages = async (request: {
    referenceImagesBase64?: string[];
    existingImageIds?: number[];
    stylePreset: 'studio' | 'lifestyle' | 'custom';
    customPrompt?: string;
    outputCount: number;
    aspectRatio: '1:1' | '4:5' | '4:3';
    productName?: string;
    shortDescription?: string;
    categoryNames?: string[];
  }): Promise<Result<{
    images: Array<{
      file: FileUploadModel;
      suggestedRole: 'cover' | 'gallery' | string;
      styleUsed: string;
    }>;
    warnings?: string[];
    providerUsed?: string;
  }>> => {
    return Fetch.Post(CONFIG.API_BASEPATH + '/Ai/GenerateProductImages', request, this.config);
  };
  deleteProduct = async (productId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({ productId: productId.toString() });
    return Fetch.Get<Result<null>>(CONFIG.API_BASEPATH + `/Product/deleteProduct?${params.toString()}`, this.config);
  };
  restoreProduct = async (productId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({ productId: productId.toString() });
    return Fetch.Get<Result<null>>(CONFIG.API_BASEPATH + `/Product/restoreProduct?${params.toString()}`, this.config);
  };
  removeProduct = async (productId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({ productId: productId.toString() });
    return Fetch.Get<Result<null>>(CONFIG.API_BASEPATH + `/Product/removeProduct?${params.toString()}`, this.config);
  };
}
