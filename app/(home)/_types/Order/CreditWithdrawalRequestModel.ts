export enum CreditWithdrawalStatus {
  Requested = 1,
  Rejected = 2,
  Paid = 3,
}

export interface CreateCreditWithdrawalRequest {
  amount: number;
  accountHolderName: string;
  bankName?: string | null;
  ibanOrCard: string;
  customerNote?: string | null;
}

export default interface CreditWithdrawalRequestModel {
  currencyType: number;
  id: number;
  userId: number;
  userName?: string | null;
  userEmail?: string | null;
  userAvatar?: string | null;
  amount: number;
  status: CreditWithdrawalStatus;
  accountHolderName: string;
  bankName?: string | null;
  ibanOrCard: string;
  customerNote?: string | null;
  adminNote?: string | null;
  payoutReference?: string | null;
  createdOnUtc: string;
  processedOnUtc?: string | null;
}
