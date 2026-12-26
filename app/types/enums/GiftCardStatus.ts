export enum GiftCardStatus {
  Active = 0,
  FullyRedeemed = 1,
  Disabled = 2,
  Expired = 3,
}

export default GiftCardStatus;

export const giftCardStatusLabelKeys: Record<number, string> = {
  [GiftCardStatus.Active]: 'fields.giftCard.statusTypes.Active',
  [GiftCardStatus.FullyRedeemed]: 'fields.giftCard.statusTypes.FullyRedeemed',
  [GiftCardStatus.Disabled]: 'fields.giftCard.statusTypes.Disabled',
  [GiftCardStatus.Expired]: 'fields.giftCard.statusTypes.Expired',
};
