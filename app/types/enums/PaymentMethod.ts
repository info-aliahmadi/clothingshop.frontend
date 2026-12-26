export enum PaymentMethod {
  CreditCard = 0,
  PayPal = 1,
  BankTransfer = 2,
  CashOnDelivery = 3,
}

export default PaymentMethod;

export const paymentMethodLabelKeys: Record<number, string> = {
  [PaymentMethod.CreditCard]: 'fields.order.paymentMethodTypes.CreditCard',
  [PaymentMethod.PayPal]: 'fields.order.paymentMethodTypes.PayPal',
  [PaymentMethod.BankTransfer]: 'fields.order.paymentMethodTypes.BankTransfer',
  [PaymentMethod.CashOnDelivery]: 'fields.order.paymentMethodTypes.CashOnDelivery',
};
