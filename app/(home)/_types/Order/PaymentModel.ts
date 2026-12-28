import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import PaymentMethod from '@root/app/types/enums/PaymentMethod';
export enum PaymentPurpose {
  Order = 1,
  CreditTopUp = 2,
  GiftCardPurchase = 3,
}

export default interface PaymentModel {
  id: number;
  userId?: number;
  purpose?: PaymentPurpose;
  orderId?: number | null;
  creditTopUpId?: number | null;
  giftCardPurchaseId?: number | null;
  transactionTrackingCode?: string | null;
  paymentTrackingCode?: string | null;
  paymentDateUtc: string | null;
  paymentMethodId: PaymentMethod | null;
  paymentProviderId: PaymentProvider | null;
  status: number | null;
  deleted?: boolean;
  createdOnUtc?: string;
  cardType?: string | null;
  cardName?: string | null;
  maskedCreditCardNumber?: string | null;
}

export interface PaymentViewModel {
  id: number;
  transactionTrackingCode: string;
  paymentTrackingCode: string;
  paymentDateUtc: string | null;
  paymentMethodId: PaymentMethod | null;
  paymentProviderId: PaymentProvider | null;
  paymentTypeTitle: string;
  cardName: string;
  cardNumber: string;
  status: number | null;
  statusTitle: string;
}
