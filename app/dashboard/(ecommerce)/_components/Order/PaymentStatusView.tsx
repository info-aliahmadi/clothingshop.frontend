import { Chip } from '@mui/material';
import PaymentStatus from '@root/app/types/enums/PaymentStatus';
import { useTranslations } from 'next-intl';

export default function PaymentStatusView({ paymentStatus }: Readonly<{ paymentStatus?: PaymentStatus | null }>) {
  const t = useTranslations('');
  let color: 'primary' | 'secondary' | 'warning' | 'success' | 'error' | 'default' | 'info' = 'primary';
  let text = '';

  switch (paymentStatus) {
    case PaymentStatus.Pending:
      color = 'secondary';
      text = t('fields.order.paymentStatusTypes.Pending');
      break;
    case PaymentStatus.Authorized:
      color = 'warning';
      text = t('fields.order.paymentStatusTypes.Authorized');
      break;
    case PaymentStatus.Paid:
      color = 'success';
      text = t('fields.order.paymentStatusTypes.Paid');
      break;
    case PaymentStatus.Failed:
      color = 'error';
      text = t('fields.order.paymentStatusTypes.Failed');
      break;
    case PaymentStatus.PartiallyRefunded:
      color = 'info';
      text = t('fields.order.paymentStatusTypes.PartiallyRefunded');
      break;
    case PaymentStatus.Refunded:
      color = 'primary';
      text = t('fields.order.paymentStatusTypes.Refunded');
      break;
    case PaymentStatus.Voided:
      color = 'error';
      text = t('fields.order.paymentStatusTypes.Voided');
      break;
    default:
      text = '-';
      color = 'default';
      break;
  }

  return <Chip label={text} size="small" color={color} />;
}
