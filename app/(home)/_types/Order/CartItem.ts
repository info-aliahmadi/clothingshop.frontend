import FileUploadModel from "@root/app/dashboard/(filestorage)/_types/FileUploadModel";
import CategoryDisplayModel from "../Product/CategoryDisplayModel";
import ProductVariantDisplayModel from "../Product/ProductVariantDisplayModel";
import ManufacturerDisplayModel from "../Product/ManufacturerDisplayModel";

export default interface CartItem {
  id: number;
  name: string;
  /** Storefront URL slug when available (persisted cart may omit it). */
  slug?: string;
  variant: ProductVariantDisplayModel;
  image?: FileUploadModel | undefined;
  quantity: number;
  categories: CategoryDisplayModel[];
  manufacturers: ManufacturerDisplayModel[];
}