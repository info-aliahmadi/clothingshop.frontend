export default interface AdminStoreCreditAccountListModel {
  accountId: number;
  userId: number;
  userName?: string | null;
  userEmail?: string | null;
  userAvatar?: string | null;
  currencyType: number;
  availableBalance: number;
  reservedBalance: number;
  createdOnUtc: Date;
  updatedOnUtc: Date;
}
