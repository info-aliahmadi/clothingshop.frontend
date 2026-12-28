import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import PaymentMethod from '@root/app/types/enums/PaymentMethod';
export default interface PaymentViewModel {
  id: number;
  transactionTrackingCode: string;
  paymentTrackingCode: string;
  paymentDateUtc: string | null;
  paymentDateUtcToString?: string;
  paymentMethodId: PaymentMethod | null;
  paymentProviderId: PaymentProvider | null;
  paymentTypeTitle?: string;
  cardName: string;
  cardNumber: string;
  status: number | null;
  statusTitle?: string;
}
