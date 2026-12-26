export default interface PaymentViewModel {
  id: number;
  transactionTrackingCode: string;
  paymentTrackingCode: string;
  paymentDateUtc: string | null;
  paymentDateUtcToString?: string;
  paymentTypeId: number | null;
  paymentTypeTitle?: string;
  cardName: string;
  cardNumber: string;
  status: number | null;
  statusTitle?: string;
}
