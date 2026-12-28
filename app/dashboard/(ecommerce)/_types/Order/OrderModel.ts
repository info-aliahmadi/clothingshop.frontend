import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import CurrencyTypes from "@root/app/types/enums/CurrencyTypes";
import OrderStatus from "@root/app/types/enums/OrderStatus";
import PaymentMethod from "@root/app/types/enums/PaymentMethod";
import PaymentStatus from "@root/app/types/enums/PaymentStatus";
import ShippingMethod from "@root/app/types/enums/ShippingMethod";
import ShippingStatus from "@root/app/types/enums/ShippingStatus";
import AddressModel from "../Common/AddressModel";
import OrderItemModel from "./OrderItemModel";

/**
 * Represents an order.
 */
export default interface OrderModel {
  /**
   * The ID of the order.
   */
  id: number;

  /**
   * The ID of the user who placed the order.
   */
  userId: number;

  /**
   * The user name of the user who placed the order.
   */
  userName: string;
  /**
   * The email of the user who placed the order.
   */
  userEmail?: string | null;
  /**
   * The avatar of the user who placed the order.
   */
  userAvatar: string;

  /**
   * The ID of the shipment associated with the order (nullable).
   */
  shipmentId: number | null;

  /**
   * The ID of the address associated with the order (nullable).
   */
  addressId: number | null;

  /**
   * The ID of the address associated with the order (nullable).
   */
  address: AddressModel | null;
  /**
   * The ID of the address associated with the order (nullable).
   */
  addressSnapshot: string | null;

  /**
   * Customer delivery note entered at checkout.
   */
  deliveryNote?: string | null;

  /**
   * Delivery recipient name (may differ from the account owner).
   */
  recipientName?: string | null;

  /**
   * Delivery recipient email (may differ from the account owner).
   */
  recipientEmail?: string | null;

  /**
   * Delivery recipient phone (may differ from the account owner).
   */
  recipientPhone?: string | null;

  /**
   * When true, shipping is included in the online total.
   * When false, the customer pays shipping on delivery.
   */
  payShippingNow: boolean;

  /**
   * The ID of the shipping method used for the order (nullable).
   */
  shippingMethodId: ShippingMethod | null;

  /**
   * The ID of the order status.
   */
  orderStatusId: OrderStatus; // Changed to number for consistency

  /**
   * The ID of the shipping status.
   */
  shippingStatusId: ShippingStatus; // Changed to number for consistency

  /**
   * The ID of the payment status.
   */
  paymentStatusId: PaymentStatus; // Changed to number for consistency

  /**
   * The ID of the payment method used for the order (nullable).
   */
  paymentMethodId: PaymentMethod | null;
  paymentProviderId: PaymentProvider | null;

  /**
   * The user's currency.
   */
  userCurrencyType: CurrencyTypes;

  /**
   * The final price of the order.
   */
  finalPrice: number;

  /**
   * Store credit tender applied (gateway charge = finalPrice − this).
   */
  storeCreditAmount?: number;

  /** Customer requested gift wrapping. */
  giftWrap?: boolean;

  /** Gift-wrap fee included in finalPrice (0 when free). */
  giftWrapAmount?: number;

  /**
   * The amount refunded for the order.
   */
  refundedAmount: number;

  /**
   * The customer's IP address.
   */
  customerIp: string;

  /**
   * Indicates whether storing the credit card number is allowed.
   */
  allowStoringCreditCardNumber: boolean;

  /**
   * Indicates whether the order is deleted.
   */
  deleted: boolean;

  /**
   * The date and time the order was created (in UTC).
   */
  createdOnUtc: Date;


  /**
   * The date and time of payment (nullable, UTC).
   */
  paymentDateUtc?: Date | null;


  /**
   * Order notes.
   */
  orderNotes: string[];

  /**
   * Customer-visible notes with timestamps (from GetMyOrders / GetMyOrderById).
   */
  visibleOrderNotes?: Array<{
    id: number;
    note: string;
    createdOnUtc: Date;
    displayToCustomer: boolean;
  }>;

  /**
   * The shipping tax amount.
   */
  shippingTax: number;

  /**
   * The shipping amount.
   */
  shippingAmount: number;

  /**
   * The shipping tax amount.
   */
  shippingAmountTax: number;

  /**
   * The total tax amount.
   */
  taxAmount: number;

  /**
   * The discount amount.
   */
  discountAmount: number;

  /**
   * The total amount of the order.
   */
  totalAmount: number;

  /**
   * The transaction tracking code.
   */
  transactionTrackingCode: string;

  /**
   * The payment tracking code.
   */
  paymentTrackingCode: string;

  /**
   * The shipping tracking number.
   */
  trackingNumber: string;
  /**
   * The shipping tracking number.
   */
  items: OrderItemModel[];
}