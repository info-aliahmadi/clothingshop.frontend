'use client';

import {Grid, Typography} from '@mui/material';
import CreditAccountDataGrid from '../../_components/Credit/CreditAccountDataGrid';
import {useTranslations} from 'next-intl';

function CreditAccountList() {
  const t = useTranslations('');
  return (
    <Grid container direction="row" sx={{justifyContent: 'center', alignItems: 'flex-start'}}>
      <Grid container spacing={3} size={12}>
        <Grid size={12}>
          <CreditAccountDataGrid />
        </Grid>
      </Grid>
    </Grid>
  );
}

export default CreditAccountList;
