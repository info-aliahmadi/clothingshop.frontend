import FileUploadModel from "@root/app/dashboard/(filestorage)/_types/FileUploadModel";
import CategoryDisplayModel from "./CategoryDisplayModel";
import ProductVariantDisplayModel from "./ProductVariantDisplayModel";
import ProductAttributeDisplayModel from "./ProductAttributeDisplayModel";
import ManufacturerDisplayModel from "./ManufacturerDisplayModel";

export default interface CompareItem {
  id: number;
  name: string;
  /** Storefront URL slug when available. */
  slug?: string;
  variant: ProductVariantDisplayModel;
  image?: FileUploadModel;
  rating: number;
  reviewCount: number;
  categories: CategoryDisplayModel[];
  manufacturers?: ManufacturerDisplayModel[];
  attributes?: ProductAttributeDisplayModel[];
  stock: number;
  description: string;
}
