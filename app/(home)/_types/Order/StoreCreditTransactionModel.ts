import PaymentStatus from '@root/app/types/enums/PaymentStatus';
import {OrderReturnStatus} from './OrderReturnRequestModel';
import {CreditWithdrawalStatus} from './CreditWithdrawalRequestModel';

/** Mirrors Hydra.Ecommerce.Core.Enums.StoreCreditTransactionType */
export enum StoreCreditTransactionType {
  TopUp = 1,
  GiftCardRedeem = 2,
  OrderReturnCredit = 3,
  Reserve = 10,
  Capture = 11,
  Release = 12,
  WithdrawReserve = 20,
  WithdrawCapture = 21,
  WithdrawRelease = 22,
}

export default interface StoreCreditTransactionModel {
  id: number;
  transactionType: StoreCreditTransactionType;
  amount: number;
  availableBalanceAfter: number;
  reservedBalanceAfter: number;
  giftCardId?: number | null;
  creditTopUpId?: number | null;
  orderId?: number | null;
  orderReturnRequestId?: number | null;
  creditWithdrawalRequestId?: number | null;
  reference?: string | null;
  createdOnUtc: Date;

  topUpPaymentStatusId?: PaymentStatus | null;
  topUpPaymentTrackingCode?: string | null;
  topUpTransactionTrackingCode?: string | null;
  topUpPaymentDateUtc?: Date | null;

  giftCardCode?: string | null;
  giftCardInitialValue?: number | null;

  returnStatus?: OrderReturnStatus | null;
  returnRequestedAmount?: number | null;
  returnApprovedAmount?: number | null;
  returnReason?: string | null;
  returnAdminNote?: string | null;

  withdrawalStatus?: CreditWithdrawalStatus | null;
  withdrawalAccountHolderName?: string | null;
  withdrawalBankName?: string | null;
  withdrawalIbanOrCard?: string | null;
  withdrawalAdminNote?: string | null;
  withdrawalPayoutReference?: string | null;
  withdrawalProcessedOnUtc?: Date | null;
}
