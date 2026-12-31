export enum CreditWithdrawalStatus {
  Requested = 1,
  Rejected = 2,
  Paid = 3,
}

export const creditWithdrawalStatusLabelKeys: Record<number, string> = {
  [CreditWithdrawalStatus.Requested]:
    'fields.creditWithdrawal.statusTypes.Requested',
  [CreditWithdrawalStatus.Rejected]:
    'fields.creditWithdrawal.statusTypes.Rejected',
  [CreditWithdrawalStatus.Paid]: 'fields.creditWithdrawal.statusTypes.Paid',
};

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
  createdOnUtc: Date;
  processedOnUtc?: Date | null;
}
