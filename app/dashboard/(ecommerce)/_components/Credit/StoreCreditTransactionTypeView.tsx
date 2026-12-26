import {Chip} from '@mui/material';
import StoreCreditTransactionType, {
  storeCreditTransactionTypeLabelKeys,
} from '@root/app/types/enums/StoreCreditTransactionType';
import {useTranslations} from 'next-intl';

export default function StoreCreditTransactionTypeView({
  type,
}: Readonly<{type: StoreCreditTransactionType}>) {
  const t = useTranslations('');
  let color: 'success' | 'info' | 'warning' | 'error' | 'primary' | 'default' = 'default';

  switch (type) {
    case StoreCreditTransactionType.TopUp:
      color = 'success';
      break;
    case StoreCreditTransactionType.GiftCardRedeem:
      color = 'info';
      break;
    case StoreCreditTransactionType.OrderReturnCredit:
      color = 'success';
      break;
    case StoreCreditTransactionType.Reserve:
    case StoreCreditTransactionType.WithdrawReserve:
      color = 'warning';
      break;
    case StoreCreditTransactionType.Capture:
    case StoreCreditTransactionType.WithdrawCapture:
      color = 'primary';
      break;
    case StoreCreditTransactionType.Release:
    case StoreCreditTransactionType.WithdrawRelease:
      color = 'error';
      break;
  }

  return (
    <Chip
      size="small"
      variant="filled"
      color={color}
      label={t(storeCreditTransactionTypeLabelKeys[type] ?? 'fields.credit.transactionType')}
    />
  );
}
