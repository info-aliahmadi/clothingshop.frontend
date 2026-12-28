// Value 1 belonged to PayPal before the provider migration and stays reserved.
export enum PaymentMethod {
  Online = 0,
  BankTransfer = 2,
  CashOnDelivery = 3,
}

export default PaymentMethod;

export const paymentMethodLabelKeys: Record<number, string> = {
  [PaymentMethod.Online]: 'fields.order.paymentMethodTypes.Online',
  [PaymentMethod.BankTransfer]: 'fields.order.paymentMethodTypes.BankTransfer',
  [PaymentMethod.CashOnDelivery]: 'fields.order.paymentMethodTypes.CashOnDelivery',
};
