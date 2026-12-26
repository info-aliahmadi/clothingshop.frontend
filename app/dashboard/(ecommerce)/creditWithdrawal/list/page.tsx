'use client';

import {Grid, Typography} from '@mui/material';
import CreditWithdrawalDataGrid from '../../_components/Credit/CreditWithdrawalDataGrid';
import {useTranslations} from 'next-intl';

function CreditWithdrawalList() {
  const t = useTranslations('');
  return (
    <Grid
      container
      direction="row"
      sx={{justifyContent: 'center', alignItems: 'flex-start'}}>
      <Grid container spacing={3} size={12}>
        <Grid size={12}>
          <CreditWithdrawalDataGrid />
        </Grid>
      </Grid>
    </Grid>
  );
}

export default CreditWithdrawalList;
