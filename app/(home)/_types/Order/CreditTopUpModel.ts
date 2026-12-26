import PaymentStatus from '@root/app/types/enums/PaymentStatus';

export default interface CreditTopUpModel {
  id: number;
  amount: number;
  currencyType: number;
  paymentStatusId: PaymentStatus;
  transactionTrackingCode?: string | null;
  paymentTrackingCode?: string | null;
  paymentDateUtc?: string | null;
  createdOnUtc: string;
}
