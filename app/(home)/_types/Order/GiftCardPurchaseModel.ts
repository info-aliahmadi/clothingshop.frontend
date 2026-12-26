import PaymentStatus from '@root/app/types/enums/PaymentStatus';

export default interface GiftCardPurchaseModel {
  id: number;
  amount: number;
  currencyType: number;
  paymentStatusId: PaymentStatus;
  transactionTrackingCode?: string | null;
  paymentTrackingCode?: string | null;
  paymentDateUtc?: string | null;
  recipientEmail?: string | null;
  issuedGiftCardId?: number | null;
  issuedGiftCardCode?: string | null;
  createdOnUtc: string;
}
