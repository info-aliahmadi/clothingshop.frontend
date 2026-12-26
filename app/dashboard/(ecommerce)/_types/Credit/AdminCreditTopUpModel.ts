import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import PaymentStatus from '@root/app/types/enums/PaymentStatus';

export default interface AdminCreditTopUpModel {
  id: number;
  userId: number;
  userName?: string | null;
  userEmail?: string | null;
  amount: number;
  currencyType: CurrencyTypes;
  paymentStatusId: PaymentStatus;
  transactionTrackingCode?: string | null;
  paymentTrackingCode?: string | null;
  paymentDateUtc?: Date | null;
  customerIp?: string | null;
  createdOnUtc: Date;
}
