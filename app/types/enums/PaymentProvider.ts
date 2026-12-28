// Stable processor IDs shared with the backend. Offline methods have a null provider.
enum PaymentProvider {
  Zarinpal = 1,
  PayPal = 2,
}

export default PaymentProvider;

// Receipts and exports must show the processor recorded on the original transaction.
export function withPaymentProvider(method: string, provider?: PaymentProvider | null): string {
  const name = provider != null ? PaymentProvider[provider] : undefined;
  return name ? method + ' (' + name + ')' : method;
}
