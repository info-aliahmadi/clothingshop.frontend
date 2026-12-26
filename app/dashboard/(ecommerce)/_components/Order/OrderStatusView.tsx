import {Chip} from '@mui/material';
import OrderStatus from '@root/app/types/enums/OrderStatus';
import {useTranslations} from 'next-intl';

export default function OrderStatusView({status}: Readonly<{status: OrderStatus}>) {
  const t = useTranslations('');
  let color: 'primary' | 'secondary' | 'warning' | 'success' | 'error' | 'default' | 'info' =
    'primary';
  let title = 'None';

  switch (status) {
    case OrderStatus.Pending:
      color = 'warning';
      title = t('fields.order.orderStatusTypes.Pending');
      break;
    case OrderStatus.Processing:
      color = 'primary';
      title = t('fields.order.orderStatusTypes.Processing');
      break;
    case OrderStatus.Complete:
      color = 'success';
      title = t('fields.order.orderStatusTypes.Complete');
      break;
    case OrderStatus.Cancelled:
      color = 'error';
      title = t('fields.order.orderStatusTypes.Cancelled');
      break;
  }

  return <Chip label={title} size="small" color={color} />;
}
