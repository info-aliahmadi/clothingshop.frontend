import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import GiftCardStatus from '@root/app/types/enums/GiftCardStatus';
import PaymentStatus from '@root/app/types/enums/PaymentStatus';

export default interface AdminGiftCardModel {
  id: number;
  code: string;
  codeIsMasked: boolean;
  initialValue: number;
  remainingValue: number;
  currencyType: CurrencyTypes;
  status: GiftCardStatus;
  purchasedByUserId: number;
  purchasedByUserName?: string | null;
  purchasedByUserEmail?: string | null;
  purchasedByUserAvatar?: string | null;
  purchaseId?: number | null;
  purchasePaymentStatusId?: PaymentStatus | null;
  paymentTrackingCode?: string | null;
  transactionTrackingCode?: string | null;
  paymentDateUtc?: Date | null;
  recipientEmail?: string | null;
  recipientMessage?: string | null;
  redeemedByUserId?: number | null;
  redeemedByUserName?: string | null;
  redeemedByUserEmail?: string | null;
  redeemedByUserAvatar?: string | null;
  redeemedOnUtc?: Date | null;
  expiresOnUtc?: Date | null;
  createdOnUtc: Date;
}
