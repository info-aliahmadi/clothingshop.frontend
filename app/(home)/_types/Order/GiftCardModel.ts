/** Mirrors Hydra.Ecommerce.Core.Enums.GiftCardStatus */
export enum GiftCardStatus {
  Active = 0,
  FullyRedeemed = 1,
  Disabled = 2,
  Expired = 3,
}

export default interface GiftCardModel {
  id: number;
  code: string;
  initialValue: number;
  remainingValue: number;
  currencyType: number;
  status: GiftCardStatus;
  recipientEmail?: string | null;
  expiresOnUtc?: string | null;
  createdOnUtc: string;
}
