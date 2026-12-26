'use client';

import {Box, Typography} from '@mui/material';
import {useTranslations} from 'next-intl';
import OrderModel from '../../_types/Order/OrderModel';
import {shippingAddressLines} from '@root/utils/shippingAddress';

export default function OrderShippingAddress({
  order,
  variant = 'card',
}: {
  order: OrderModel;
  variant?: 'card' | 'plain';
}) {
  const t = useTranslations('');
  const lines = shippingAddressLines(order);
  const fieldsName = 'fields.order.';

  if (!lines.location && !lines.zip && !lines.deliverTo && !lines.phone && !lines.note) {
    return variant === 'plain' ? <>—</> : null;
  }

  const content = (
    <>
      {lines.location && (
        <Typography variant="body2" sx={{fontWeight: 600}}>
          {lines.location}
        </Typography>
      )}
      {lines.zip && (
        <Typography variant="body2">
          {t(fieldsName + 'zipCode')}: {lines.zip}
        </Typography>
      )}
      {lines.deliverTo && (
        <Typography variant="body2">
          {t(fieldsName + 'deliverTo')}: {lines.deliverTo}
        </Typography>
      )}
      {lines.phone && (
        <Typography variant="body2">
          {t(fieldsName + 'phoneNumber')}:{' '}
          <Box component="span" dir="ltr">
            {lines.phone}
          </Box>
        </Typography>
      )}
      {lines.note && (
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            mt: 1,
            pt: 1,
            borderTop: 1,
            borderColor: 'divider',
            fontStyle: 'italic',
          }}
        >
          {lines.note}
        </Typography>
      )}
    </>
  );

  if (variant === 'plain') {
    return <Box sx={{py: 0.5, minWidth: 0}}>{content}</Box>;
  }

  return (
    <Box
      sx={{
        mb: 2,
        p: 1.5,
        borderRadius: 1,
        bgcolor: 'action.hover',
        border: 1,
        borderColor: 'divider',
      }}
    >
      <Typography variant="subtitle2" sx={{mb: 0.75}}>
        {t(fieldsName + 'shippingAddressSnapshot')}
      </Typography>
      {content}
    </Box>
  );
}
