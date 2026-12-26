import type {AttributeTypeDefinition} from '@root/app/types/useAttributeTypes';
import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import ProductAttributeModel from '../_types/Product/ProductAttributeModel';


export default class ProductAttributeService {
  config?: RequestInit;
  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  saveType = (type: AttributeTypeDefinition) =>
    Fetch.Post<Result<AttributeTypeDefinition>>(CONFIG.API_BASEPATH + '/Product/SaveAttributeType', {...type, id: type.id < 0 ? null : type.id}, this.config);

  deleteType = (id: number) =>
    Fetch.Post<Result<null>>(CONFIG.API_BASEPATH + '/Product/DeleteAttributeType?id=' + id, {}, this.config);

  getProductAttributeList = async (): Promise<Result<ProductAttributeModel[]>> => {
    return Fetch.Get<Result<ProductAttributeModel[]>>(CONFIG.API_BASEPATH + `/Product/getProductAttributeList`, this.config);
  };

  getProductAttributeListForSelect = async (): Promise<Result<ProductAttributeModel[]>> => {
    return Fetch.Get<Result<ProductAttributeModel[]>>(CONFIG.API_BASEPATH + `/Product/getProductAttributesForSelect`, this.config);
  };

  getAllProductAttributes = async (): Promise<Result<ProductAttributeModel[]>> => {
    return Fetch.Get<Result<ProductAttributeModel[]>>(CONFIG.API_BASEPATH + `/Product/getAllProductAttributes`, this.config);
  };
  getProductAttributeById = async (productAttributeId : number): Promise<Result<ProductAttributeModel>> => {
    const params = new URLSearchParams({ productAttributeId: productAttributeId.toString() });
    return Fetch.Get<Result<ProductAttributeModel>>(CONFIG.API_BASEPATH + `/Product/getProductAttributeById?${params.toString()}`, this.config);
  };
  addProductAttribute = async (productAttribute: ProductAttributeModel): Promise<Result<ProductAttributeModel>> => {
    return Fetch.Post<Result<ProductAttributeModel>>(CONFIG.API_BASEPATH + '/Product/addProductAttribute', productAttribute, this.config);
  };
  updateProductAttribute = async (productAttribute: ProductAttributeModel): Promise<Result<ProductAttributeModel>> => {
    return Fetch.Post<Result<ProductAttributeModel>>(CONFIG.API_BASEPATH + '/Product/updateProductAttribute', productAttribute, this.config);

  };
  deleteProductAttribute = async (productAttributeId : number): Promise<Result<null>> => {
    const params = new URLSearchParams({ productAttributeId: productAttributeId.toString() });
    return Fetch.Get<Result<null>>(CONFIG.API_BASEPATH + `/Product/deleteProductAttribute?${params.toString()}`, this.config);
  };
}
