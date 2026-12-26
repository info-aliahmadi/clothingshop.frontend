'use client';

import {Grid, Typography} from '@mui/material';
import OrderReturnDataGrid from '../../_components/Order/OrderReturnDataGrid';
import {useTranslations} from 'next-intl';

function OrderReturnList() {
  const t = useTranslations('');
  return (
    <Grid
      container
      direction="row"
      sx={{justifyContent: 'center', alignItems: 'flex-start'}}>
      <Grid container spacing={3} size={12}>
        <Grid size={12}>
          <OrderReturnDataGrid />
        </Grid>
      </Grid>
    </Grid>
  );
}

export default OrderReturnList;
