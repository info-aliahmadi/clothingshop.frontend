import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import PaymentMethod from "@root/app/types/enums/PaymentMethod";
import ShippingMethod from "@root/app/types/enums/ShippingMethod";

export default interface CreateOrderRequest {
  addressId?: number | null;
  shippingRevision?: string;
  shippingMethodId?: ShippingMethod;
  payShippingNow : boolean;
  paymentMethodId: PaymentMethod | null;
  paymentProviderId: PaymentProvider | null;
  discountId?: number | null;
  finalPrice: number;
  /** Store credit tender (server clamps). Not a discount. */
  storeCreditAmount?: number;
  /** Request gift wrapping (fee from CONFIG when charge enabled). */
  giftWrap?: boolean;
  expectedGiftWrapAmount?: number;
  orderNote?: string;
  /** Delivery recipient (may differ from the logged-in account owner). */
  recipientName?: string | null;
  recipientEmail?: string | null;
  recipientPhone?: string | null;
  items: CreateOrderItemRequest[];
}
export interface CreateOrderItemRequest {
  productVariantId: number;
  quantity: number;
  unitPrice: number;
}