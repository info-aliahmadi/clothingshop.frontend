import GiftCardModel from './GiftCardModel';

export default interface VerifyGiftCardPurchaseModel {
  purchaseId: number;
  succeeded: boolean;
  giftCard?: GiftCardModel | null;
  paymentTrackingCode?: string | null;
}
