export default interface PurchaseGiftCardRequest {
  amount: number;
  recipientEmail?: string | null;
  recipientMessage?: string | null;
}
