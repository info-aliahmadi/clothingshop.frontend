'use client';

import {Grid, Typography} from '@mui/material';
import GiftCardDataGrid from '../../_components/GiftCard/GiftCardDataGrid';
import {useTranslations} from 'next-intl';

function GiftCardList() {
  const t = useTranslations('');
  return (
    <Grid container direction="row" sx={{justifyContent: 'center', alignItems: 'flex-start'}}>
      <Grid container spacing={3} size={12}>
        <Grid size={12}>
          <GiftCardDataGrid />
        </Grid>
      </Grid>
    </Grid>
  );
}

export default GiftCardList;
