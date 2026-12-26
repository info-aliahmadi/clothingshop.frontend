import StoreCreditTransactionType from '@root/app/types/enums/StoreCreditTransactionType';

export default interface StoreCreditTransactionModel {
  id: number;
  transactionType: StoreCreditTransactionType;
  amount: number;
  availableBalanceAfter: number;
  reservedBalanceAfter: number;
  giftCardId?: number | null;
  creditTopUpId?: number | null;
  orderId?: number | null;
  reference?: string | null;
  createdOnUtc: Date;
}
