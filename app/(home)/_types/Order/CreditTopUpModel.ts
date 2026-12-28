import PaymentMethod from '@root/app/types/enums/PaymentMethod';
import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import PaymentStatus from '@root/app/types/enums/PaymentStatus';

export default interface CreditTopUpModel {
  id: number;
  amount: number;
  currencyType: number;
  paymentMethodId: PaymentMethod | null;
  paymentProviderId: PaymentProvider | null;
  paymentStatusId: PaymentStatus;
  transactionTrackingCode?: string | null;
  paymentTrackingCode?: string | null;
  paymentDateUtc?: string | null;
  createdOnUtc: string;
}
