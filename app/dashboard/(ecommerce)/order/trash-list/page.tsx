'use client';

import OrdersTrashDataGrid from '@dashboard/(ecommerce)/_components/Order/OrdersTrashDataGrid';
import { Grid, Typography } from '@mui/material';
import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import CONFIG from '@root/config';

export default function OrdersTrashList() {
  const t = useTranslations('');
  useEffect(() => {
    document.title = t('pages.ordersTrash') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <OrdersTrashDataGrid />
      </Grid>
    </Grid>
  );
}
