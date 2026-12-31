import PaymentStatus from '@root/app/types/enums/PaymentStatus';
import CreditWithdrawalRequestModel from './CreditWithdrawalRequestModel';

export enum PaymentPurpose {
  Order = 1,
  CreditTopUp = 2,
  GiftCardPurchase = 3,
}

export const paymentPurposeLabelKeys: Record<number, string> = {
  [PaymentPurpose.Order]: 'fields.creditWithdrawal.paymentSources.Order',
  [PaymentPurpose.CreditTopUp]:
    'fields.creditWithdrawal.paymentSources.CreditTopUp',
  [PaymentPurpose.GiftCardPurchase]:
    'fields.creditWithdrawal.paymentSources.GiftCardPurchase',
};

export interface AdminUserPaymentAccountModel {
  currencyType: number;
  purpose: PaymentPurpose;
  id: number;
  orderId?: number | null;
  creditTopUpId?: number | null;
  giftCardPurchaseId?: number | null;
  amount: number;
  status?: PaymentStatus | null;
  maskedCreditCardNumber?: string | null;
  paymentTrackingCode?: string | null;
  paymentDateUtc?: Date | null;
  createdOnUtc: Date;
}

export default interface AdminUserPaymentAccountsModel {
  userId: number;
  userName?: string | null;
  userEmail?: string | null;
  payments: AdminUserPaymentAccountModel[];
  withdrawals: CreditWithdrawalRequestModel[];
}
