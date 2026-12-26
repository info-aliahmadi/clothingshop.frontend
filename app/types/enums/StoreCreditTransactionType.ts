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

export default StoreCreditTransactionType;

export const storeCreditTransactionTypeLabelKeys: Record<number, string> = {
  [StoreCreditTransactionType.TopUp]: 'fields.credit.transactionTypes.TopUp',
  [StoreCreditTransactionType.GiftCardRedeem]:
    'fields.credit.transactionTypes.GiftCardRedeem',
  [StoreCreditTransactionType.OrderReturnCredit]:
    'fields.credit.transactionTypes.OrderReturnCredit',
  [StoreCreditTransactionType.Reserve]: 'fields.credit.transactionTypes.Reserve',
  [StoreCreditTransactionType.Capture]: 'fields.credit.transactionTypes.Capture',
  [StoreCreditTransactionType.Release]: 'fields.credit.transactionTypes.Release',
  [StoreCreditTransactionType.WithdrawReserve]:
    'fields.credit.transactionTypes.WithdrawReserve',
  [StoreCreditTransactionType.WithdrawCapture]:
    'fields.credit.transactionTypes.WithdrawCapture',
  [StoreCreditTransactionType.WithdrawRelease]:
    'fields.credit.transactionTypes.WithdrawRelease',
};
