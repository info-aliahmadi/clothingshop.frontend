import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import PaymentProvider from '@root/app/types/enums/PaymentProvider';

// Both funding forms submit the exact terms shown to the buyer.
export default interface FundingRequest {
  amount: number;
  paymentProviderId: PaymentProvider | null;
  currencyType: CurrencyTypes;
}
