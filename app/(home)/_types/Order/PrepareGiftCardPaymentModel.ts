export default interface PrepareGiftCardPaymentModel {
  purchaseId: number;
  redirectUrl?: string | null;
  amount: number;
}
