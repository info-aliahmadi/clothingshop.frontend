import AdminCreditTopUpModel from './AdminCreditTopUpModel';
import StoreCreditTransactionModel from './StoreCreditTransactionModel';

export default interface AdminStoreCreditAccountModel {
  accountId?: number | null;
  userId: number;
  userName?: string | null;
  userEmail?: string | null;
  userAvatar?: string | null;
  currencyType: number;
  availableBalance: number;
  reservedBalance: number;
  createdOnUtc?: Date | null;
  updatedOnUtc?: Date | null;
  transactions: StoreCreditTransactionModel[];
  topUps: AdminCreditTopUpModel[];
}
